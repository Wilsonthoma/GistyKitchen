import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { formatKes } from "../../utils/formatters";

function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export default function SummaryCards({ summary }) {
  const { tp } = usePublicLanguage();
  const data = summary || {};

  const totalEvents = Math.max(0, toFiniteNumber(data.total_events, 0));
  const totalQuoted = Math.max(0, toFiniteNumber(data.total_quoted, 0));
  const totalCollected = Math.max(0, toFiniteNumber(data.total_collected, 0));
  const rawBalance =
    data.pending_balance !== undefined && data.pending_balance !== null
      ? toFiniteNumber(data.pending_balance, totalQuoted - totalCollected)
      : totalQuoted - totalCollected;
  const pendingBalance = Math.max(0, rawBalance);

  const collectionRate =
    totalQuoted > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((totalCollected / totalQuoted) * 100))
        )
      : 0;

  const cards = [
    {
      key: "events",
      label: tp("Events"),
      value: totalEvents.toLocaleString("en-KE"),
      sub: tp("Scheduled bookings"),
      accent: false,
      progress: null,
    },
    {
      key: "quoted",
      label: tp("Quoted"),
      value: formatKes(totalQuoted),
      sub: tp("Total contract value"),
      accent: false,
      progress: null,
    },
    {
      key: "collected",
      label: tp("Collected"),
      value: formatKes(totalCollected),
      sub: `${collectionRate}% ${tp("realized")}`,
      accent: false,
      progress: collectionRate,
    },
    {
      key: "balance",
      label: tp("Pending Balance"),
      value: formatKes(pendingBalance),
      sub: tp("Outstanding receivables"),
      accent: pendingBalance > 0,
      progress: null,
    },
  ];

  return (
    <section
      aria-label={tp("Event financial summary")}
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {cards.map((card) => (
        <article
          key={card.key}
          className="gk-card rounded-2xl p-5 flex flex-col justify-between gap-3 border shadow-sm relative overflow-hidden"
          style={{
            borderColor: card.accent ? "var(--gk-red)" : "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <span
            aria-hidden="true"
            className="h-1 w-10 rounded-full"
            style={{
              backgroundColor: card.accent ? "var(--gk-red)" : "var(--gk-black)",
              opacity: card.accent ? 1 : 0.25,
            }}
          />

          <div className="space-y-1 min-w-0">
            <span className="block text-[11px] font-extrabold uppercase tracking-wider opacity-65">
              {card.label}
            </span>
            <p
              className="text-xl sm:text-2xl font-black tabular-nums truncate"
              style={{
                color: card.accent ? "var(--gk-red)" : "var(--gk-text-body)",
              }}
            >
              {card.value}
            </p>
          </div>

          <div className="space-y-2 pt-0.5">
            <span className="block text-xs font-medium opacity-70">
              {card.sub}
            </span>

            {card.progress !== null && (
              <div
                className="h-1.5 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: "var(--gk-surface)" }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${card.progress}%`,
                    backgroundColor: "var(--gk-black)",
                  }}
                />
              </div>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}