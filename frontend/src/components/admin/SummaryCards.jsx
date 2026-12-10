    import { usePublicLanguage } from "../../context/PublicLanguageContext";

function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function formatKes(amount, currencyLabel = "KES") {
  const safe = toNumber(amount, 0);
  return `${currencyLabel} ${safe.toLocaleString("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export default function SummaryCards({
  summary = null,
  analytics = null,
  events = [],
  inquiries = [],
}) {
  const { t, copy } = usePublicLanguage();
  const tp = t;

  const currencyLabel = tp(
    "common.currency",
    copy?.regionBadge?.split(" ")[0] || "KES"
  );

  const eventList = Array.isArray(events) ? events : [];
  const inquiryList = Array.isArray(inquiries) ? inquiries : [];

  const totalEvents =
    summary?.total_events ??
    summary?.events_count ??
    analytics?.total_events ??
    eventList.length;

  const upcomingEvents =
    summary?.upcoming_events ??
    summary?.upcoming_count ??
    analytics?.upcoming_events ??
    eventList.filter((ev) => {
      const status = String(ev?.status || "").toLowerCase();
      return (
        status !== "completed" &&
        status !== "cancelled" &&
        status !== "canceled"
      );
    }).length;

  const openInquiries =
    summary?.open_inquiries ??
    summary?.pending_inquiries ??
    summary?.inquiries_count ??
    analytics?.open_inquiries ??
    inquiryList.filter((inq) => {
      const status = String(inq?.status || "").toLowerCase();
      return (
        status !== "converted" && status !== "closed" && status !== "archived"
      );
    }).length;

  const totalQuotedKes =
    summary?.total_quoted_kes ??
    summary?.total_contract_value ??
    summary?.total_quoted ??
    analytics?.total_quoted_kes ??
    eventList.reduce(
      (acc, ev) =>
        acc + toNumber(ev?.total_amount ?? ev?.quoted_amount ?? ev?.budget_kes, 0),
      0
    );

  const depositsCollectedKes =
    summary?.deposits_collected_kes ??
    summary?.total_paid_kes ??
    summary?.amount_paid ??
    summary?.total_collected ??
    analytics?.deposits_collected_kes ??
    eventList.reduce(
      (acc, ev) =>
        acc + toNumber(ev?.amount_paid ?? ev?.deposit_paid ?? ev?.paid_amount, 0),
      0
    );

  const balanceDueKes =
    summary?.balance_due_kes ??
    summary?.outstanding_balance ??
    summary?.pending_balance ??
    analytics?.balance_due_kes ??
    Math.max(
      0,
      toNumber(totalQuotedKes, 0) - toNumber(depositsCollectedKes, 0)
    );

  const cards = [
    {
      id: "total-events",
      label: tp("portal.summaryTotalEvents", "Total Events"),
      value: toNumber(totalEvents, 0).toLocaleString("en-KE"),
      hint: tp(
        "portal.summaryTotalEventsHint",
        "All booked and planned catering events"
      ),
    },
    {
      id: "upcoming-events",
      label: tp("portal.summaryUpcomingEvents", "Upcoming Events"),
      value: toNumber(upcomingEvents, 0).toLocaleString("en-KE"),
      hint: tp(
        "portal.summaryUpcomingEventsHint",
        "Active schedule across Kenya"
      ),
    },
    {
      id: "open-inquiries",
      label: tp("portal.summaryOpenInquiries", "Open Inquiries"),
      value: toNumber(openInquiries, 0).toLocaleString("en-KE"),
      hint: tp(
        "portal.summaryOpenInquiriesHint",
        "Event quotes and menu consultations"
      ),
    },
    {
      id: "quoted-value",
      label: tp("portal.summaryQuotedValue", "Quoted Event Value"),
      value: formatKes(totalQuotedKes, currencyLabel),
      hint: tp("portal.summaryQuotedValueHint", "Agreed catering totals in KES"),
    },
    {
      id: "deposits-collected",
      label: tp("portal.summaryDepositsCollected", "Deposits & Payments"),
      value: formatKes(depositsCollectedKes, currencyLabel),
      hint: tp(
        "portal.summaryDepositsCollectedHint",
        "Recorded deposits and M-Pesa payments"
      ),
    },
    {
      id: "balance-due",
      label: tp("portal.summaryBalanceDue", "Remaining Balance"),
      value: formatKes(balanceDueKes, currencyLabel),
      hint: tp(
        "portal.summaryBalanceDueHint",
        "Scheduled balances ahead of event day"
      ),
    },
  ];

  return (
    <section
      aria-label={tp("portal.summaryCardsAriaLabel", "Portal summary metrics")}
      className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 min-w-0"
    >
      {cards.map((card) => (
        <article
          key={card.id}
          className="gk-card rounded-xl border p-2.5 sm:p-4 flex flex-col justify-between gap-1.5 sm:gap-2 min-w-0"
        >
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide opacity-80 break-words leading-tight">
            {card.label}
          </p>
          <p className="text-lg sm:text-2xl font-bold tracking-tight break-words tabular-nums">
            {card.value}
          </p>
          <p className="text-[10px] sm:text-xs opacity-75 break-words leading-snug">
            {card.hint}
          </p>
        </article>
      ))}
    </section>
  );
}