from decimal import Decimal
from django.apps import apps
from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from api_users import IsAdminOrSuperuser
from events.models import Event, Installment


class AdminAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrSuperuser]

    def get(self, request):
        today = timezone.localdate()

        events_qs = Event.objects.exclude(status=Event.Status.CANCELLED)
        total_events = events_qs.count()
        upcoming_events = events_qs.filter(
            status=Event.Status.ACTIVE, event_date__gte=today
        ).count()
        completed_events = events_qs.filter(
            Q(status=Event.Status.COMPLETED) | Q(event_date__lt=today)
        ).count()

        total_quoted = events_qs.aggregate(total=Sum("total_quote"))["total"] or Decimal("0.00")

        inst_qs = Installment.objects.exclude(event__status=Event.Status.CANCELLED)
        paid_qs = inst_qs.filter(status=Installment.Status.PAID)
        pending_qs = inst_qs.exclude(status=Installment.Status.PAID)

        paid_installments = paid_qs.count()
        pending_installments = pending_qs.count()

        total_collected = paid_qs.aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
        total_pending = pending_qs.aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        overdue_qs = pending_qs.filter(
            Q(status=Installment.Status.OVERDUE) | Q(due_date__lt=today)
        )
        overdue_count = overdue_qs.count()
        overdue_amount = overdue_qs.aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        monthly_map = {}

        monthly_events = (
            events_qs.annotate(month=TruncMonth("event_date"))
            .values("month")
            .annotate(
                events_count=Count("id"),
                quoted_amount=Sum("total_quote"),
            )
            .order_by("month")
        )
        for row in monthly_events:
            if row["month"]:
                key = row["month"].strftime("%Y-%m")
                monthly_map[key] = {
                    "month": key,
                    "events_count": row["events_count"],
                    "quoted_amount": str(row["quoted_amount"] or Decimal("0.00")),
                    "collected_amount": "0.00",
                }

        monthly_paid = (
            paid_qs.exclude(paid_at__isnull=True)
            .annotate(month=TruncMonth("paid_at"))
            .values("month")
            .annotate(collected=Sum("amount"))
            .order_by("month")
        )
        for row in monthly_paid:
            if row["month"]:
                key = row["month"].strftime("%Y-%m")
                if key not in monthly_map:
                    monthly_map[key] = {
                        "month": key,
                        "events_count": 0,
                        "quoted_amount": "0.00",
                        "collected_amount": "0.00",
                    }
                monthly_map[key]["collected_amount"] = str(
                    row["collected"] or Decimal("0.00")
                )

        # Payment channel breakdown (M-Pesa STK vs Manual/Cash)
        stk_paid_qs = paid_qs.exclude(mpesa_receipt__isnull=True).exclude(mpesa_receipt="")
        manual_paid_qs = paid_qs.filter(Q(mpesa_receipt__isnull=True) | Q(mpesa_receipt=""))

        stk_amount = stk_paid_qs.aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
        manual_amount = manual_paid_qs.aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

        method_breakdown = []
        if stk_paid_qs.exists():
            method_breakdown.append(
                {
                    "method": "M-Pesa STK Push",
                    "count": stk_paid_qs.count(),
                    "amount": str(stk_amount),
                }
            )
        if manual_paid_qs.exists():
            method_breakdown.append(
                {
                    "method": "Manual / Direct Recording",
                    "count": manual_paid_qs.count(),
                    "amount": str(manual_amount),
                }
            )

        # Check if payments app has a dedicated transaction model for richer labels
        for model in apps.get_models():
            if model._meta.app_label == "payments" and hasattr(model, "amount"):
                tx_qs = model.objects.all()
                if hasattr(model, "status"):
                    tx_qs = tx_qs.filter(status__in=["paid", "PAID", "success", "SUCCESS", "completed", "COMPLETED"])
                method_field = next(
                    (f for f in ("method", "payment_method", "channel") if hasattr(model, f)),
                    None,
                )
                if method_field and tx_qs.exists():
                    method_breakdown = [
                        {
                            "method": item[method_field] or "Recorded Payment",
                            "count": item["count"],
                            "amount": str(item["amount"] or Decimal("0.00")),
                        }
                        for item in tx_qs.values(method_field)
                        .annotate(count=Count("id"), amount=Sum("amount"))
                        .order_by("-amount")
                    ]
                break

        category_breakdown = [
            {
                "category": row["service_slug"] or "uncategorized",
                "count": row["count"],
                "quoted": str(row["quoted"] or Decimal("0.00")),
            }
            for row in events_qs.values("service_slug")
            .annotate(
                count=Count("id"),
                quoted=Sum("total_quote"),
            )
            .order_by("-count")
        ]

        collection_rate = (
            round(float((total_collected / total_quoted) * Decimal("100")), 1)
            if total_quoted > 0
            else 0.0
        )
        average_event_value = (
            round(float(total_quoted / total_events), 2)
            if total_events > 0
            else 0.0
        )

        monthly_series = [monthly_map[k] for k in sorted(monthly_map.keys())]

        return Response(
            {
                "currency": "KES",
                "timezone": "Africa/Nairobi",
                "kpis": {
                    "total_events": total_events,
                    "upcoming_events": upcoming_events,
                    "completed_events": completed_events,
                    "total_quoted": str(total_quoted),
                    "total_collected": str(total_collected),
                    "total_pending": str(total_pending),
                    "overdue_amount": str(overdue_amount),
                    "overdue_count": overdue_count,
                    "paid_installments": paid_installments,
                    "pending_installments": pending_installments,
                    "collection_rate_percent": collection_rate,
                    "average_event_value": f"{average_event_value:.2f}",
                },
                "monthly_series": monthly_series,
                "by_category": category_breakdown,
                "method_breakdown": method_breakdown,
            }
        )