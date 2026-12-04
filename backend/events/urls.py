from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    BlogPostViewSet,
    CateringPackageViewSet,
    CustomerViewSet,
    EventCategoryViewSet,
    EventViewSet,
    GalleryItemViewSet,
    InquiryViewSet,
    InstallmentViewSet,
    MenuItemViewSet,
    ServiceOfferingViewSet,
    catalog_overview,
    dashboard_summary,
)

router = DefaultRouter()
router.register(r"customers", CustomerViewSet, basename="customer")
router.register(r"events", EventViewSet, basename="event")
router.register(r"installments", InstallmentViewSet, basename="installment")
router.register(r"inquiries", InquiryViewSet, basename="inquiry")
router.register(r"event-categories", EventCategoryViewSet, basename="event-category")
router.register(r"services", ServiceOfferingViewSet, basename="service-offering")
router.register(r"menu-items", MenuItemViewSet, basename="menu-item")
router.register(r"packages", CateringPackageViewSet, basename="catering-package")
router.register(r"gallery-items", GalleryItemViewSet, basename="gallery-item")
router.register(r"blog-posts", BlogPostViewSet, basename="blog-post")

urlpatterns = [
    path("", include(router.urls)),
    path("catalog/", catalog_overview, name="catalog-overview"),
    path("dashboard/summary/", dashboard_summary, name="dashboard-summary"),
]