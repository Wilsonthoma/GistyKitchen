from datetime import timedelta
from decimal import Decimal, ROUND_HALF_UP
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from cloudinary.exceptions import Error as CloudinaryError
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
    PaymentPlan,
    ServiceOffering,
)
from .utils import map_service_slug_to_event_type, normalize_kenyan_phone


def validate_word_limit(value, limit):
    word_count = len(value.split())
    if word_count > limit:
        raise serializers.ValidationError(
            f"Use no more than {limit} words (currently {word_count})."
        )
    return value


def save_with_cloudinary_errors(saver):
    """Run a model save and convert Cloudinary errors into clean 400 responses."""
    try:
        return saver()
    except CloudinaryError as exc:
        raise serializers.ValidationError(
            {"media": f"Media upload failed: {exc}"}
        ) from exc


# ============================================================
# CORE APP SERIALIZERS
# ============================================================

class EventCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EventCategory
        fields = ["id", "name", "slug", "description", "is_active", "sort_order"]


class CompanyAssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyAsset
        fields = [
            "id",
            "name",
            "code",
            "category",
            "quantity_available",
            "is_active",
            "sort_order",
        ]


class ServiceOfferingSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=True, allow_blank=False)
    resolved_image_url = serializers.SerializerMethodField()
    resolved_video_url = serializers.SerializerMethodField()
    remove_image = serializers.BooleanField(write_only=True, required=False)
    remove_video = serializers.BooleanField(write_only=True, required=False)

    class Meta:
        model = ServiceOffering
        fields = [
            "id",
            "title",
            "slug",
            "summary",
            "image",
            "resolved_image_url",
            "video",
            "resolved_video_url",
            "remove_image",
            "remove_video",
            "icon_key",
            "overview",
            "who_for",
            "where",
            "included",
            "pricing_summary",
            "next_step",
            "cta_primary",
            "cta_secondary",
            "is_active",
            "sort_order",
        ]

    def get_resolved_image_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.image and hasattr(obj.image, "url"):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return ""

    def get_resolved_video_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.video and hasattr(obj.video, "url"):
            return request.build_absolute_uri(obj.video.url) if request else obj.video.url
        return ""

    def validate_slug(self, value):
        matching_services = ServiceOffering.objects.filter(slug=value)
        if self.instance:
            matching_services = matching_services.exclude(pk=self.instance.pk)
        if matching_services.exists():
            raise serializers.ValidationError("A service with this slug already exists.")
        return value

    def validate_overview(self, value):
        return validate_word_limit(value, 100)

    def validate_where(self, value):
        return validate_word_limit(value, 12)

    def create(self, validated_data):
        validated_data.pop("remove_image", None)
        validated_data.pop("remove_video", None)
        return save_with_cloudinary_errors(
            lambda: super(ServiceOfferingSerializer, self).create(validated_data)
        )

    def update(self, instance, validated_data):
        if validated_data.pop("remove_image", False):
            validated_data["image"] = None
        if validated_data.pop("remove_video", False):
            validated_data["video"] = None
        return save_with_cloudinary_errors(
            lambda: super(ServiceOfferingSerializer, self).update(
                instance, validated_data
            )
        )


class MenuItemSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(
        source="get_category_display", read_only=True
    )
    resolved_image_url = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = [
            "id",
            "name",
            "category",
            "category_label",
            "service_slug",
            "description",
            "serving_info",
            "dietary_notes",
            "image",
            "resolved_image_url",
            "price_kes",
            "is_available",
            "sort_order",
        ]

    def get_resolved_image_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.image and hasattr(obj.image, "url"):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return ""

    def create(self, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(MenuItemSerializer, self).create(validated_data)
        )

    def update(self, instance, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(MenuItemSerializer, self).update(instance, validated_data)
        )


class CateringPackageSerializer(serializers.ModelSerializer):
    resolved_image_url = serializers.SerializerMethodField()

    class Meta:
        model = CateringPackage
        fields = [
            "id",
            "name",
            "subtitle",
            "service_slug",
            "image",
            "resolved_image_url",
            "price_kes",
            "per_guest",
            "min_guests",
            "features",
            "is_featured",
            "is_active",
            "sort_order",
        ]

    def get_resolved_image_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.image and hasattr(obj.image, "url"):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return ""

    def create(self, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(CateringPackageSerializer, self).create(validated_data)
        )

    def update(self, instance, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(CateringPackageSerializer, self).update(
                instance, validated_data
            )
        )


class GalleryItemSerializer(serializers.ModelSerializer):
    resolved_image_url = serializers.SerializerMethodField()
    resolved_video_url = serializers.SerializerMethodField()
    remove_image = serializers.BooleanField(write_only=True, required=False)
    remove_video = serializers.BooleanField(write_only=True, required=False)

    class Meta:
        model = GalleryItem
        fields = [
            "id",
            "title",
            "caption",
            "service_slug",
            "category",
            "location",
            "event_date",
            "is_featured",
            "image",
            "video",
            "resolved_image_url",
            "resolved_video_url",
            "remove_image",
            "remove_video",
            "is_active",
            "sort_order",
            "created_at",
        ]
        read_only_fields = ["created_at"]

    def _build_media_url(self, file_field):
        request = self.context.get("request")
        if file_field and hasattr(file_field, "url"):
            return request.build_absolute_uri(file_field.url) if request else file_field.url
        return ""

    def get_resolved_image_url(self, obj) -> str:
        return self._build_media_url(obj.image)

    def get_resolved_video_url(self, obj) -> str:
        return self._build_media_url(obj.video)

    def validate_caption(self, value):
        return validate_word_limit(value, 40)

    def validate(self, attrs):
        remove_image = attrs.get("remove_image", False)
        remove_video = attrs.get("remove_video", False)
        image = attrs.get("image", self.instance.image if self.instance else None)
        video = attrs.get("video", self.instance.video if self.instance else None)
        if remove_image:
            image = None
        if remove_video:
            video = None
        if image and video:
            raise serializers.ValidationError(
                {"image": "Choose either a photo or a video for each gallery entry."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop("remove_image", None)
        validated_data.pop("remove_video", None)
        return save_with_cloudinary_errors(
            lambda: super(GalleryItemSerializer, self).create(validated_data)
        )

    def update(self, instance, validated_data):
        if validated_data.pop("remove_image", False):
            validated_data["image"] = None
        if validated_data.pop("remove_video", False):
            validated_data["video"] = None
        return save_with_cloudinary_errors(
            lambda: super(GalleryItemSerializer, self).update(
                instance, validated_data
            )
        )


class BlogPostSerializer(serializers.ModelSerializer):
    resolved_image_url = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = [
            "id",
            "title",
            "slug",
            "summary",
            "content",
            "image",
            "resolved_image_url",
            "is_active",
            "sort_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["slug", "created_at", "updated_at"]

    def get_resolved_image_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.image and hasattr(obj.image, "url"):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return ""

    def create(self, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(BlogPostSerializer, self).create(validated_data)
        )

    def update(self, instance, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(BlogPostSerializer, self).update(instance, validated_data)
        )


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ["id", "name", "phone", "created_at"]
        read_only_fields = ["created_at"]

    def validate_phone(self, value):
        return normalize_kenyan_phone(value)


class InstallmentSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="event.customer.name", read_only=True)
    customer_phone = serializers.CharField(
        source="event.customer.phone", read_only=True
    )
    event_name = serializers.CharField(source="event.event_name", read_only=True)

    class Meta:
        model = Installment
        fields = [
            "id",
            "event",
            "event_name",
            "customer_name",
            "customer_phone",
            "label",
            "amount",
            "due_date",
            "status",
            "checkout_request_id",
            "mpesa_receipt",
            "paid_at",
        ]
        read_only_fields = [
            "status",
            "checkout_request_id",
            "mpesa_receipt",
            "paid_at",
        ]


class EventAllocationItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventAllocationItem
        fields = [
            "id",
            "event",
            "product_name",
            "quantity",
            "unit_price",
            "total_amount",
            "created_at",
        ]
        read_only_fields = ["id", "event", "total_amount", "created_at"]

    def validate_quantity(self, value):
        if value is None or value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_unit_price(self, value):
        if value is None or value < 0:
            raise serializers.ValidationError("Unit price cannot be negative.")
        return value


class EventAllocationDocumentSerializer(serializers.ModelSerializer):
    document_url = serializers.SerializerMethodField()

    class Meta:
        model = EventAllocationDocument
        fields = [
            "id",
            "event",
            "document",
            "document_url",
            "original_name",
            "file_size",
            "uploaded_at",
        ]
        read_only_fields = [
            "id",
            "event",
            "document_url",
            "original_name",
            "file_size",
            "uploaded_at",
        ]

    def get_document_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.document and hasattr(obj.document, "url"):
            return (
                request.build_absolute_uri(obj.document.url)
                if request
                else obj.document.url
            )
        return ""

    def create(self, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(EventAllocationDocumentSerializer, self).create(
                validated_data
            )
        )

    def update(self, instance, validated_data):
        return save_with_cloudinary_errors(
            lambda: super(EventAllocationDocumentSerializer, self).update(
                instance, validated_data
            )
        )


class EventSerializer(serializers.ModelSerializer):
    customer = CustomerSerializer(read_only=True)
    client_name = serializers.CharField(write_only=True, required=False)
    client_phone = serializers.CharField(write_only=True, required=False)
    customer_name = serializers.CharField(write_only=True, required=False)
    customer_phone = serializers.CharField(write_only=True, required=False)
    deposit_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        write_only=True,
        required=False,
    )
    agreement_signed = serializers.BooleanField(write_only=True, required=False)
    installment_count = serializers.IntegerField(
        write_only=True, required=False, min_value=1, max_value=12, default=2
    )
    assets = serializers.ListField(
        child=serializers.CharField(max_length=150),
        write_only=True,
        required=False,
    )
    asset_allocations = serializers.ListField(
        child=serializers.DictField(),
        required=False,
    )
    products = serializers.ListField(
        child=serializers.DictField(),
        write_only=True,
        required=False,
    )
    selected_assets = serializers.SerializerMethodField()
    agreed_deposit = serializers.SerializerMethodField()
    installments = InstallmentSerializer(many=True, read_only=True)
    allocation_items = EventAllocationItemSerializer(many=True, read_only=True)
    allocation_documents = EventAllocationDocumentSerializer(many=True, read_only=True)
    amount_paid = serializers.SerializerMethodField()
    paid_total = serializers.SerializerMethodField()
    balance_due = serializers.SerializerMethodField()
    initial_payment_received = serializers.SerializerMethodField()
    fulfillment_unlocked = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id",
            "event_name",
            "event_type",
            "service_slug",
            "event_date",
            "guest_count",
            "total_quote",
            "agreement_confirmed",
            "agreement_signed",
            "agreement_type",
            "food_menu",
            "asset_kit",
            "assets",
            "asset_allocations",
            "products",
            "selected_assets",
            "staff_count",
            "internal_budget",
            "notes",
            "status",
            "customer",
            "client_name",
            "client_phone",
            "customer_name",
            "customer_phone",
            "deposit_amount",
            "installment_count",
            "agreed_deposit",
            "installments",
            "allocation_items",
            "allocation_documents",
            "amount_paid",
            "paid_total",
            "balance_due",
            "initial_payment_received",
            "fulfillment_unlocked",
            "created_at",
        ]
        read_only_fields = ["created_at"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["client_name"] = instance.customer.name
        data["client_phone"] = instance.customer.phone
        if "asset_allocations" not in data or not isinstance(
            data["asset_allocations"], list
        ):
            data["asset_allocations"] = [
                {"name": name, "quantity": 1} for name in data.get("selected_assets", [])
            ]
        return data

    def get_selected_assets(self, obj) -> list[str]:
        if not obj.asset_kit:
            return []
        return [part.strip() for part in obj.asset_kit.split(",") if part.strip()]

    def _paid_sum(self, obj) -> Decimal:
        return sum(
            (
                inst.amount
                for inst in obj.installments.all()
                if inst.status == Installment.Status.PAID
            ),
            Decimal("0.00"),
        )

    def _active_unpaid_sum(self, obj) -> Decimal:
        unpaid_statuses = {Installment.Status.PENDING, Installment.Status.OVERDUE}
        return sum(
            (
                inst.amount
                for inst in obj.installments.all()
                if inst.status in unpaid_statuses
            ),
            Decimal("0.00"),
        )

    def get_agreed_deposit(self, obj) -> str:
        if hasattr(obj, "payment_plan") and obj.payment_plan.deposit_amount is not None:
            return f"{obj.payment_plan.deposit_amount:.2f}"
        deposit_inst = next(
            (i for i in obj.installments.all() if i.label.lower() == "deposit"),
            None,
        )
        return f"{deposit_inst.amount:.2f}" if deposit_inst else "0.00"

    def get_amount_paid(self, obj) -> str:
        return f"{self._paid_sum(obj):.2f}"

    def get_paid_total(self, obj) -> str:
        return f"{self._paid_sum(obj):.2f}"

    def get_balance_due(self, obj) -> str:
        return f"{self._active_unpaid_sum(obj):.2f}"

    def get_initial_payment_received(self, obj) -> bool:
        return self._paid_sum(obj) > Decimal("0.00")

    def get_fulfillment_unlocked(self, obj) -> bool:
        return bool(obj.agreement_confirmed) and self._paid_sum(obj) > Decimal("0.00")

    def validate_total_quote(self, value):
        if value <= Decimal("0.00"):
            raise serializers.ValidationError("Total quote must be greater than zero.")
        return value

    def validate_deposit_amount(self, value):
        if value < Decimal("0.00"):
            raise serializers.ValidationError("Deposit cannot be negative.")
        return value

    def _normalize_asset_allocations(self, raw_allocations, fallback_names):
        normalized = []
        seen = set()

        for item in raw_allocations or []:
            if not isinstance(item, dict):
                continue
            name = str(item.get("name") or item.get("asset_name") or "").strip()
            if not name:
                continue
            key = name.lower()
            if key in seen:
                continue
            seen.add(key)

            raw_qty = item.get("quantity", 1)
            try:
                qty = int(raw_qty)
            except (TypeError, ValueError) as exc:
                raise serializers.ValidationError(
                    {"asset_allocations": f"Invalid quantity for {name}."}
                ) from exc

            if qty < 1:
                raise serializers.ValidationError(
                    {
                        "asset_allocations": (
                            f"Allocated quantity for {name} must be at least 1."
                        )
                    }
                )

            asset_obj = None
            asset_id = item.get("asset_id")
            if asset_id is not None:
                asset_obj = CompanyAsset.objects.filter(pk=asset_id).first()
            if asset_obj is None:
                asset_obj = CompanyAsset.objects.filter(name__iexact=name).first()

            if asset_obj is not None and asset_obj.quantity_available is not None:
                if qty > asset_obj.quantity_available:
                    raise serializers.ValidationError(
                        {
                            "asset_allocations": (
                                f"Allocated quantity for {name} ({qty}) exceeds "
                                f"available stock ({asset_obj.quantity_available})."
                            )
                        }
                    )

            normalized.append(
                {
                    "asset_id": asset_obj.id if asset_obj else asset_id,
                    "name": asset_obj.name if asset_obj else name,
                    "quantity": qty,
                }
            )

        if not normalized and fallback_names:
            for raw_name in fallback_names:
                name = (raw_name or "").strip()
                key = name.lower()
                if name and key not in seen:
                    seen.add(key)
                    normalized.append({"asset_id": None, "name": name, "quantity": 1})

        return normalized

    def validate(self, attrs):
        if "agreement_signed" in attrs and "agreement_confirmed" not in attrs:
            attrs["agreement_confirmed"] = attrs.pop("agreement_signed")
        else:
            attrs.pop("agreement_signed", None)

        raw_assets = attrs.pop("assets", None)
        raw_allocations = attrs.pop("asset_allocations", None)

        if raw_allocations is not None or raw_assets is not None:
            fallback = (
                raw_assets
                if raw_assets is not None
                else [
                    p.strip()
                    for p in (attrs.get("asset_kit") or "").split(",")
                    if p.strip()
                ]
            )
            normalized_allocs = self._normalize_asset_allocations(
                raw_allocations, fallback
            )
            attrs["_normalized_asset_allocations"] = normalized_allocs
            attrs["asset_kit"] = ", ".join(entry["name"] for entry in normalized_allocs)

        raw_slug = (attrs.get("service_slug") or "").strip().lower()
        raw_type = (attrs.get("event_type") or "").strip().lower()
        if raw_slug and not raw_type:
            attrs["event_type"] = map_service_slug_to_event_type(raw_slug)
        elif raw_type and raw_type not in dict(Event.EventType.choices):
            if not raw_slug:
                attrs["service_slug"] = raw_type
            attrs["event_type"] = map_service_slug_to_event_type(raw_type)

        if self.instance is None:
            name = (
                attrs.get("client_name") or attrs.get("customer_name") or ""
            ).strip()
            phone = (
                attrs.get("client_phone") or attrs.get("customer_phone") or ""
            ).strip()
            if not name or not phone:
                raise serializers.ValidationError(
                    "Both client name and phone number are required."
                )

            try:
                attrs["_normalized_phone"] = normalize_kenyan_phone(phone)
                attrs["_customer_name"] = name
            except ValueError as exc:
                raise serializers.ValidationError({"client_phone": str(exc)}) from exc

            if not attrs.get("agreement_confirmed"):
                raise serializers.ValidationError(
                    {
                        "agreement_confirmed": (
                            "A confirmed client agreement is required before creating an event."
                        )
                    }
                )

            if "deposit_amount" not in attrs or attrs["deposit_amount"] is None:
                raise serializers.ValidationError(
                    {"deposit_amount": "Deposit amount is required."}
                )

            total_quote = attrs.get("total_quote")
            deposit_amount = attrs.get("deposit_amount")
            if total_quote is not None and deposit_amount is not None:
                if deposit_amount > total_quote:
                    raise serializers.ValidationError(
                        {"deposit_amount": "Deposit cannot exceed total quote."}
                    )
        else:
            fulfillment_fields = {
                "food_menu",
                "asset_kit",
                "_normalized_asset_allocations",
                "staff_count",
                "internal_budget",
            }
            if fulfillment_fields.intersection(attrs.keys()):
                agreement_ok = attrs.get(
                    "agreement_confirmed", self.instance.agreement_confirmed
                )
                paid_ok = self._paid_sum(self.instance) > Decimal("0.00")
                if not agreement_ok or not paid_ok:
                    raise serializers.ValidationError(
                        "Fulfillment allocation requires a confirmed agreement and an initial payment."
                    )

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        name = validated_data.pop("_customer_name", "").strip()
        normalized_phone = validated_data.pop("_normalized_phone")
        validated_data.pop("client_name", None)
        validated_data.pop("client_phone", None)
        validated_data.pop("customer_name", None)
        validated_data.pop("customer_phone", None)
        validated_data.pop("products", None)
        validated_data.pop("_normalized_asset_allocations", None)

        deposit_amount = validated_data.pop("deposit_amount").quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        installment_count = validated_data.pop("installment_count", 2)

        customer, created = Customer.objects.get_or_create(
            phone=normalized_phone,
            defaults={"name": name},
        )
        if not created and name and customer.name != name:
            customer.name = name
            customer.save(update_fields=["name"])

        if not validated_data.get("status"):
            validated_data["status"] = "scheduled"

        event = Event.objects.create(customer=customer, **validated_data)

        effective_percent = (
            (deposit_amount / event.total_quote) * Decimal("100.00")
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        PaymentPlan.objects.create(
            event=event,
            deposit_amount=deposit_amount,
            deposit_percent=effective_percent,
        )

        today = timezone.localdate()
        if deposit_amount > Decimal("0.00"):
            Installment.objects.create(
                event=event,
                label="Deposit",
                amount=deposit_amount,
                due_date=today,
                status=Installment.Status.PENDING,
            )

        remaining = (event.total_quote - deposit_amount).quantize(Decimal("0.01"))
        if remaining > Decimal("0.00"):
            splits = max(
                1, installment_count - (1 if deposit_amount > Decimal("0.00") else 0)
            )
            base_part = (remaining / Decimal(splits)).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
            allocated = Decimal("0.00")
            end_date = max(today, event.event_date - timedelta(days=3))
            span_days = max(0, (end_date - today).days)

            for idx in range(splits):
                amt = (
                    (remaining - allocated).quantize(Decimal("0.01"))
                    if idx == splits - 1
                    else min(base_part, remaining - allocated)
                )
                allocated += amt
                if amt <= Decimal("0.00"):
                    continue
                due = (
                    end_date
                    if splits == 1
                    else today
                    + timedelta(days=round(span_days * (idx + 1) / splits))
                )
                Installment.objects.create(
                    event=event,
                    label=f"Balance {idx + 1}" if splits > 1 else "Balance",
                    amount=amt,
                    due_date=due,
                    status=Installment.Status.PENDING,
                )

        return event

    @transaction.atomic
    def update(self, instance, validated_data):
        products = validated_data.pop("products", None)
        normalized_allocs = validated_data.pop("_normalized_asset_allocations", None)

        if normalized_allocs is not None:
            if len(normalized_allocs) > 0 and "status" not in validated_data:
                validated_data["status"] = "allocated"
            elif len(normalized_allocs) == 0 and "status" not in validated_data:
                validated_data["status"] = "scheduled"

        event = super().update(instance, validated_data)

        if products is not None:
            event.allocation_items.all().delete()
            for row in products:
                if not isinstance(row, dict):
                    continue
                prod_name = str(row.get("product_name") or "").strip()
                if not prod_name:
                    continue
                qty = max(1, int(row.get("quantity") or 1))
                unit_price = Decimal(str(row.get("unit_price") or "0.00")).quantize(
                    Decimal("0.01"), rounding=ROUND_HALF_UP
                )
                EventAllocationItem.objects.create(
                    event=event,
                    product_name=prod_name,
                    quantity=qty,
                    unit_price=unit_price,
                )

        return event


class InquirySerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(
        write_only=True, required=False, max_length=200
    )
    package_interest = serializers.CharField(
        write_only=True, required=False, max_length=150
    )
    package_name = serializers.CharField(
        write_only=True, required=False, max_length=150
    )
    guest_count = serializers.IntegerField(
        write_only=True, required=False, min_value=0
    )
    converted_event_name = serializers.CharField(
        source="converted_event.event_name", read_only=True
    )

    class Meta:
        model = Inquiry
        fields = [
            "id",
            "name",
            "full_name",
            "phone",
            "email",
            "event_date",
            "estimated_guests",
            "package_topic",
            "package_interest",
            "package_name",
            "guest_count",
            "custom_menu_requested",
            "message",
            "status",
            "converted_event",
            "converted_event_name",
            "created_at",
        ]
        extra_kwargs = {
            "name": {"required": False},
            "event_date": {"required": False},
        }
        read_only_fields = [
            "status",
            "converted_event",
            "converted_event_name",
            "created_at",
        ]

    def validate_phone(self, value):
        try:
            return normalize_kenyan_phone(value)
        except ValueError as error:
            raise serializers.ValidationError(str(error)) from error

    def validate(self, attrs):
        guest_count = attrs.pop("guest_count", None)
        if guest_count is not None and "estimated_guests" not in attrs:
            attrs["estimated_guests"] = guest_count

        if not attrs.get("event_date"):
            attrs["event_date"] = timezone.localdate()

        if "full_name" in attrs and not attrs.get("name"):
            attrs["name"] = attrs.pop("full_name").strip()
        else:
            attrs.pop("full_name", None)

        if "package_interest" in attrs and not attrs.get("package_topic"):
            attrs["package_topic"] = attrs.pop("package_interest").strip()
        else:
            attrs.pop("package_interest", None)

        if "package_name" in attrs and not attrs.get("package_topic"):
            attrs["package_topic"] = attrs.pop("package_name").strip()
        else:
            attrs.pop("package_name", None)

        if self.instance is None and not (attrs.get("name") or "").strip():
            raise serializers.ValidationError({"name": "Client name is required."})
        return attrs


# ============================================================
# LIGHTWEIGHT LIST SERIALIZERS (for faster page loads)
# ============================================================

class ServiceOfferingListSerializer(serializers.ModelSerializer):
    resolved_image_url = serializers.SerializerMethodField()
    resolved_video_url = serializers.SerializerMethodField()

    class Meta:
        model = ServiceOffering
        fields = [
            "id",
            "title",
            "slug",
            "summary",
            "resolved_image_url",
            "resolved_video_url",
            "who_for",
            "where",
            "pricing_summary",
            "is_active",
            "sort_order",
        ]

    def get_resolved_image_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.image and hasattr(obj.image, "url"):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return ""

    def get_resolved_video_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.video and hasattr(obj.video, "url"):
            return request.build_absolute_uri(obj.video.url) if request else obj.video.url
        return ""


class CateringPackageListSerializer(serializers.ModelSerializer):
    resolved_image_url = serializers.SerializerMethodField()

    class Meta:
        model = CateringPackage
        fields = [
            "id",
            "name",
            "subtitle",
            "service_slug",
            "resolved_image_url",
            "price_kes",
            "per_guest",
            "min_guests",
            "is_featured",
            "is_active",
            "sort_order",
        ]

    def get_resolved_image_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.image and hasattr(obj.image, "url"):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return ""


class MenuItemListSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(
        source="get_category_display", read_only=True
    )
    resolved_image_url = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = [
            "id",
            "name",
            "category",
            "category_label",
            "service_slug",
            "resolved_image_url",
            "price_kes",
            "serving_info",
            "dietary_notes",
            "is_available",
            "sort_order",
        ]

    def get_resolved_image_url(self, obj) -> str:
        request = self.context.get("request")
        if obj.image and hasattr(obj.image, "url"):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return ""