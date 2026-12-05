from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from auditing.services import record_audit
from .models import (
    CateringPackage,
    Customer,
    Event,
    EventCategory,
    GalleryItem,
    Inquiry,
    Installment,
    MenuItem,
    ServiceOffering,
)
from .permissions import IsAdminOrStaffReadOnly, is_admin_user
from .serializers import (
    CateringPackageSerializer,
    CustomerSerializer,
    EventCategorySerializer,
    EventSerializer,
    GalleryItemSerializer,
    InquirySerializer,
    InstallmentSerializer,
    MenuItemSerializer,
    ServiceOfferingSerializer,
)


class _PublicReadAdminWriteViewSet(viewsets.ModelViewSet):
    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [permissions.AllowAny()]
        return [IsAdminOrStaffReadOnly()]


class EventCategoryViewSet(_PublicReadAdminWriteViewSet):
    queryset = EventCategory.objects.order_by("sort_order", "name")
    serializer_class = EventCategorySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            return qs.filter(is_active=True)
        return qs


class ServiceOfferingViewSet(_PublicReadAdminWriteViewSet):
    queryset = ServiceOffering.objects.order_by("sort_order", "title")
    serializer_class = ServiceOfferingSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            return qs.filter(is_active=True)
        return qs


class MenuItemViewSet(_PublicReadAdminWriteViewSet):
    serializer_class = MenuItemSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            qs = qs.filter(is_available=True)
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        return qs


class CateringPackageViewSet(_PublicReadAdminWriteViewSet):
    queryset = CateringPackage.objects.order_by("sort_order", "price_kes")
    serializer_class = CateringPackageSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            return qs.filter(is_active=True)
        return qs


class GalleryItemViewSet(_PublicReadAdminWriteViewSet):
    queryset = GalleryItem.objects.order_by("sort_order", "-created_at", "id")
    serializer_class = GalleryItemSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            return qs.filter(is_active=True)
        return qs


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def catalog_overview(request):
    context = {"request": request}
    return Response(
        {
            "currency": "KES",
            "event_categories": EventCategorySerializer(
                EventCategory.objects.filter(is_active=True).order_by("sort_order", "name"),
                many=True,
                context=context,
            ).data,
            "services": ServiceOfferingSerializer(
                ServiceOffering.objects.filter(is_active=True).order_by("sort_order", "title"),
                many=True,
                context=context,
            ).data,
            "menus": MenuItemSerializer(
                MenuItem.objects.filter(is_available=True).order_by("category", "sort_order", "name"),
                many=True,
                context=context,
            ).data,
            "packages": CateringPackageSerializer(
                CateringPackage.objects.filter(is_active=True).order_by("sort_order", "price_kes"),
                many=True,
                context=context,
            ).data,
            "gallery": GalleryItemSerializer(
                GalleryItem.objects.filter(is_active=True).order_by("sort_order", "-created_at", "id"),
                many=True,
                context=context,
            ).data,
        }
    )


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.order_by("-created_at")
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminOrStaffReadOnly]

    def perform_create(self, serializer):
        customer = serializer.save()
        record_audit(
            actor=self.request.user,
            action="customer.created",
            target_model="Customer",
            target_id=customer.id,
            details={"name": customer.name, "phone": customer.phone},
        )


class EventViewSet(viewsets.ModelViewSet):
    queryset = (
        Event.objects.select_related("customer", "payment_plan")
        .prefetch_related("installments")
        .order_by("event_date")
    )
    serializer_class = EventSerializer
    permission_classes = [IsAdminOrStaffReadOnly]

    def perform_create(self, serializer):
        event = serializer.save()
        record_audit(
            actor=self.request.user,
            action="event.created_with_plan",
            target_model="Event",
            target_id=event.id,
            details={
                "event_name": event.event_name,
                "total_quote": str(event.total_quote),
                "customer_phone": event.customer.phone,
            },
        )

    @action(detail=True, methods=["patch", "post"], url_path="allocation")
    def update_allocation(self, request, pk=None):
        event = self.get_object()
        serializer = self.get_serializer(event, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        record_audit(
            actor=request.user,
            action="event.allocation_updated",
            target_model="Event",
            target_id=event.id,
            details={
                "food_menu": event.food_menu,
                "asset_kit": event.asset_kit,
                "staff_count": event.staff_count,
                "internal_budget": str(event.internal_budget)
                if event.internal_budget is not None
                else None,
            },
        )
        return Response(serializer.data)


class InstallmentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Installment.objects.select_related("event", "event__customer").order_by("due_date")
    serializer_class = InstallmentSerializer
    permission_classes = [IsAdminOrStaffReadOnly]


class InquiryViewSet(viewsets.ModelViewSet):
    queryset = Inquiry.objects.select_related("converted_event").order_by("-created_at")
    serializer_class = InquirySerializer
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [IsAdminOrStaffReadOnly()]

    def perform_create(self, serializer):
        inquiry = serializer.save(status=Inquiry.Status.NEW)
        record_audit(
            actor=self.request.user if self.request.user.is_authenticated else None,
            action="inquiry.created",
            target_model="Inquiry",
            target_id=inquiry.id,
            details={
                "name": inquiry.name,
                "phone": inquiry.phone,
                "event_date": inquiry.event_date.isoformat(),
                "package_topic": inquiry.package_topic,
            },
        )

    def partial_update(self, request, *args, **kwargs):
        inquiry = self.get_object()
        next_status = request.data.get("status")
        valid_statuses = {choice[0] for choice in Inquiry.Status.choices}
        if not next_status or next_status not in valid_statuses:
            return Response(
                {"detail": f"Status must be one of: {', '.join(sorted(valid_statuses))}."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        inquiry.status = next_status
        inquiry.save(update_fields=["status"])
        record_audit(
            actor=request.user,
            action="inquiry.status_updated",
            target_model="Inquiry",
            target_id=inquiry.id,
            details={"status": inquiry.status},
        )
        return Response(self.get_serializer(inquiry).data)

    @action(detail=True, methods=["post"], url_path="convert")
    @transaction.atomic
    def convert_to_event(self, request, pk=None):
        if not is_admin_user(request.user):
            return Response(
                {"detail": "Only Admin users can convert inquiries into events."},
                status=status.HTTP_403_FORBIDDEN,
            )

        inquiry = Inquiry.objects.select_for_update().get(pk=pk)
        if inquiry.converted_event_id is not None:
            return Response(
                {"detail": "This inquiry has already been converted into an event."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payload = {
            "event_name": (
                request.data.get("event_name") or f"{inquiry.name} - {inquiry.package_topic}"
            ).strip(),
            "event_type": request.data.get("event_type") or Event.EventType.OTHER,
            "event_date": request.data.get("event_date") or inquiry.event_date.isoformat(),
            "total_quote": request.data.get("total_quote"),
            "deposit_amount": request.data.get("deposit_amount"),
            "agreement_confirmed": bool(request.data.get("agreement_confirmed", True)),
            "agreement_type": request.data.get("agreement_type") or "Signed Catering Contract",
            "notes": (
                request.data.get("notes")
                if request.data.get("notes") is not None
                else inquiry.message
            ).strip(),
            "customer_name": inquiry.name,
            "customer_phone": inquiry.phone,
        }

        event_serializer = EventSerializer(data=payload)
        event_serializer.is_valid(raise_exception=True)
        event = event_serializer.save()

        inquiry.status = Inquiry.Status.CONVERTED
        inquiry.converted_event = event
        inquiry.save(update_fields=["status", "converted_event"])

        record_audit(
            actor=request.user,
            action="inquiry.converted_to_event",
            target_model="Inquiry",
            target_id=inquiry.id,
            details={
                "event_id": event.id,
                "event_name": event.event_name,
                "total_quote": str(event.total_quote),
            },
        )

        return Response(
            {
                "inquiry": InquirySerializer(inquiry).data,
                "event": EventSerializer(event).data,
            },
            status=status.HTTP_201_CREATED,
        )


@api_view(["GET"])
@permission_classes([IsAdminOrStaffReadOnly])
def dashboard_summary(request):
    today = timezone.localdate()

    unpaid_deposits = Installment.objects.filter(
        label__iexact="Deposit",
        status__in=[Installment.Status.PENDING, Installment.Status.OVERDUE],
    )
    upcoming_balances = Installment.objects.filter(
        label__iexact="Balance",
        status=Installment.Status.PENDING,
        due_date__gte=today,
    )
    overdue_installments = Installment.objects.filter(
        status=Installment.Status.PENDING,
        due_date__lt=today,
    ) | Installment.objects.filter(status=Installment.Status.OVERDUE)

    def sum_amount(qs):
        total = sum((item.amount for item in qs), Decimal("0.00"))
        return f"{total:.2f}"

    return Response(
        {
            "as_of_date": today.isoformat(),
            "unpaid_deposits_count": unpaid_deposits.count(),
            "unpaid_deposits_total": sum_amount(unpaid_deposits),
            "upcoming_balances_count": upcoming_balances.count(),
            "upcoming_balances_total": sum_amount(upcoming_balances),
            "overdue_count": overdue_installments.count(),
            "overdue_total": sum_amount(overdue_installments),
        }
    )