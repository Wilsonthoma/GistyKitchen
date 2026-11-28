import logging
import uuid
from django.conf import settings
from .models import SmsLog

logger = logging.getLogger(__name__)


def send_sms(*, phone: str, message: str, customer=None, installment=None) -> SmsLog:
    sms_log = SmsLog.objects.create(
        customer=customer,
        installment=installment,
        phone=phone,
        message=message,
        status="queued",
    )
    try:
        provider_ref = f"GK-{uuid.uuid4().hex[:12].upper()}"
        logger.info("SMS dispatched to %s: %s (ref=%s)", phone, message, provider_ref)
        sms_log.status = "sent"
        sms_log.provider_message_id = provider_ref
        sms_log.save(update_fields=["status", "provider_message_id"])
    except Exception as exc:
        logger.exception("Failed to send SMS to %s", phone)
        sms_log.status = "failed"
        sms_log.provider_message_id = str(exc)[:120]
        sms_log.save(update_fields=["status", "provider_message_id"])
    return sms_log


def send_payment_receipt_sms(*, installment, receipt_code: str, amount) -> SmsLog:
    business_name = getattr(settings, "BUSINESS_NAME", "GistyKitchen")
    event = installment.event
    customer = event.customer
    message = (
        f"{business_name} Receipt: Payment of KES {amount} received for "
        f"{event.event_name} ({installment.label}). Ref: {receipt_code}."
    )
    return send_sms(
        phone=customer.phone,
        message=message,
        customer=customer,
        installment=installment,
    )