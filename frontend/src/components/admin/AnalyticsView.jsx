import { useMemo, useState } from "react";
import { formatKes } from "../../utils/formatters";

const SERVICE_SLUG_LABELS = {
  "weddings-receptions": "Weddings & Receptions",
  "corporate-conferences": "Corporate Conferences",
  "graduations-family-gatherings": "Graduations & Family Gatherings",
  "private-parties-milestones": "Private Parties & Milestones",
  "tea-breaks-refreshments": "Tea Breaks & Refreshments",
  "buffet-live-stations": "Buffet & Live Stations",
  "custom-dietary-menus": "Custom Dietary Menus",
  "onsite-crew-cleanup": "Onsite Crew & Cleanup",
};

function formatCategoryLabel(raw) {
  const key = String(raw || "").trim();
  if (!key) return "Uncategorized";
  if (/^\d{4}-\d{2}$/.test(key)) {
    const [year, month] = key.split("-").map(Number);
    const date = new Date(year, month - 1, 1);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString("en-GB", {
        month: "short",
        year: "2-digit",
      });
    }
  }
  return (
    SERVICE_SLUG_LABELS[key] ||
    key.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function normalizeSeries(rawList, labelKey, valueKey, secondaryKey = null) {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((entry, idx) => {
    const rawLabel =
      entry?.[labelKey] ??
      entry?.service_slug ??
      entry?.name ??
      entry?.month ??
      `#${idx + 1}`;
    return {
      id: entry?.id ?? rawLabel ?? `item-${idx}`,
      label: formatCategoryLabel(rawLabel),
      value: Math.max(
        0,
        toFiniteNumber(
          entry?.[valueKey] ?? entry?.amount ?? entry?.total ?? entry?.count,
          0
        )
      ),
      secondary: secondaryKey
        ? Math.max(
            0,
            toFiniteNumber(entry?.[secondaryKey] ?? entry?.collected ?? 0, 0)
          )
        : 0,
    };
  });
}

function RevenueAreaChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 640;
  const height = 220;
  const padLeft = 56;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = useMemo(() => {
    const peak = Math.max(
      1,
      ...data.map((d) => Math.max(d.value, d.secondary))
    );
    return peak * 1.15;
  }, [data]);

  const points = useMemo(() => {
    if (data.length === 0) return [];
    if (data.length === 1) {
      return [
        {
          ...data[0],
          x: padLeft + plotW / 2,
          y: padTop + plotH - (data[0].value / maxVal) * plotH,
          secY: padTop + plotH - (data[0].secondary / maxVal) * plotH,
        },
      ];
    }
    return data.map((item, i) => {
      const x = padLeft + (i / (data.length - 1)) * plotW;
      const y = padTop + plotH - (item.value / maxVal) * plotH;
      const secY = padTop + plotH - (item.secondary / maxVal) * plotH;
      return { ...item, x, y, secY };
    });
  }, [data, maxVal, padLeft, padTop, plotH, plotW]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    if (points.length === 1) {
      const p = points[0];
      return `M ${padLeft} ${padTop + plotH} L ${p.x} ${p.y} L ${
        padLeft + plotW
      } ${padTop + plotH} Z`;
    }
    const line = points
      .map(
        (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
      )
      .join(" ");
    const last = points[points.length - 1];
    const first = points[0];
    return `${line} L ${last.x.toFixed(1)} ${(padTop + plotH).toFixed(
      1
    )} L ${first.x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;
  }, [points, padLeft, padTop, plotH, plotW]);

  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points
      .map(
        (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
      )
      .join(" ");
  }, [points]);

  const collectedLinePath = useMemo(() => {
    const hasSecondary = points.some((p) => p.secondary > 0);
    if (!hasSecondary || points.length === 0) return "";
    return points
      .map(
        (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.secY.toFixed(1)}`
      )
      .join(" ");
  }, [points]);

  const activePoint = hoveredIdx != null ? points[hoveredIdx] : null;
  const yTicks = [0, 0.5, 1];

  return (
    <div className="space-y-2.5 sm:space-y-3 min-w-0">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 min-w-0">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-extrabold break-words">
            Revenue &amp; Collections Trend
          </h3>
          <p className="text-[10px] sm:text-xs opacity-70 break-words leading-snug">
            Quoted contract value vs. collected payments over time
          </p>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 text-[10px] sm:text-xs font-bold shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full inline-block"
              style={{ backgroundColor: "var(--gk-red)" }}
            />
            Quoted
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full inline-block"
              style={{ backgroundColor: "var(--gk-black)" }}
            />
            Collected
          </span>
        </div>
      </div>

      {activePoint && (
        <div
          className="rounded-lg border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-1 sm:gap-2 break-words"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-border)",
          }}
        >
          <span>{activePoint.label}</span>
          <span className="tabular-nums break-words">
            Quoted: <strong>{formatKes(activePoint.value)}</strong> &bull;
            Collected: <strong>{formatKes(activePoint.secondary)}</strong>
          </span>
        </div>
      )}

      {data.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-4 sm:p-6 text-center text-[11px] sm:text-xs opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          No revenue activity available yet.
        </div>
      ) : (
        <div className="w-full overflow-x-auto min-w-0">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto min-w-[340px]"
            role="img"
            aria-label="Revenue and collections trend chart"
          >
            <defs>
              <linearGradient id="gkRevenueArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--gk-red)" stopOpacity="0.28" />
                <stop
                  offset="100%"
                  stopColor="var(--gk-red)"
                  stopOpacity="0.02"
                />
              </linearGradient>
            </defs>

            {yTicks.map((ratio) => {
              const y = padTop + plotH - ratio * plotH;
              const tickLabel = Math.round((maxVal * ratio) / 1000);
              return (
                <g key={ratio}>
                  <line
                    x1={padLeft}
                    x2={padLeft + plotW}
                    y1={y}
                    y2={y}
                    stroke="var(--gk-border)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fontWeight="700"
                    fill="currentColor"
                    opacity="0.65"
                  >
                    {tickLabel > 0 ? `${tickLabel}k` : "0"}
                  </text>
                </g>
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#gkRevenueArea)" />}

            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="var(--gk-red)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {collectedLinePath && (
              <path
                d={collectedLinePath}
                fill="none"
                stroke="var(--gk-black)"
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((pt, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={pt.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 4}
                    fill="var(--gk-red)"
                    stroke="var(--gk-white)"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="currentColor"
                    opacity={isHovered ? 1 : 0.7}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

function EventMixBarChart({ data }) {
  const [hoveredId, setHoveredId] = useState(null);

  const maxValue = useMemo(
    () => Math.max(1, ...data.map((item) => item.value)),
    [data]
  );

  return (
    <div className="space-y-3 sm:space-y-4 min-w-0">
      <div className="min-w-0">
        <h3 className="text-sm sm:text-base font-extrabold break-words">
          Events &amp; Value by Service Category
        </h3>
        <p className="text-[10px] sm:text-xs opacity-70 break-words leading-snug">
          Distribution across standardized service categories and inquiries
        </p>
      </div>

      {data.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-4 sm:p-6 text-center text-[11px] sm:text-xs opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          No category metrics available yet.
        </div>
      ) : (
        <div className="space-y-2.5 sm:space-y-3 min-w-0">
          {data.map((item) => {
            const pct = Math.min(
              100,
              Math.round((item.value / maxValue) * 100)
            );
            const active = hoveredId === item.id;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="space-y-1 sm:space-y-1.5 cursor-pointer min-w-0"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold min-w-0">
                  <span className="truncate">{item.label}</span>
                  <span className="tabular-nums shrink-0">{item.value}</span>
                </div>
                <div
                  className="h-2 sm:h-2.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: "var(--gk-surface)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: active
                        ? "var(--gk-red)"
                        : "var(--gk-black)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AnalyticsView({ analytics }) {
  const payload = useMemo(
    () => (analytics && typeof analytics === "object" ? analytics : {}),
    [analytics]
  );
  const kpis =
    payload.kpis && typeof payload.kpis === "object" ? payload.kpis : payload;

  const trendData = useMemo(() => {
    const rawTrend =
      payload.monthly_series ||
      payload.revenue_trend ||
      payload.monthly_revenue ||
      payload.trend ||
      [];
    return normalizeSeries(
      rawTrend.map((entry) => ({
        ...entry,
        quoted:
          entry?.quoted ??
          entry?.quoted_amount ??
          entry?.value ??
          entry?.amount ??
          0,
        collected:
          entry?.collected ?? entry?.collected_amount ?? 0,
      })),
      "month",
      "quoted",
      "collected"
    );
  }, [payload]);

  const categoryData = useMemo(
    () =>
      normalizeSeries(
        payload.by_category ||
          payload.by_service ||
          payload.event_types ||
          payload.categories ||
          [],
        "category",
        "count"
      ),
    [payload]
  );

  const totalQuoted = toFiniteNumber(
    kpis.total_quoted ?? kpis.total_quote ?? kpis.gross_value,
    0
  );
  const totalCollected = toFiniteNumber(
    kpis.total_collected ?? kpis.amount_paid ?? kpis.collected,
    0
  );
  const totalOutstanding = Math.max(
    0,
    toFiniteNumber(
      kpis.total_outstanding ?? kpis.total_pending ?? kpis.balance_due,
      totalQuoted - totalCollected
    )
  );

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 min-w-0">
        <div className="gk-card p-2.5 sm:p-4 space-y-1 min-w-0">
          <span className="block text-[10px] sm:text-xs font-bold opacity-70 break-words leading-tight">
            Total Quoted
          </span>
          <p className="text-base sm:text-xl font-extrabold tabular-nums break-words">
            {formatKes(totalQuoted)}
          </p>
        </div>

        <div className="gk-card p-2.5 sm:p-4 space-y-1 min-w-0">
          <span className="block text-[10px] sm:text-xs font-bold opacity-70 break-words leading-tight">
            Total Collected
          </span>
          <p className="text-base sm:text-xl font-extrabold tabular-nums break-words">
            {formatKes(totalCollected)}
          </p>
        </div>

        <div className="gk-card p-2.5 sm:p-4 space-y-1 min-w-0 col-span-2 sm:col-span-1">
          <span className="block text-[10px] sm:text-xs font-bold opacity-70 break-words leading-tight">
            Outstanding Balance
          </span>
          <p
            className="text-base sm:text-xl font-extrabold tabular-nums break-words"
            style={{
              color: totalOutstanding > 0 ? "var(--gk-red)" : "inherit",
            }}
          >
            {formatKes(totalOutstanding)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 min-w-0">
        <section className="gk-card p-3 sm:p-5 lg:col-span-7 min-w-0">
          <RevenueAreaChart data={trendData} />
        </section>

        <section className="gk-card p-3 sm:p-5 lg:col-span-5 min-w-0">
          <EventMixBarChart data={categoryData} />
        </section>
      </div>
    </div>
  );
}