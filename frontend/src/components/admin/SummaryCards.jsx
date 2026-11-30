function formatKes(value) {
  const num = Number(value || 0);
  return `KES ${num.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function SummaryCards({ summary }) {
  const data = summary || {};
  const cards = [
    {
      label: "Total Events",
      value: data.total_events ?? 0,
      badge: "Bookings",
      highlight: false,
    },
    {
      label: "Total Quoted",
      value: formatKes(data.total_quoted_amount ?? data.total_quoted ?? 0),
      badge: "KES",
      highlight: false,
    },
    {
      label: "Total Collected",
      value: formatKes(data.total_collected_amount ?? data.total_collected ?? 0),
      badge: "Paid",
      highlight: true,
    },
    {
      label: "Pending Balance",
      value: formatKes(data.total_pending_amount ?? data.pending_balance ?? 0),
      badge: "Due",
      highlight: false,
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <article
          key={card.label}
          className={card.highlight ? "gk-card p-5 space-y-2 border-2" : "gk-surface-card p-5 space-y-2"}
          style={card.highlight ? { borderColor: "var(--gk-red)" } : undefined}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase">{card.label}</span>
            <span className={card.highlight ? "gk-badge-red" : "gk-badge-black"}>
              {card.badge}
            </span>
          </div>
          <p
            className="text-2xl font-bold pt-1"
            style={{ color: card.highlight ? "var(--gk-red)" : "var(--gk-black)" }}
          >
            {card.value}
          </p>
        </article>
      ))}
    </section>
  );
}