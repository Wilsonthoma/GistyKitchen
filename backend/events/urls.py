# backend/events/urls.py
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import CustomerViewSet, EventViewSet, InstallmentViewSet, dashboard_summary

router = DefaultRouter()
router.register(r"customers", CustomerViewSet, basename="customer")
router.register(r"events", EventViewSet, basename="event")
router.register(r"installments", InstallmentViewSet, basename="installment")

urlpatterns = [
    path("", include(router.urls)),
    path("dashboard/summary/", dashboard_summary, name="dashboard-summary"),
]