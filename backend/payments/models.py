from django.db import models
from events.models import Installment


class Payment(models.Model):
    class Method(models.TextChoices):
        MPESA_STK = "mpesa_stk", "M-Pesa STK Push"
        MANUAL_CASH = "manual_cash", "Manual Cash"
        MANUAL_MPESA = "manual_mpesa", "Manual M-Pesa"
        BANK_TRANSFER = "bank_transfer", "Bank Transfer"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        VERIFIED = "verified", "Verified"
        FAILED = "failed", "Failed"
        FLAGGED = "flagged", "Flagged for Review"

    installment = models.ForeignKey(
        Installment,
        on_delete=models.PROTECT,
        related_name="payments",
    )
    method = models.CharField(
        max_length=20,
        choices=Method.choices,
        default=Method.MPESA_STK,
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    phone = models.CharField(max_length=15)
    checkout_request_id = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True,
    )
    mpesa_receipt_number = models.CharField(
        max_length=50,
        unique=True,
        null=True,
        blank=True,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Payment #{self.id} - KES {self.amount} ({self.status})"


class MpesaCallback(models.Model):
    checkout_request_id = models.CharField(max_length=100, db_index=True)
    merchant_request_id = models.CharField(max_length=100, blank=True, default="")
    result_code = models.IntegerField(null=True, blank=True)
    result_desc = models.CharField(max_length=255, blank=True, default="")
    mpesa_receipt_number = models.CharField(max_length=50, blank=True, default="")
    raw_payload = models.JSONField()
    processed = models.BooleanField(default=False)
    received_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-received_at"]

    def __str__(self):
        return f"Callback {self.checkout_request_id} (Code: {self.result_code})"