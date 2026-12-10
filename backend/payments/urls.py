# payments/urls.py
from django.urls import path
from .views import (
    mpesa_callback_view,
    record_manual_payment_view,
    request_stk_push_view,
)

urlpatterns = [
    path(
        "installments/<int:installment_id>/request-stk/",
        request_stk_push_view,
        name="request-stk-push",
    ),
    path(
        "installments/<int:installment_id>/record-manual/",
        record_manual_payment_view,
        name="record-manual-payment",
    ),
    path(
        "mpesa/callback/",
        mpesa_callback_view,
        name="mpesa-callback",
    ),
]