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


def _build_asset_analytics():
    asset_model = None
    for model in apps.get_models():
        model_name = model._meta.model_name.lower()
        if "asset" in model_name and "allocation" not in model_name:
            asset_model = model
            break

    if asset_model is None:
        return {
            "items": [],
            "summary": {
                "tracked_assets": 0,
                "total_units": 0,
                "allocated_units": 0,
                "needs_restock_count": 0,
            },
        }

    field_names = {f.name for f in asset_model._meta.fields}
    name_field = next(
        (f for f in ("name", "title", "asset_name") if f in field_names), None
    )
    category_field = next(
        (f for f in ("category", "asset_type", "group") if f in field_names), None
    )
    total_qty_field = next(
        (
            f
            for f in (
                "total_quantity",
                "quantity",
                "total_stock",
                "stock_quantity",
                "units_total",
            )
            if f in field_names
        ),
        None,
    )
    allocated_qty_field = next(
        (
            f
            for f in (
                "allocated_quantity",
                "allocated_count",
                "allocated_units",
                "in_use_quantity",
                "assigned_quantity",
            )
            if f in field_names
        ),
        None,
    )

    items = []
    total_units_all = 0
    allocated_units_all = 0
    needs_restock_count = 0

    for obj in asset_model.objects.all():
        asset_name = getattr(obj, name_field) if name_field else f"Asset #{obj.pk}"
        category = getattr(obj, category_field) if category_field else "General"
        total_units = (
            int(getattr(obj, total_qty_field) or 0) if total_qty_field else 0
        )
        allocated_units = (
            int(getattr(obj, allocated_qty_field) or 0)
            if allocated_qty_field
            else 0
        )

        if allocated_units == 0:
            for rel_name in ("allocations", "allocation_items", "event_allocations"):
                rel = getattr(obj, rel_name, None)
                if rel is not None and hasattr(rel, "all"):
                    rows = list(rel.all())
                    if rows:
                        allocated_units = sum(
                            int(
                                getattr(r, "quantity", None)
                                or getattr(r, "allocated_quantity", None)
                                or 1
                            )
                            for r in rows
                        )
                        break

        available_units = max(total_units - allocated_units, 0)
        utilization_percent = (
            round((allocated_units / total_units) * 100, 1)
            if total_units > 0
            else (100.0 if allocated_units > 0 else 0.0)
        )
        needs_restock = (
            utilization_percent >= 80.0
            or (total_units > 0 and available_units <= 2)
            or (total_units == 0 and allocated_units > 0)
        )
        if needs_restock:
            needs_restock_count += 1

        total_units_all += total_units
        allocated_units_all += allocated_units

        items.append(
            {
                "id": obj.pk,
                "name": str(asset_name),
                "category": str(category or "General"),
                "allocated_count": allocated_units,
                "total_units": total_units,
                "available_units": available_units,
                "utilization_percent": utilization_percent,
                "needs_restock": needs_restock,
            }
        )

    items.sort(
        key=lambda x: (x["allocated_count"], x["utilization_percent"]),
        reverse=True,
    )

    return {
        "items": items[:15],
        "summary": {
            "tracked_assets": len(items),
            "total_units": total_units_all,
            "allocated_units": allocated_units_all,
            "needs_restock_count": needs_restock_count,
        },
    }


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

        total_quoted = (
            events_qs.aggregate(total=Sum("total_quote"))["total"]
            or Decimal("0.00")
        )

        inst_qs = Installment.objects.exclude(
            event__status=Event.Status.CANCELLED
        )
        paid_qs = inst_qs.filter(status=Installment.Status.PAID)
        pending_qs = inst_qs.exclude(status=Installment.Status.PAID)

        paid_installments = paid_qs.count()
        pending_installments = pending_qs.count()

        total_collected = (
            paid_qs.aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
        )
        total_pending = (
            pending_qs.aggregate(total=Sum("amount"))["total"]
            or Decimal("0.00")
        )

        overdue_qs = pending_qs.filter(
            Q(status=Installment.Status.OVERDUE) | Q(due_date__lt=today)
        )
        overdue_count = overdue_qs.count()
        overdue_amount = (
            overdue_qs.aggregate(total=Sum("amount"))["total"]
            or Decimal("0.00")
        )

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
                    "quoted_amount": str(
                        row["quoted_amount"] or Decimal("0.00")
                    ),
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

        stk_paid_qs = paid_qs.exclude(mpesa_receipt__isnull=True).exclude(
            mpesa_receipt=""
        )
        manual_paid_qs = paid_qs.filter(
            Q(mpesa_receipt__isnull=True) | Q(mpesa_receipt="")
        )

        stk_amount = (
            stk_paid_qs.aggregate(total=Sum("amount"))["total"]
            or Decimal("0.00")
        )
        manual_amount = (
            manual_paid_qs.aggregate(total=Sum("amount"))["total"]
            or Decimal("0.00")
        )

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

        for model in apps.get_models():
            if model._meta.app_label == "payments" and hasattr(model, "amount"):
                tx_qs = model.objects.all()
                if hasattr(model, "status"):
                    tx_qs = tx_qs.filter(
                        status__in=[
                            "paid",
                            "PAID",
                            "success",
                            "SUCCESS",
                            "completed",
                            "COMPLETED",
                        ]
                    )
                method_field = next(
                    (
                        f
                        for f in ("method", "payment_method", "channel")
                        if hasattr(model, f)
                    ),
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
                "asset_analytics": _build_asset_analytics(),
            }
        )