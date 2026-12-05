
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
            "resolved_image_url",
            "resolved_video_url",
            "sort_order",
        ]

    def _build_media_url(self, file_field):
        request = self.context.get("request")
        if file_field and hasattr(file_field, "url"):
            return request.build_absolute_uri(file_field.url) if request else file_field.url
        return ""

    def get_resolved_image_url(self, obj) -> str:
        return self._build_media_url(obj.image)

    def get_resolved_video_url(self, obj) -> str:
        return self._build_media_url(obj.video)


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
    client_name = serializers.CharField(write_only=True, required=False)
    client_phone = serializers.CharField(write_only=True, required=False)
    customer_name = serializers.CharField(write_only=True, required=False)
    customer_phone = serializers.CharField(write_only=True, required=False)
    deposit_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        write_only=True,
        required=True,
    )
    agreement_signed = serializers.BooleanField(write_only=True, required=False)
    installment_count = serializers.IntegerField(
        write_only=True, required=False, min_value=1, max_value=12, default=2
    )
    agreed_deposit = serializers.SerializerMethodField()
    installments = InstallmentSerializer(many=True, read_only=True)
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
            "event_date",
            "guest_count",
            "total_quote",
            "agreement_confirmed",
            "agreement_signed",
            "agreement_type",
            "food_menu",
            "asset_kit",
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
        return data

    def _paid_sum(self, obj) -> Decimal:
        return sum(
            (
                inst.amount
                for inst in obj.installments.all()
                if inst.status == Installment.Status.PAID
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
        total = sum(
            (
                inst.amount
                for inst in obj.installments.all()
                if inst.status != Installment.Status.PAID
            ),
            Decimal("0.00"),
        )
        return f"{total:.2f}"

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

    def validate(self, attrs):
        if "agreement_signed" in attrs and "agreement_confirmed" not in attrs:
            attrs["agreement_confirmed"] = attrs.pop("agreement_signed")
        else:
            attrs.pop("agreement_signed", None)

        if self.instance is None:
            name = (attrs.get("client_name") or attrs.get("customer_name") or "").strip()
            phone = (attrs.get("client_phone") or attrs.get("customer_phone") or "").strip()
            if not name or not phone:
                raise serializers.ValidationError(
                    "Both client name and phone number are required."
                )

            if not attrs.get("agreement_confirmed"):
                raise serializers.ValidationError(
                    {
                        "agreement_confirmed": (
                            "A confirmed client agreement is required before creating an event."
                        )
                    }
                )

            total_quote = attrs.get("total_quote")
            deposit_amount = attrs.get("deposit_amount")
            if total_quote is not None and deposit_amount is not None:
                if deposit_amount > total_quote:
                    raise serializers.ValidationError(
                        {"deposit_amount": "Deposit cannot exceed total quote."}
                    )
        else:
            fulfillment_fields = {"food_menu", "asset_kit", "staff_count", "internal_budget"}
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
        name = (
            validated_data.pop("client_name", None)
            or validated_data.pop("customer_name", "")
            or ""
        ).strip()
        phone_raw = (
            validated_data.pop("client_phone", None)
            or validated_data.pop("customer_phone", "")
            or ""
        )
        deposit_amount = validated_data.pop("deposit_amount").quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        installment_count = validated_data.pop("installment_count", 2)

        normalized_phone = normalize_kenyan_phone(phone_raw)
        customer, created = Customer.objects.get_or_create(
            phone=normalized_phone,
            defaults={"name": name},
        )
        if not created and name and customer.name != name:
            customer.name = name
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
            splits = max(1, installment_count - (1 if deposit_amount > Decimal("0.00") else 0))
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
                    else today + timedelta(days=round(span_days * (idx + 1) / splits))
                )
                Installment.objects.create(
                    event=event,
                    label=f"Balance {idx + 1}" if splits > 1 else "Balance",
                    amount=amt,
                    due_date=due,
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