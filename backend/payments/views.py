# payments/views.py
from decimal import Decimal, InvalidOperation
import json
import logging
from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from auditing.services import record_audit
from events.models import Installment
from events.permissions import IsAdminOrStaffManualPayment, IsAdminOrStaffReadOnly
from notifications.services import send_payment_receipt_sms
from .models import Payment
from .services import MpesaServiceError, initiate_stk_push, process_mpesa_callback

logger = logging.getLogger(__name__)


@api_view(["POST"])
@permission_classes([IsAdminOrStaffReadOnly])
def request_stk_push_view(request, installment_id: int):
    phone_override = request.data.get("phone")
    try:
        payment = initiate_stk_push(
            installment_id=installment_id,
            phone_override=phone_override,
        )
    except Installment.DoesNotExist:
        return Response({"detail": "Installment not found."}, status=status.HTTP_404_NOT_FOUND)
    except (ValueError, MpesaServiceError) as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    record_audit(
        actor=request.user,
        action="mpesa.stk_push_initiated",
        target_model="Installment",
        target_id=installment_id,
        details={
            "payment_id": payment.id,
            "checkout_request_id": payment.checkout_request_id,
            "phone": payment.phone,
            "amount": str(payment.amount),
        },
    )

    return Response(
        {
            "message": "STK Push initiated.",
            "payment_id": payment.id,
            "checkout_request_id": payment.checkout_request_id,
            "status": payment.status,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([IsAdminOrStaffManualPayment])
def record_manual_payment_view(request, installment_id: int):
    method = request.data.get("method", Payment.Method.MANUAL_CASH)
    allowed_methods = {
        Payment.Method.MANUAL_CASH,
        Payment.Method.MANUAL_MPESA,
        Payment.Method.BANK_TRANSFER,
    }
    if method not in allowed_methods:
        return Response(
            {"detail": "Invalid manual payment method."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    receipt_ref = (request.data.get("mpesa_receipt_number") or "").strip() or None
    amount_raw = request.data.get("amount")

    if amount_raw is not None and amount_raw != "":
        try:
            amount = Decimal(str(amount_raw))
        except (InvalidOperation, ValueError, TypeError):
            return Response(
                {"detail": "Invalid amount format."},
                status=status.HTTP_400_BAD_REQUEST,
            )
    else:
        amount = None

    try:
        with transaction.atomic():
            try:
                installment = (
                    Installment.objects.select_for_update()
                    .select_related("event", "event__customer")
                    .get(pk=installment_id)
                )
            except Installment.DoesNotExist:
                return Response(
                    {"detail": "Installment not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if installment.status == Installment.Status.PAID:
                return Response(
                    {"detail": "Installment is already marked as paid."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            effective_amount = amount if amount is not None else installment.amount
            if effective_amount <= Decimal("0"):
                return Response(
                    {"detail": "Payment amount must be greater than zero."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if effective_amount != installment.amount:
                return Response(
                    {"detail": f"Amount must match installment amount ({installment.amount})."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if receipt_ref and Payment.objects.filter(mpesa_receipt_number=receipt_ref).exists():
                return Response(
                    {"detail": "A payment with this receipt number already exists."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            now = timezone.now()
            final_receipt = receipt_ref or f"MAN-{installment.id}-{int(now.timestamp())}"

            payment = Payment.objects.create(
                installment=installment,
                method=method,
                amount=effective_amount,
                phone=installment.event.customer.phone,
                mpesa_receipt_number=final_receipt,
                status=Payment.Status.VERIFIED,
                verified_at=now,
            )

            installment.status = Installment.Status.PAID
            installment.mpesa_receipt = final_receipt
            installment.paid_at = now
            installment.save(update_fields=["status", "mpesa_receipt", "paid_at"])

            def _notify_after_commit(
                inst_id=installment.id,
                receipt=final_receipt,
                paid_amt=effective_amount,
            ):
                try:
                    fresh_inst = Installment.objects.select_related(
                        "event", "event__customer"
                    ).get(pk=inst_id)
                    send_payment_receipt_sms(
                        installment=fresh_inst,
                        receipt_code=receipt,
                        amount=paid_amt,
                    )
                except Exception:
                    logger.exception(
                        "Failed to send payment receipt SMS for installment #%s", inst_id
                    )

            transaction.on_commit(_notify_after_commit)

            record_audit(
                actor=request.user,
                action="payment.manual_recorded",
                target_model="Installment",
                target_id=installment.id,
                details={
                    "payment_id": payment.id,
                    "method": method,
                    "amount": str(effective_amount),
                    "receipt": final_receipt,
                },
            )
    except IntegrityError:
        return Response(
            {"detail": "Could not record payment due to a duplicate reference or database conflict."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return Response(
        {
            "message": "Manual payment recorded and installment marked paid.",
            "payment_id": payment.id,
            "receipt": final_receipt,
        },
        status=status.HTTP_201_CREATED,
    )


@csrf_exempt
def mpesa_callback_view(request):
    if request.method != "POST":
        return JsonResponse(
            {"ResultCode": 1, "ResultDesc": "Method not allowed"},
            status=405,
        )

    raw_body = request.body.decode("utf-8", errors="replace")
    try:
        json.loads(raw_body)
        process_mpesa_callback(raw_body)
    except Exception:
        logger.exception("Error processing M-Pesa callback payload: %s", raw_body)

    return JsonResponse({"ResultCode": 0, "ResultDesc": "Accepted"})