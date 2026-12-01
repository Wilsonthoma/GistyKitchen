import { formatKes } from "../../utils/formatters";

function RevenueBarChart({ series }) {
  if (!Array.isArray(series) || series.length === 0) {
    return (
      <div
        className="h-52 rounded-xl border border-dashed flex items-center justify-center text-xs opacity-70"
        style={{ borderColor: "var(--gk-border)" }}
      >
        No monthly revenue data available.
      </div>
    );
  }

  const maxVal = Math.max(
    1,
    ...series.map((d) =>
      Math.max(Number(d.quoted || 0), Number(d.collected || 0))
    )
  );

  const width = 560;
  const height = 210;
  const padLeft = 12;
  const padRight = 12;
  const padTop = 18;
  const padBottom = 34;
  const plotHeight = height - padTop - padBottom;
  const slotWidth = (width - padLeft - padRight) / series.length;
  const barWidth = Math.min(22, Math.max(8, slotWidth * 0.32));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 text-xs font-bold">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-sm inline-block"
            style={{ backgroundColor: "var(--gk-black)" }}
          />
          Quoted
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-sm inline-block"
            style={{ backgroundColor: "var(--gk-red)" }}
          />
          Collected
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-56 overflow-visible"
        role="img"
        aria-label="Monthly quoted versus collected revenue chart"
      >
        <line
          x1={padLeft}
          y1={padTop + plotHeight}
          x2={width - padRight}
          y2={padTop + plotHeight}
          stroke="currentColor"
          strokeOpacity="0.2"
        />

        {series.map((item, idx) => {
          const quoted = Number(item.quoted || 0);
          const collected = Number(item.collected || 0);
          const qHeight = (quoted / maxVal) * plotHeight;
          const cHeight = (collected / maxVal) * plotHeight;
          const centerX = padLeft + idx * slotWidth + slotWidth / 2;

          return (
            <g key={item.label || idx}>
              <rect
                x={centerX - barWidth - 2}
                y={padTop + plotHeight - qHeight}
                width={barWidth}
                height={Math.max(2, qHeight)}
                rx="3"
                fill="var(--gk-black)"
                opacity="0.85"
              />
              <rect
                x={centerX + 2}
                y={padTop + plotHeight - cHeight}
                width={barWidth}
                height={Math.max(2, cHeight)}
                rx="3"
                fill="var(--gk-red)"
              />
              <text
                x={centerX}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="currentColor"
                opacity="0.75"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CategoryDistributionGraph({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <div
        className="h-52 rounded-xl border border-dashed flex items-center justify-center text-xs opacity-70"
        style={{ borderColor: "var(--gk-border)" }}
      >
        No event category breakdown available.
      </div>
    );
  }

  const maxCount = Math.max(1, ...items.map((d) => Number(d.count || 0)));

  return (
    <div className="space-y-3.5">
      {items.map((row) => {
        const count = Number(row.count || 0);
        const pct = Math.round((count / maxCount) * 100);
        const amount = Number(row.total || 0);

        return (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold tabular-nums">
              <span className="capitalize">{row.label}</span>
              <span>
                {count} {count === 1 ? "event" : "events"}
                {amount > 0 ? ` • ${formatKes(amount)}` : ""}
              </span>
            </div>
            <div
              className="h-2.5 rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--gk-surface)" }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.max(4, pct)}%`,
                  backgroundColor: "var(--gk-red)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsView({ analytics }) {
  const data = analytics || {};

  const monthlySeries = Array.isArray(data.monthly_revenue)
    ? data.monthly_revenue
    : Array.isArray(data.monthly)
    ? data.monthly
    : [];

  const categorySeries = Array.isArray(data.by_category)
    ? data.by_category
    : Array.isArray(data.event_types)
    ? data.event_types
    : [];

  const totalRevenue = Number(
    data.total_collected ?? data.collected_total ?? data.total_revenue ?? 0
  );
  const totalQuoted = Number(data.total_quoted ?? data.quoted_total ?? 0);
  const avgBooking = Number(
    data.average_booking_value ?? data.avg_event_value ?? 0
  );
  const conversionRate = Number(data.inquiry_conversion_rate ?? 0);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="gk-card p-5 space-y-1">
          <span className="text-xs font-bold uppercase opacity-70">Collected</span>
          <p className="text-xl font-extrabold tabular-nums">
            {formatKes(totalRevenue)}
          </p>
        </div>
        <div className="gk-card p-5 space-y-1">
          <span className="text-xs font-bold uppercase opacity-70">Quoted</span>
          <p className="text-xl font-extrabold tabular-nums">
            {formatKes(totalQuoted)}
          </p>
        </div>
        <div className="gk-card p-5 space-y-1">
          <span className="text-xs font-bold uppercase opacity-70">Avg Event</span>
          <p className="text-xl font-extrabold tabular-nums">
            {formatKes(avgBooking)}
          </p>
        </div>
        <div className="gk-card p-5 space-y-1">
          <span className="text-xs font-bold uppercase opacity-70">Conversion</span>
          <p
            className="text-xl font-extrabold tabular-nums"
            style={{ color: "var(--gk-red)" }}
          >
            {conversionRate}%
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 gk-card p-6 space-y-4">
          <h3 className="text-base font-extrabold">Revenue Trend</h3>
          <RevenueBarChart series={monthlySeries} />
        </div>

        <div className="lg:col-span-5 gk-card p-6 space-y-4">
          <h3 className="text-base font-extrabold">Events by Type</h3>
          <CategoryDistributionGraph items={categorySeries} />
        </div>
      </section>
    </div>
  );
}