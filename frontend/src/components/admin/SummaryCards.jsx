import { formatKes } from "../../utils/formatters";

export default function SummaryCards({ summary }) {
  const data = summary || {};
  const totalEvents = Number(data.total_events || 0);
  const totalQuoted = Number(data.total_quoted || 0);
  const totalCollected = Number(data.total_collected || 0);
  const pendingBalance = Math.max(
    0,
    Number(data.pending_balance ?? totalQuoted - totalCollected)
  );
  const collectionRate =
    totalQuoted > 0 ? Math.min(100, Math.round((totalCollected / totalQuoted) * 100)) : 0;

  const cards = [
    {
      label: "Events",
      value: totalEvents.toLocaleString("en-KE"),
      sub: "Scheduled bookings",
      accent: false,
    },
    {
      label: "Quoted",
      value: formatKes(totalQuoted),
      sub: "Total contract value",
      accent: false,
    },
    {
      label: "Collected",
      value: formatKes(totalCollected),
      sub: `${collectionRate}% realized`,
      accent: false,
    },
    {
      label: "Pending Balance",
      value: formatKes(pendingBalance),
      sub: "Outstanding receivables",
      accent: pendingBalance > 0,
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <article
          key={card.label}
          className="gk-card p-5 flex flex-col justify-between gap-3 border"
          style={{
            borderColor: card.accent ? "var(--gk-red)" : "var(--gk-border)",
          }}
        >
          <span className="text-xs font-extrabold uppercase tracking-wider opacity-70">
            {card.label}
          </span>
          <p
            className="text-xl sm:text-2xl font-extrabold tabular-nums truncate"
            style={{ color: card.accent ? "var(--gk-red)" : "var(--gk-text-body)" }}
          >
            {card.value}
          </p>
          <span className="text-xs opacity-70">{card.sub}</span>
        </article>
      ))}
    </section>
  );
}