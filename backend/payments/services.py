import base64
from decimal import Decimal
import json
import logging
import re
import urllib.error
import urllib.request
from urllib.parse import urlparse
from django.conf import settings
from django.db import IntegrityError, transaction
from django.utils import timezone
from events.models import Installment
from events.utils import normalize_kenyan_phone
from notifications.services import send_payment_receipt_sms
from .models import MpesaCallback, Payment

logger = logging.getLogger(__name__)


class MpesaServiceError(Exception):
    pass


def _daraja_base_url() -> str:
    env = str(getattr(settings, "MPESA_ENV", "sandbox")).strip().lower()
    if env == "production":
        return "https://api.safaricom.co.ke"
    return "https://sandbox.safaricom.co.ke"


def _validate_callback_url(raw_url: str) -> str:
    url = (raw_url or "").strip().strip('"').strip("'")
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if (
        parsed.scheme != "https"
        or not host
        or host in {"localhost", "127.0.0.1", "0.0.0.0"}
        or host.endswith(".local")
    ):
        raise MpesaServiceError(
            "Invalid CallBackURL: MPESA_CALLBACK_URL must be a public https:// URL "
            "(such as an active ngrok tunnel)."
        )
    return url


def _sanitize_account_ref(value: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9-]", "", value or "")
    return (cleaned or "GISTYKITCHEN")[:12]


def _http_json(
    url: str,
    *,
    method: str = "GET",
    headers: dict | None = None,
    payload: dict | None = None,
) -> dict:
    req_headers = {"Content-Type": "application/json"}
    if headers:
        req_headers.update(headers)
    body_bytes = json.dumps(payload).encode("utf-8") if payload is not None else None
    request = urllib.request.Request(url, data=body_bytes, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise MpesaServiceError(f"Daraja HTTP {exc.code}: {err_body}") from exc
    except Exception as exc:
        raise MpesaServiceError(f"Daraja request failed: {exc}") from exc


# Step 1: OAuth Token
def request_access_token() -> str:
    consumer_key = str(getattr(settings, "MPESA_CONSUMER_KEY", "")).strip()
    consumer_secret = str(getattr(settings, "MPESA_CONSUMER_SECRET", "")).strip()
    if not consumer_key or not consumer_secret:
        raise MpesaServiceError("MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET are required.")

    credentials = base64.b64encode(f"{consumer_key}:{consumer_secret}".encode("utf-8")).decode("ascii")
    token_url = f"{_daraja_base_url()}/oauth/v1/generate?grant_type=client_credentials"
    data = _http_json(token_url, method="GET", headers={"Authorization": f"Basic {credentials}"})
    access_token = data.get("access_token")
    if not access_token:
        raise MpesaServiceError("Daraja OAuth did not return an access_token.")
    return access_token


# Step 2: Timestamp & Password
def build_stk_password_and_timestamp() -> tuple[str, str]:
    shortcode = str(getattr(settings, "MPESA_SHORTCODE", "")).strip()
    passkey = str(getattr(settings, "MPESA_PASSKEY", "")).strip()
    if not shortcode or not passkey:
        raise MpesaServiceError("MPESA_SHORTCODE and MPESA_PASSKEY are required.")

    timestamp = timezone.localtime(timezone.now()).strftime("%Y%m%d%H%M%S")
    raw_password = f"{shortcode}{passkey}{timestamp}".encode("utf-8")
    password = base64.b64encode(raw_password).decode("ascii")
    return password, timestamp


# Steps 3 & 4: Initiate STK Push & Persist CheckoutRequestID
def initiate_stk_push(*, installment_id: int, phone_override: str | None = None) -> Payment:
    callback_url = _validate_callback_url(getattr(settings, "MPESA_CALLBACK_URL", ""))
    shortcode = str(getattr(settings, "MPESA_SHORTCODE", "")).strip()
    transaction_type = str(
        getattr(settings, "MPESA_TRANSACTION_TYPE", "CustomerPayBillOnline")
    ).strip()
    party_b = str(getattr(settings, "MPESA_PARTY_B", shortcode)).strip()

    with transaction.atomic():
        installment = (
            Installment.objects.select_for_update()
            .select_related("event", "event__customer")
            .get(pk=installment_id)
        )

        if installment.status == Installment.Status.PAID:
            raise MpesaServiceError("This installment is already paid.")

        has_pending = Payment.objects.filter(
            installment=installment,
            method=Payment.Method.MPESA_STK,
            status=Payment.Status.PENDING,
        ).exists()
        if has_pending:
            raise MpesaServiceError("An STK Push is already PENDING for this installment.")

        phone = normalize_kenyan_phone(phone_override or installment.event.customer.phone)
        amount_int = int(installment.amount.quantize(Decimal("1")))
        if amount_int < 1:
            raise MpesaServiceError("Installment amount must be at least KES 1.")

        access_token = request_access_token()
        password, timestamp = build_stk_password_and_timestamp()

        account_ref = _sanitize_account_ref(f"E{installment.event.id}-I{installment.id}")
        txn_desc = f"Event {installment.event.id} payment"[:13]

        stk_payload = {
            "BusinessShortCode": int(shortcode) if shortcode.isdigit() else shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": transaction_type,
            "Amount": amount_int,
            "PartyA": phone,
            "PartyB": int(party_b) if party_b.isdigit() else party_b,
            "PhoneNumber": phone,
            "CallBackURL": callback_url,
            "AccountReference": account_ref,
            "TransactionDesc": txn_desc,
        }

        stk_url = f"{_daraja_base_url()}/mpesa/stkpush/v1/processrequest"
        resp = _http_json(
            stk_url,
            method="POST",
            headers={"Authorization": f"Bearer {access_token}"},
            payload=stk_payload,
        )

        if str(resp.get("ResponseCode", "")) != "0":
            raise MpesaServiceError(f"STK Push rejected: {resp}")

        checkout_request_id = resp.get("CheckoutRequestID")
        if not checkout_request_id:
            raise MpesaServiceError(f"Missing CheckoutRequestID in Daraja response: {resp}")

        installment.checkout_request_id = checkout_request_id
        installment.status = Installment.Status.PENDING
        installment.save(update_fields=["checkout_request_id", "status"])

        return Payment.objects.create(
            installment=installment,
            method=Payment.Method.MPESA_STK,
            amount=installment.amount,
            phone=phone,
            checkout_request_id=checkout_request_id,
            status=Payment.Status.PENDING,
        )


def query_stk_status(checkout_request_id: str) -> dict:
    shortcode = str(getattr(settings, "MPESA_SHORTCODE", "")).strip()
    access_token = request_access_token()
    password, timestamp = build_stk_password_and_timestamp()
    payload = {
        "BusinessShortCode": int(shortcode) if shortcode.isdigit() else shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    }
    return _http_json(
        f"{_daraja_base_url()}/mpesa/stkpushquery/v1/query",
        method="POST",
        headers={"Authorization": f"Bearer {access_token}"},
        payload=payload,
    )


def _extract_callback_fields(data: dict) -> dict:
    stk = (data.get("Body") or {}).get("stkCallback") or {}
    meta_items = ((stk.get("CallbackMetadata") or {}).get("Item")) or []
    meta_map = {
        item.get("Name"): item.get("Value")
        for item in meta_items
        if isinstance(item, dict)
    }

    receipt = str(meta_map.get("MpesaReceiptNumber") or "").strip()
    amount_val = meta_map.get("Amount")
    paid_amount = Decimal(str(amount_val)) if amount_val is not None else None
    result_code_raw = stk.get("ResultCode")

    return {
        "checkout_request_id": stk.get("CheckoutRequestID") or "",
        "merchant_request_id": stk.get("MerchantRequestID") or "",
        "result_code": int(result_code_raw) if result_code_raw is not None else None,
        "result_desc": stk.get("ResultDesc") or "",
        "receipt": receipt,
        "paid_amount": paid_amount,
    }


def _schedule_receipt_sms(installment_id: int, receipt_code: str, amount: Decimal) -> None:
    def _send():
        try:
            fresh_inst = Installment.objects.select_related("event", "event__customer").get(
                pk=installment_id
            )
            send_payment_receipt_sms(
                installment=fresh_inst,
                receipt_code=receipt_code,
                amount=amount,
            )
        except Exception:
            logger.exception("Failed to send receipt SMS for installment #%s", installment_id)

    transaction.on_commit(_send)


# Step 5: Callback Processing
def process_mpesa_callback(raw_body: str) -> MpesaCallback:
    parsed = json.loads(raw_body)
    fields = _extract_callback_fields(parsed)

    callback_record = MpesaCallback.objects.create(
        checkout_request_id=fields["checkout_request_id"],
        merchant_request_id=fields["merchant_request_id"],
        result_code=fields["result_code"],
        result_desc=fields["result_desc"],
        mpesa_receipt_number=fields["receipt"],
        raw_payload=parsed,
        processed=False,
    )

    checkout_id = fields["checkout_request_id"]
    if not checkout_id:
        return callback_record

    try:
        installment = Installment.objects.select_related("event", "event__customer").get(
            checkout_request_id=checkout_id
        )
    except Installment.DoesNotExist:
        logger.warning("Callback for unknown CheckoutRequestID=%s", checkout_id)
        return callback_record

    if installment.status == Installment.Status.PAID:
        callback_record.processed = True
        callback_record.save(update_fields=["processed"])
        return callback_record

    if fields["result_code"] == 0:
        try:
            with transaction.atomic():
                locked_inst = (
                    Installment.objects.select_for_update()
                    .select_related("event", "event__customer")
                    .get(pk=installment.pk)
                )
                payment = (
                    Payment.objects.select_for_update()
                    .filter(checkout_request_id=checkout_id)
                    .first()
                )

                if locked_inst.status == Installment.Status.PAID:
                    callback_record.processed = True
                    callback_record.save(update_fields=["processed"])
                    return callback_record

                if fields["paid_amount"] is not None and fields["paid_amount"] != locked_inst.amount:
                    if payment:
                        payment.status = Payment.Status.FLAGGED
                        if fields["receipt"] and not Payment.objects.filter(
                            mpesa_receipt_number=fields["receipt"]
                        ).exclude(pk=payment.pk).exists():
                            payment.mpesa_receipt_number = fields["receipt"]
                        payment.save(update_fields=["status", "mpesa_receipt_number"])
                    logger.warning(
                        "Amount mismatch on CheckoutRequestID=%s: expected=%s got=%s",
                        checkout_id,
                        locked_inst.amount,
                        fields["paid_amount"],
                    )
                    return callback_record

                receipt_code = fields["receipt"] or f"STK-{checkout_id[-8:]}"
                now = timezone.now()

                locked_inst.status = Installment.Status.PAID
                locked_inst.mpesa_receipt = receipt_code
                locked_inst.paid_at = now
                locked_inst.save(update_fields=["status", "mpesa_receipt", "paid_at"])

                if payment:
                    payment.status = Payment.Status.VERIFIED
                    payment.mpesa_receipt_number = receipt_code
                    payment.verified_at = now
                    payment.save(update_fields=["status", "mpesa_receipt_number", "verified_at"])

                callback_record.processed = True
                callback_record.save(update_fields=["processed"])

                _schedule_receipt_sms(locked_inst.id, receipt_code, locked_inst.amount)
        except IntegrityError:
            logger.exception("IntegrityError settling CheckoutRequestID=%s", checkout_id)
    else:
        with transaction.atomic():
            payment = (
                Payment.objects.select_for_update()
                .filter(checkout_request_id=checkout_id)
                .first()
            )
            if payment and payment.status == Payment.Status.PENDING:
                payment.status = Payment.Status.FAILED
                payment.save(update_fields=["status"])
            callback_record.processed = True
            callback_record.save(update_fields=["processed"])

    return callback_record