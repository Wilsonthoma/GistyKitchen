import base64
from decimal import Decimal
import json
import logging
import urllib.error
import urllib.request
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


def _base_url() -> str:
    env = getattr(settings, "MPESA_ENV", "sandbox").lower()
    if env == "production":
        return "https://api.safaricom.co.ke"
    return "https://sandbox.safaricom.co.ke"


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
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise MpesaServiceError(f"Daraja HTTP {exc.code}: {body}") from exc
    except Exception as exc:
        raise MpesaServiceError(f"Daraja request failed: {exc}") from exc


def get_daraja_access_token() -> str:
    key = getattr(settings, "MPESA_CONSUMER_KEY", "")
    secret = getattr(settings, "MPESA_CONSUMER_SECRET", "")
    if not key or not secret:
        raise MpesaServiceError("MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET must be configured.")

    raw_auth = f"{key}:{secret}".encode("utf-8")
    encoded = base64.b64encode(raw_auth).decode("ascii")
    url = f"{_base_url()}/oauth/v1/generate?grant_type=client_credentials"
    data = _http_json(url, method="GET", headers={"Authorization": f"Basic {encoded}"})
    token = data.get("access_token")
    if not token:
        raise MpesaServiceError("Daraja did not return an access_token.")
    return token


def _stk_password_and_timestamp() -> tuple[str, str]:
    shortcode = getattr(settings, "MPESA_SHORTCODE", "174379")
    passkey = getattr(settings, "MPESA_PASSKEY", "")
    if not shortcode or not passkey:
        raise MpesaServiceError("MPESA_SHORTCODE and MPESA_PASSKEY must be configured.")
    timestamp = timezone.localtime(timezone.now()).strftime("%Y%m%d%H%M%S")
    raw = f"{shortcode}{passkey}{timestamp}".encode("utf-8")
    password = base64.b64encode(raw).decode("ascii")
    return password, timestamp


def initiate_stk_push(*, installment_id: int, phone_override: str | None = None) -> Payment:
    callback_url = getattr(settings, "MPESA_CALLBACK_URL", "")
    shortcode = getattr(settings, "MPESA_SHORTCODE", "174379")
    business_name = getattr(settings, "BUSINESS_NAME", "GistyKitchen")
    if not callback_url:
        raise MpesaServiceError("MPESA_CALLBACK_URL must be configured.")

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

        password, timestamp = _stk_password_and_timestamp()
        token = get_daraja_access_token()

        stk_payload = {
            "BusinessShortCode": shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": amount_int,
            "PartyA": phone,
            "PartyB": shortcode,
            "PhoneNumber": phone,
            "CallBackURL": callback_url,
            "AccountReference": f"{business_name}-E{installment.event.id}"[:12],
            "TransactionDesc": f"{business_name} {installment.label}"[:100],
        }

        resp = _http_json(
            f"{_base_url()}/mpesa/stkpush/v1/processrequest",
            method="POST",
            headers={"Authorization": f"Bearer {token}"},
            payload=stk_payload,
        )

        checkout_request_id = resp.get("CheckoutRequestID")
        if not checkout_request_id:
            raise MpesaServiceError(f"STK Push rejected: {resp}")

        installment.checkout_request_id = checkout_request_id
        installment.status = Installment.Status.PENDING
        installment.save(update_fields=["checkout_request_id", "status"])

        payment = Payment.objects.create(
            installment=installment,
            method=Payment.Method.MPESA_STK,
            amount=installment.amount,
            phone=phone,
            checkout_request_id=checkout_request_id,
            status=Payment.Status.PENDING,
        )
        return payment


def query_stk_status(checkout_request_id: str) -> dict:
    shortcode = getattr(settings, "MPESA_SHORTCODE", "174379")
    password, timestamp = _stk_password_and_timestamp()
    token = get_daraja_access_token()
    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    }
    return _http_json(
        f"{_base_url()}/mpesa/stkpushquery/v1/query",
        method="POST",
        headers={"Authorization": f"Bearer {token}"},
        payload=payload,
    )


def _extract_callback_fields(data: dict) -> dict:
    stk = (data.get("Body") or {}).get("stkCallback") or {}
    checkout_id = stk.get("CheckoutRequestID") or ""
    merchant_id = stk.get("MerchantRequestID") or ""
    result_code = stk.get("ResultCode")
    result_desc = stk.get("ResultDesc") or ""

    meta_items = ((stk.get("CallbackMetadata") or {}).get("Item")) or []
    meta_map = {
        item.get("Name"): item.get("Value")
        for item in meta_items
        if isinstance(item, dict)
    }

    receipt = str(meta_map.get("MpesaReceiptNumber") or "").strip()
    amount_val = meta_map.get("Amount")
    paid_amount = Decimal(str(amount_val)) if amount_val is not None else None

    return {
        "checkout_request_id": checkout_id,
        "merchant_request_id": merchant_id,
        "result_code": int(result_code) if result_code is not None else None,
        "result_desc": result_desc,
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
            logger.exception("Failed to send payment receipt SMS for installment #%s", installment_id)

    transaction.on_commit(_send)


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
        logger.warning("Callback received for unknown CheckoutRequestID=%s", checkout_id)
        return callback_record

    if installment.status == Installment.Status.PAID:
        callback_record.processed = True
        callback_record.save(update_fields=["processed"])
        return callback_record

    if fields["result_code"] == 0:
        query_confirmed = False
        try:
            query_resp = query_stk_status(checkout_id)
            query_code_raw = query_resp.get("ResultCode")
            query_code = int(query_code_raw) if query_code_raw is not None else None
            query_confirmed = query_code == 0
            if not query_confirmed:
                logger.warning(
                    "STK Query did not immediately confirm CheckoutRequestID=%s: %s",
                    checkout_id,
                    query_resp,
                )
        except Exception:
            logger.exception("STK Query failed during callback for CheckoutRequestID=%s", checkout_id)

        if not query_confirmed:
            return callback_record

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
            logger.exception("IntegrityError while settling CheckoutRequestID=%s", checkout_id)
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