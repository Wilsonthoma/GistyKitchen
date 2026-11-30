function formatKes(value) {
  const num = Number(value || 0);
  return `KES ${num.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AnalyticsView({ analytics }) {
  const kpis = analytics?.kpis || {};
  const monthlySeries = Array.isArray(analytics?.monthly_series)
    ? analytics.monthly_series
    : [];
  const methodBreakdown = Array.isArray(analytics?.method_breakdown)
    ? analytics.method_breakdown
    : [];

  const maxMonthlyValue = monthlySeries.reduce((max, row) => {
    const q = Number(row.quoted_amount || 0);
    const c = Number(row.collected_amount || 0);
    return Math.max(max, q, c);
  }, 1);

  const metricCards = [
    {
      label: "Total Quoted Revenue",
      value: formatKes(kpis.total_quoted),
      badge: `${kpis.total_events ?? 0} Events`,
      accent: false,
    },
    {
      label: "Total Collected",
      value: formatKes(kpis.total_collected),
      badge: `${kpis.collection_rate_percent ?? 0}% Rate`,
      accent: true,
    },
    {
      label: "Pending Balances",
      value: formatKes(kpis.total_pending),
      badge: `${kpis.pending_installments ?? 0} Installments`,
      accent: false,
    },
    {
      label: "Overdue Balances",
      value: formatKes(kpis.overdue_amount),
      badge: `${kpis.overdue_count ?? 0} Overdue`,
      accent: Number(kpis.overdue_count || 0) > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="gk-surface-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="gk-badge-red">Owner Insights</span>
          <h2 className="text-3xl pt-1">Admin Financial &amp; Operations Analytics</h2>
          <p className="text-sm mt-1">
            Real-time collections, agreed deposit &amp; balance tracking, and event pipeline in KES (Africa/Nairobi).
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold uppercase block">Average Event Value</span>
          <span className="text-xl font-bold" style={{ color: "var(--gk-red)" }}>
            {formatKes(kpis.average_event_value)}
          </span>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card) => (
          <article
            key={card.label}
            className={
              card.accent
                ? "gk-card p-5 space-y-2 border-2"
                : "gk-surface-card p-5 space-y-2"
            }
            style={card.accent ? { borderColor: "var(--gk-red)" } : undefined}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase">{card.label}</span>
              <span className={card.accent ? "gk-badge-red" : "gk-badge-black"}>
                {card.badge}
              </span>
            </div>
            <p
              className="text-2xl font-bold pt-1"
              style={{ color: card.accent ? "var(--gk-red)" : "var(--gk-black)" }}
            >
              {card.value}
            </p>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 gk-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="gk-badge-black">Monthly Trend</span>
              <h3 className="text-2xl pt-1">Quoted vs. Collected by Month</h3>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-3 h-3 rounded-xs"
                  style={{ backgroundColor: "var(--gk-black)" }}
                />
                Quoted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-3 h-3 rounded-xs"
                  style={{ backgroundColor: "var(--gk-red)" }}
                />
                Collected
              </span>
            </div>
          </div>

          {monthlySeries.length === 0 ? (
            <p className="text-sm">No monthly event data recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {monthlySeries.map((row) => {
                const quoted = Number(row.quoted_amount || 0);
                const collected = Number(row.collected_amount || 0);
                const quotedWidth = Math.min(
                  100,
                  Math.round((quoted / maxMonthlyValue) * 100)
                );
                const collectedWidth = Math.min(
                  100,
                  Math.round((collected / maxMonthlyValue) * 100)
                );

                return (
                  <div
                    key={row.month}
                    className="space-y-1.5 pb-3 border-b"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
                    <div className="flex flex-wrap items-center justify-between text-xs font-bold">
                      <span>
                        {row.month} ({row.events_count} event
                        {row.events_count === 1 ? "" : "s"})
                      </span>
                      <span>
                        Quoted: {formatKes(quoted)} &bull; Collected:{" "}
                        {formatKes(collected)}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div
                        className="h-2.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: "var(--gk-surface)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${quotedWidth}%`,
                            backgroundColor: "var(--gk-black)",
                          }}
                        />
                      </div>
                      <div
                        className="h-2.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: "var(--gk-surface)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${collectedWidth}%`,
                            backgroundColor: "var(--gk-red)",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="gk-card p-6 space-y-3">
            <span className="gk-badge-red">Event Pipeline</span>
            <h3 className="text-2xl pt-1">Schedule Status</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span>Upcoming Events</span>
                <span className="font-bold">{kpis.upcoming_events ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Completed Events</span>
                <span className="font-bold">{kpis.completed_events ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Settled Installments</span>
                <span className="font-bold">{kpis.paid_installments ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Open Installments</span>
                <span className="font-bold">{kpis.pending_installments ?? 0}</span>
              </div>
            </div>
          </section>

          <section className="gk-surface-card p-6 space-y-3">
            <span className="gk-badge-black">Channels</span>
            <h3 className="text-2xl pt-1">Payment Methods</h3>
            {methodBreakdown.length === 0 ? (
              <p className="text-sm">No payment channel breakdown recorded yet.</p>
            ) : (
              <div className="space-y-2 text-sm">
                {methodBreakdown.map((item) => (
                  <div
                    key={item.method}
                    className="flex items-center justify-between gap-2 pb-2 border-b"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
                    <div>
                      <p className="font-bold">{item.method}</p>
                      <span className="text-xs">{item.count} transaction(s)</span>
                    </div>
                    <span className="font-bold">{formatKes(item.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}