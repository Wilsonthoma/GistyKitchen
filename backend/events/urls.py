from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    CustomerViewSet,
    EventViewSet,
    InquiryViewSet,
    InstallmentViewSet,
    dashboard_summary,
)

router = DefaultRouter()
router.register(r"customers", CustomerViewSet, basename="customer")
router.register(r"events", EventViewSet, basename="event")
router.register(r"installments", InstallmentViewSet, basename="installment")
router.register(r"inquiries", InquiryViewSet, basename="inquiry")

urlpatterns = [
    path("", include(router.urls)),
    path("dashboard/summary/", dashboard_summary, name="dashboard-summary"),
]