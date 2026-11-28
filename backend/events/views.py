from decimal import Decimal
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from auditing.services import record_audit
from .models import Customer, Event, Installment
from .permissions import IsAdminOrStaffReadOnly
from .serializers import CustomerSerializer, EventSerializer, InstallmentSerializer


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


class InstallmentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Installment.objects.select_related("event", "event__customer").order_by("due_date")
    serializer_class = InstallmentSerializer
    permission_classes = [IsAdminOrStaffReadOnly]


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

    return Response({
        "as_of_date": today.isoformat(),
        "unpaid_deposits_count": unpaid_deposits.count(),
        "unpaid_deposits_total": sum_amount(unpaid_deposits),
        "upcoming_balances_count": upcoming_balances.count(),
        "upcoming_balances_total": sum_amount(upcoming_balances),
        "overdue_count": overdue_installments.count(),
        "overdue_total": sum_amount(overdue_installments),
    })