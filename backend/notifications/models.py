from django.db import models
from events.models import Customer, Installment


class SmsLog(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True)
    installment = models.ForeignKey(Installment, on_delete=models.SET_NULL, null=True, blank=True)
    phone = models.CharField(max_length=15)
    message = models.TextField()
    status = models.CharField(max_length=30, default="queued")  # queued, sent, failed
    provider_message_id = models.CharField(max_length=120, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"SMS to {self.phone} [{self.status}]"