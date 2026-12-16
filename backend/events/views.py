import csv
import io
from decimal import Decimal

from django.core.cache import cache
from django.db import transaction
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from auditing.services import record_audit

from .models import (
    BlogPost,
    CateringPackage,
    CompanyAsset,
    Customer,
    Event,
    EventAllocationDocument,
    EventAllocationItem,
    EventCategory,
    GalleryItem,
    Inquiry,
    Installment,
    MenuItem,
    ServiceOffering,
)
from .permissions import (
    IsAdminOrStaffReadOnly,
    is_admin_user,
    is_staff_or_admin_user,
)
from .serializers import (
    BlogPostSerializer,
    CateringPackageListSerializer,
    CateringPackageSerializer,
    CompanyAssetSerializer,
    CustomerSerializer,
    EventAllocationDocumentSerializer,
    EventAllocationItemSerializer,
    EventCategorySerializer,
    EventSerializer,
    GalleryItemSerializer,
    InquirySerializer,
    InstallmentSerializer,
    MenuItemListSerializer,
    MenuItemSerializer,
    ServiceOfferingListSerializer,
    ServiceOfferingSerializer,
)


def _has_paid_installment(event: Event) -> bool:
    return event.installments.filter(status=Installment.Status.PAID).exists()


def _allocation_gate_error(event: Event):
    if not event.agreement_confirmed:
        return "Agreement must be confirmed before allocating event resources."
    if not _has_paid_installment(event):
        return "A paid installment is required before allocating event resources."
    return None


class _PublicReadAdminWriteViewSet(viewsets.ModelViewSet):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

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

    def perform_create(self, serializer):
        serializer.save()
        cache.clear()

    def perform_update(self, serializer):
        serializer.save()
        cache.clear()

    def perform_destroy(self, instance):
        instance.delete()
        cache.clear()


class CompanyAssetViewSet(viewsets.ModelViewSet):
    queryset = CompanyAsset.objects.order_by("sort_order", "name")
    serializer_class = CompanyAssetSerializer
    permission_classes = [IsAdminOrStaffReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not is_staff_or_admin_user(
            self.request.user
        ):
            return qs.filter(is_active=True)
        return qs

    def perform_create(self, serializer):
        asset = serializer.save()
        record_audit(
            actor=self.request.user,
            action="asset.created",
            target_model="CompanyAsset",
            target_id=asset.id,
            details={
                "name": asset.name,
                "quantity_available": asset.quantity_available,
                "is_active": asset.is_active,
            },
        )

    def perform_update(self, serializer):
        asset = serializer.save()
        record_audit(
            actor=self.request.user,
            action="asset.updated",
            target_model="CompanyAsset",
            target_id=asset.id,
            details={
                "name": asset.name,
                "quantity_available": asset.quantity_available,
                "is_active": asset.is_active,
            },
        )

    def perform_destroy(self, instance):
        asset_id = instance.id
        asset_name = instance.name
        super().perform_destroy(instance)
        record_audit(
            actor=self.request.user,
            action="asset.deleted",
            target_model="CompanyAsset",
            target_id=asset_id,
            details={"name": asset_name},
        )


class ServiceOfferingViewSet(_PublicReadAdminWriteViewSet):
    queryset = ServiceOffering.objects.order_by("sort_order", "title")

    def get_serializer_class(self):
        if self.action == "list":
            return ServiceOfferingListSerializer
        return ServiceOfferingSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            return qs.filter(is_active=True)
        return qs

    @method_decorator(cache_page(60 * 5))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 5))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save()
        cache.clear()

    def perform_update(self, serializer):
        serializer.save()
        cache.clear()

    def perform_destroy(self, instance):
        instance.delete()
        cache.clear()


class MenuItemViewSet(_PublicReadAdminWriteViewSet):
    queryset = MenuItem.objects.order_by("category", "sort_order", "name")

    def get_serializer_class(self):
        if self.action == "list":
            return MenuItemListSerializer
        return MenuItemSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            qs = qs.filter(is_available=True)
        category = (self.request.query_params.get("category") or "").strip()
        if category:
            qs = qs.filter(category=category)
        service_slug = (self.request.query_params.get("service_slug") or "").strip()
        if service_slug:
            qs = qs.filter(service_slug=service_slug)
        return qs

    @method_decorator(cache_page(60 * 5))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 5))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save()
        cache.clear()

    def perform_update(self, serializer):
        serializer.save()
        cache.clear()

    def perform_destroy(self, instance):
        instance.delete()
        cache.clear()


class CateringPackageViewSet(_PublicReadAdminWriteViewSet):
    queryset = CateringPackage.objects.order_by("sort_order", "price_kes")

    def get_serializer_class(self):
        if self.action == "list":
            return CateringPackageListSerializer
        return CateringPackageSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            return qs.filter(is_active=True)
        return qs

    @method_decorator(cache_page(60 * 5))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 5))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save()
        cache.clear()

    def perform_update(self, serializer):
        serializer.save()
        cache.clear()

    def perform_destroy(self, instance):
        instance.delete()
        cache.clear()


class GalleryItemViewSet(_PublicReadAdminWriteViewSet):
    queryset = GalleryItem.objects.order_by("sort_order", "-created_at", "id")
    serializer_class = GalleryItemSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not (
            self.request.user
            and self.request.user.is_authenticated
            and (self.request.user.is_staff or self.request.user.is_superuser)
        ):
            return qs.filter(is_active=True)
        service_slug = (self.request.query_params.get("service_slug") or "").strip()
        if service_slug:
            qs = qs.filter(service_slug=service_slug)
        return qs

    @method_decorator(cache_page(60 * 5))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 5))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save()
        cache.clear()

    def perform_update(self, serializer):
        serializer.save()
        cache.clear()

    def perform_destroy(self, instance):
        instance.delete()
        cache.clear()


class BlogPostViewSet(_PublicReadAdminWriteViewSet):
    queryset = BlogPost.objects.order_by("sort_order", "-created_at", "id")
    serializer_class = BlogPostSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not is_staff_or_admin_user(
            self.request.user
        ):
            return qs.filter(is_active=True)
        return qs

    @method_decorator(cache_page(60 * 5))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 5))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save()
        cache.clear()

    def perform_update(self, serializer):
        serializer.save()
        cache.clear()

    def perform_destroy(self, instance):
        instance.delete()
        cache.clear()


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
                MenuItem.objects.filter(is_available=True).order_by(
                    "category", "sort_order", "name"
                ),
                many=True,
                context=context,
            ).data,
            "packages": CateringPackageSerializer(
                CateringPackage.objects.filter(is_active=True).order_by("sort_order", "price_kes"),
                many=True,
                context=context,
            ).data,
            "gallery": GalleryItemSerializer(
                GalleryItem.objects.filter(is_active=True).order_by(
                    "sort_order", "-created_at", "id"
                ),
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
        .prefetch_related("installments", "allocation_items", "allocation_documents")
        .order_by("event_date")
    )
    serializer_class = EventSerializer
    permission_classes = [IsAdminOrStaffReadOnly]
    http_method_names = ["get", "post", "patch", "put", "delete", "head", "options"]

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

    def perform_destroy(self, instance):
        event_id = instance.id
        event_name = instance.event_name
        super().perform_destroy(instance)
        record_audit(
            actor=self.request.user,
            action="event.deleted",
            target_model="Event",
            target_id=event_id,
            details={"event_name": event_name},
        )

    @action(detail=True, methods=["patch", "post", "delete"], url_path="allocation")
    @transaction.atomic
    def update_allocation(self, request, pk=None):
        event = self.get_object()

        if request.method == "DELETE":
            event.asset_kit = ""
            event.asset_allocations = []
            event.status = Event.Status.SCHEDULED
            event.save(update_fields=["asset_kit", "asset_allocations", "status"])
            event.allocation_items.all().delete()
            record_audit(
                actor=request.user,
                action="event.allocation_cleared",
                target_model="Event",
                target_id=event.id,
                details={"status": event.status},
            )
            serializer = self.get_serializer(event, context={"request": request})
            return Response(serializer.data)

        gate_error = _allocation_gate_error(event)
        if gate_error:
            return Response({"detail": gate_error}, status=status.HTTP_403_FORBIDDEN)

        serializer = self.get_serializer(
            event,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        updated_event = serializer.save()
        record_audit(
            actor=request.user,
            action="event.allocation_updated",
            target_model="Event",
            target_id=updated_event.id,
            details={
                "food_menu": updated_event.food_menu,
                "asset_kit": updated_event.asset_kit,
                "asset_allocations": updated_event.asset_allocations,
                "staff_count": updated_event.staff_count,
                "status": updated_event.status,
                "internal_budget": str(updated_event.internal_budget)
                if updated_event.internal_budget is not None
                else None,
            },
        )
        return Response(serializer.data)

    @action(
        detail=True,
        methods=["get", "post"],
        url_path="allocation-documents",
        parser_classes=[MultiPartParser, FormParser, JSONParser],
    )
    def allocation_documents(self, request, pk=None):
        event = self.get_object()
        if request.method == "GET":
            docs = event.allocation_documents.all()
            return Response(
                EventAllocationDocumentSerializer(
                    docs, many=True, context={"request": request}
                ).data
            )

        gate_error = _allocation_gate_error(event)
        if gate_error:
            return Response({"detail": gate_error}, status=status.HTTP_403_FORBIDDEN)

        uploaded = request.FILES.get("document") or request.FILES.get("file")
        if not uploaded:
            return Response(
                {"detail": "Attach a document file under 'document' or 'file'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        doc = EventAllocationDocument.objects.create(
            event=event,
            document=uploaded,
            original_name=uploaded.name,
            file_size=uploaded.size or 0,
        )
        record_audit(
            actor=request.user,
            action="event.allocation_document_uploaded",
            target_model="EventAllocationDocument",
            target_id=doc.id,
            details={
                "event_id": event.id,
                "original_name": doc.original_name,
                "file_size": doc.file_size,
            },
        )
        return Response(
            EventAllocationDocumentSerializer(doc, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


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
                "custom_menu_requested": inquiry.custom_menu_requested,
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
        if inquiry.converted_event_id is not None and next_status != Inquiry.Status.CONVERTED:
            return Response(
                {"detail": "Converted inquiries cannot be moved to another status."},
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

        service_slug = (request.data.get("service_slug") or "").strip().lower()
        event_type = request.data.get("event_type") or service_slug or Event.EventType.OTHER

        payload = {
            "event_name": (
                request.data.get("event_name") or f"{inquiry.name} - {inquiry.package_topic}"
            ).strip(),
            "event_type": event_type,
            "service_slug": service_slug,
            "event_date": request.data.get("event_date") or inquiry.event_date.isoformat(),
            "guest_count": request.data.get("guest_count")
            if request.data.get("guest_count") is not None
            else (inquiry.estimated_guests or 0),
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


class EventAllocationItemViewSet(viewsets.ModelViewSet):
    serializer_class = EventAllocationItemSerializer
    permission_classes = [IsAdminOrStaffReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_event(self):
        event_id = self.kwargs.get("event_pk")
        return Event.objects.get(pk=event_id)

    def get_queryset(self):
        event_id = self.kwargs.get("event_pk")
        return EventAllocationItem.objects.filter(event_id=event_id).order_by(
            "created_at", "id"
        )

    def create(self, request, *args, **kwargs):
        try:
            event = self.get_event()
        except Event.DoesNotExist:
            return Response(
                {"detail": "Event not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        gate_error = _allocation_gate_error(event)
        if gate_error:
            return Response({"detail": gate_error}, status=status.HTTP_403_FORBIDDEN)

        csv_file = request.FILES.get("csv_file")
        if csv_file:
            return self._handle_csv_upload(event, csv_file)

        data = request.data.copy()
        data["event"] = event.id
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        item = serializer.save(event=event)
        return Response(
            self.get_serializer(item).data,
            status=status.HTTP_201_CREATED,
        )

    def _handle_csv_upload(self, event, csv_file):
        try:
            decoded = csv_file.read().decode("utf-8")
        except UnicodeDecodeError:
            return Response(
                {"detail": "CSV file must be UTF-8 encoded."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        reader = csv.DictReader(io.StringIO(decoded))
        created_items = []
        errors = []

        for row_index, row in enumerate(reader, start=1):
            normalized = {
                (k or "").strip().lower(): (v or "").strip()
                for k, v in row.items()
            }
            product = (
                normalized.get("product")
                or normalized.get("product_name")
                or normalized.get("item")
                or ""
            )
            quantity = normalized.get("quantity") or normalized.get("qty") or ""
            unit_price = (
                normalized.get("amount")
                or normalized.get("unit_price")
                or normalized.get("price")
                or ""
            )

            if not product or not quantity or not unit_price:
                errors.append(
                    f"Row {row_index}: missing product, quantity, or amount."
                )
                continue

            try:
                quantity_val = Decimal(quantity)
                unit_price_val = Decimal(unit_price)
            except Exception:
                errors.append(
                    f"Row {row_index}: quantity and amount must be numeric."
                )
                continue

            serializer = self.get_serializer(
                data={
                    "product_name": product,
                    "quantity": str(quantity_val),
                    "unit_price": str(unit_price_val),
                }
            )
            if serializer.is_valid():
                item = serializer.save(event=event)
                created_items.append(self.get_serializer(item).data)
            else:
                errors.append(f"Row {row_index}: {serializer.errors}")

        status_code = (
            status.HTTP_201_CREATED if created_items else status.HTTP_400_BAD_REQUEST
        )
        return Response(
            {
                "created": created_items,
                "errors": errors,
                "count": len(created_items),
            },
            status=status_code,
        )


@api_view(["GET"])
@permission_classes([IsAdminOrStaffReadOnly])
def dashboard_summary(request):
    today = timezone.localdate()

    events_qs = Event.objects.exclude(status=Event.Status.CANCELLED)
    total_events = events_qs.count()
    total_quoted = sum((ev.total_quote for ev in events_qs), Decimal("0.00"))

    paid_installments = Installment.objects.filter(status=Installment.Status.PAID)
    total_collected = sum((inst.amount for inst in paid_installments), Decimal("0.00"))

    active_unpaid = Installment.objects.filter(
        status__in=[Installment.Status.PENDING, Installment.Status.OVERDUE]
    )
    pending_balance = sum((inst.amount for inst in active_unpaid), Decimal("0.00"))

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

    def fmt(val: Decimal) -> str:
        return f"{val:.2f}"

    return Response(
        {
            "as_of_date": today.isoformat(),
            "total_events": total_events,
            "total_quoted": fmt(total_quoted),
            "total_collected": fmt(total_collected),
            "pending_balance": fmt(pending_balance),
            "unpaid_deposits_count": unpaid_deposits.count(),
            "unpaid_deposits_total": fmt(
                sum((item.amount for item in unpaid_deposits), Decimal("0.00"))
            ),
            "upcoming_balances_count": upcoming_balances.count(),
            "upcoming_balances_total": fmt(
                sum((item.amount for item in upcoming_balances), Decimal("0.00"))
            ),
            "overdue_count": overdue_installments.count(),
            "overdue_total": fmt(
                sum((item.amount for item in overdue_installments), Decimal("0.00"))
            ),
        }
    )