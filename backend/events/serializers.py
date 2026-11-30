from datetime import timedelta
from decimal import Decimal, ROUND_HALF_UP
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from .models import (
    CateringPackage,
    Customer,
    Event,
    EventCategory,
    GalleryItem,
    Inquiry,
    Installment,
    MenuItem,
    PaymentPlan,
    ServiceOffering,
)
from .utils import normalize_kenyan_phone


class EventCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EventCategory
        fields = ["id", "name", "slug", "description", "sort_order"]


class ServiceOfferingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceOffering
        fields = ["id", "title", "summary", "icon_key", "sort_order"]


class MenuItemSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = MenuItem
        fields = [
            "id",
            "name",
            "category",
            "category_label",
            "description",
            "price_kes",
            "is_available",
            "sort_order",
        ]


class CateringPackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CateringPackage
        fields = [
            "id",
            "name",
            "subtitle",
            "price_kes",
            "per_guest",
            "min_guests",
            "features",
            "is_featured",
            "sort_order",
        ]


class GalleryItemSerializer(serializers.ModelSerializer):
    resolved_image_url = serializers.SerializerMethodField()
    resolved_video_url = serializers.SerializerMethodField()

    class Meta:
        model = GalleryItem
        fields = [
            "id",
            "title",
            "caption",
            "image",
            "video",
            "image_url",
            "video_url",
            "resolved_image_url",
            "resolved_video_url",
            "sort_order",
        ]

    def _build_media_url(self, file_field, fallback_url):
        request = self.context.get("request")
        if file_field and hasattr(file_field, "url"):
            return request.build_absolute_uri(file_field.url) if request else file_field.url
        if fallback_url:
            if fallback_url.startswith(("http://", "https://")):
                return fallback_url
            return request.build_absolute_uri(fallback_url) if request else fallback_url
        return ""

    def get_resolved_image_url(self, obj) -> str:
        return self._build_media_url(obj.image, obj.image_url)

    def get_resolved_video_url(self, obj) -> str:
        return self._build_media_url(obj.video, obj.video_url)


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ["id", "name", "phone", "created_at"]
        read_only_fields = ["created_at"]

    def validate_phone(self, value):
        return normalize_kenyan_phone(value)


class InstallmentSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="event.customer.name", read_only=True)
    customer_phone = serializers.CharField(source="event.customer.phone", read_only=True)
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
        read_only_fields = ["status", "checkout_request_id", "mpesa_receipt", "paid_at"]


class EventSerializer(serializers.ModelSerializer):
    customer = CustomerSerializer(read_only=True)
    customer_id = serializers.PrimaryKeyRelatedField(
        queryset=Customer.objects.all(),
        source="customer",
        write_only=True,
        required=False,
        allow_null=True,
    )
    customer_name = serializers.CharField(write_only=True, required=False)
    customer_phone = serializers.CharField(write_only=True, required=False)
    deposit_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        write_only=True,
        required=True,
    )
    agreed_deposit = serializers.SerializerMethodField()
    installments = InstallmentSerializer(many=True, read_only=True)
    paid_total = serializers.SerializerMethodField()
    balance_due = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id",
            "event_name",
            "event_type",
            "event_date",
            "total_quote",
            "notes",
            "status",
            "customer",
            "customer_id",
            "customer_name",
            "customer_phone",
            "deposit_amount",
            "agreed_deposit",
            "installments",
            "paid_total",
            "balance_due",
            "created_at",
        ]
        read_only_fields = ["created_at"]

    def get_agreed_deposit(self, obj) -> str:
        if hasattr(obj, "payment_plan") and obj.payment_plan.deposit_amount is not None:
            return f"{obj.payment_plan.deposit_amount:.2f}"
        deposit_inst = next(
            (i for i in obj.installments.all() if i.label.lower() == "deposit"),
            None,
        )
        return f"{deposit_inst.amount:.2f}" if deposit_inst else "0.00"

    def get_paid_total(self, obj) -> str:
        total = sum(
            (inst.amount for inst in obj.installments.all() if inst.status == Installment.Status.PAID),
            Decimal("0.00"),
        )
        return f"{total:.2f}"

    def get_balance_due(self, obj) -> str:
        total = sum(
            (inst.amount for inst in obj.installments.all() if inst.status != Installment.Status.PAID),
            Decimal("0.00"),
        )
        return f"{total:.2f}"

    def validate_total_quote(self, value):
        if value <= Decimal("0.00"):
            raise serializers.ValidationError("Total quote must be greater than zero.")
        return value

    def validate_deposit_amount(self, value):
        if value <= Decimal("0.00"):
            raise serializers.ValidationError("Agreed deposit must be greater than zero.")
        return value

    def validate(self, attrs):
        if self.instance is None:
            has_id = bool(attrs.get("customer"))
            has_details = bool(attrs.get("customer_name") and attrs.get("customer_phone"))
            if not has_id and not has_details:
                raise serializers.ValidationError(
                    "Provide either customer_id or both customer_name and customer_phone."
                )

            total_quote = attrs.get("total_quote")
            deposit_amount = attrs.get("deposit_amount")
            if total_quote is not None and deposit_amount is not None:
                if deposit_amount > total_quote:
                    raise serializers.ValidationError(
                        {"deposit_amount": "Agreed deposit cannot exceed total quote."}
                    )
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        customer = validated_data.pop("customer", None)
        customer_name = (validated_data.pop("customer_name", "") or "").strip()
        customer_phone_raw = validated_data.pop("customer_phone", "") or ""
        deposit_amount = validated_data.pop("deposit_amount").quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )

        if customer is None:
            normalized_phone = normalize_kenyan_phone(customer_phone_raw)
            customer, created = Customer.objects.get_or_create(
                phone=normalized_phone,
                defaults={"name": customer_name},
            )
            if not created and customer_name and customer.name != customer_name:
                customer.name = customer_name
                customer.save(update_fields=["name"])

        event = Event.objects.create(customer=customer, **validated_data)

        effective_percent = (
            (deposit_amount / event.total_quote) * Decimal("100.00")
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        PaymentPlan.objects.create(
            event=event,
            deposit_amount=deposit_amount,
            deposit_percent=effective_percent,
        )

        balance_amount = (event.total_quote - deposit_amount).quantize(Decimal("0.01"))

        today = timezone.localdate()
        balance_due_date = max(today, event.event_date - timedelta(days=3))

        Installment.objects.create(
            event=event,
            label="Deposit",
            amount=deposit_amount,
            due_date=today,
            status=Installment.Status.PENDING,
        )
        if balance_amount > Decimal("0.00"):
            Installment.objects.create(
                event=event,
                label="Balance",
                amount=balance_amount,
                due_date=balance_due_date,
                status=Installment.Status.PENDING,
            )

        return event


class InquirySerializer(serializers.ModelSerializer):
    converted_event_name = serializers.CharField(
        source="converted_event.event_name", read_only=True
    )

    class Meta:
        model = Inquiry
        fields = [
            "id",
            "name",
            "phone",
            "event_date",
            "package_topic",
            "message",
            "status",
            "converted_event",
            "converted_event_name",
            "created_at",
        ]
        read_only_fields = ["status", "converted_event", "converted_event_name", "created_at"]

    def validate_phone(self, value):
        return normalize_kenyan_phone(value)