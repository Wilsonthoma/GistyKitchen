import { useMemo, useState } from "react";
import { formatKes } from "../../utils/formatters";

function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function normalizeSeries(rawList, labelKey, valueKey, secondaryKey = null) {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((entry, idx) => ({
    id: entry?.id ?? entry?.[labelKey] ?? `item-${idx}`,
    label: String(entry?.[labelKey] ?? entry?.name ?? entry?.month ?? `#${idx + 1}`),
    value: Math.max(0, toFiniteNumber(entry?.[valueKey] ?? entry?.amount ?? entry?.total ?? entry?.count, 0)),
    secondary: secondaryKey
      ? Math.max(0, toFiniteNumber(entry?.[secondaryKey] ?? entry?.collected ?? 0, 0))
      : 0,
  }));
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
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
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
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold">Revenue &amp; Collections Trend</h3>
          <p className="text-xs opacity-70">
            Quoted contract value vs. collected payments over time
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: "var(--gk-red)" }}
            />
            Quoted
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: "var(--gk-black)" }}
            />
            Collected
          </span>
        </div>
      </div>

      {activePoint && (
        <div
          className="rounded-lg border px-3.5 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-border)",
          }}
        >
          <span>{activePoint.label}</span>
          <span className="tabular-nums">
            Quoted: <strong>{formatKes(activePoint.value)}</strong> &bull;
            Collected: <strong>{formatKes(activePoint.secondary)}</strong>
          </span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[440px]"
          role="img"
          aria-label="Revenue and collections trend chart"
        >
          <defs>
            <linearGradient id="gkRevenueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gk-red)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--gk-red)" stopOpacity="0.02" />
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
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-extrabold">Events &amp; Value by Category</h3>
        <p className="text-xs opacity-70">
          Distribution across event types and inquiries
        </p>
      </div>

      <div className="space-y-3">
        {data.map((item) => {
          const pct = Math.min(100, Math.round((item.value / maxValue) * 100));
          const active = hoveredId === item.id;

          return (
            <div
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-bold gap-2">
                <span className="capitalize truncate">{item.label}</span>
                <span className="tabular-nums shrink-0">
                  {item.value.toLocaleString()}
                </span>
              </div>

              <div
                className="h-2.5 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: "var(--gk-surface)" }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: active ? "var(--gk-black)" : "var(--gk-red)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CollectionDonutChart({ collected, pending }) {
  const safeCollected = Math.max(0, toFiniteNumber(collected, 0));
  const safePending = Math.max(0, toFiniteNumber(pending, 0));
  const total = safeCollected + safePending;

  const rate =
    total > 0 ? Math.min(100, Math.round((safeCollected / total) * 100)) : 0;

  const size = 156;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const collectedLength = (rate / 100) * circumference;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Collection rate ${rate}%`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--gk-surface)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--gk-red)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${collectedLength} ${circumference}`}
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-extrabold tabular-nums">{rate}%</span>
          <span className="text-[10px] font-bold uppercase opacity-65">
            Collected
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3 text-xs">
        <div>
          <h3 className="text-base font-extrabold">Payment Realization</h3>
          <p className="opacity-70">
            Share of total contract value settled vs. balance remaining
          </p>
        </div>

        <div
          className="rounded-lg border p-3 flex items-center justify-between"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-surface)",
          }}
        >
          <span className="font-bold">Collected</span>
          <span className="font-extrabold tabular-nums">
            {formatKes(safeCollected)}
          </span>
        </div>

        <div
          className="rounded-lg border p-3 flex items-center justify-between"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-surface)",
          }}
        >
          <span className="font-bold">Pending Balance</span>
          <span
            className="font-extrabold tabular-nums"
            style={{ color: "var(--gk-red)" }}
          >
            {formatKes(safePending)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsView({ analytics }) {
  const safeAnalytics = analytics && typeof analytics === "object" ? analytics : {};

  const trendSeries = useMemo(() => {
    const rawTrend =
      safeAnalytics.monthly_trend ||
      safeAnalytics.revenue_trend ||
      safeAnalytics.series ||
      [];
    return normalizeSeries(rawTrend, "month", "quoted", "collected");
  }, [safeAnalytics]);

  const categorySeries = useMemo(() => {
    const rawCategories =
      safeAnalytics.by_event_type ||
      safeAnalytics.event_type_breakdown ||
      safeAnalytics.categories ||
      [];
    return normalizeSeries(rawCategories, "event_type", "count");
  }, [safeAnalytics]);

  const totalCollected = toFiniteNumber(
    safeAnalytics.total_collected ?? safeAnalytics.collected,
    0
  );
  const totalPending = toFiniteNumber(
    safeAnalytics.pending_balance ?? safeAnalytics.pending,
    0
  );
  const totalEvents = toFiniteNumber(
    safeAnalytics.total_events ?? safeAnalytics.events_count,
    0
  );
  const conversionRate = toFiniteNumber(
    safeAnalytics.inquiry_conversion_rate ?? safeAnalytics.conversion_rate,
    0
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gk-card p-5 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider opacity-65">
            Total Events
          </span>
          <p className="text-2xl font-extrabold tabular-nums">
            {totalEvents.toLocaleString()}
          </p>
        </div>

        <div className="gk-card p-5 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider opacity-65">
            Collected Revenue
          </span>
          <p className="text-2xl font-extrabold tabular-nums">
            {formatKes(totalCollected)}
          </p>
        </div>

        <div className="gk-card p-5 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider opacity-65">
            Pending Balance
          </span>
          <p
            className="text-2xl font-extrabold tabular-nums"
            style={{ color: "var(--gk-red)" }}
          >
            {formatKes(totalPending)}
          </p>
        </div>

        <div className="gk-card p-5 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider opacity-65">
            Lead Conversion
          </span>
          <p className="text-2xl font-extrabold tabular-nums">
            {Math.min(100, Math.max(0, Math.round(conversionRate)))}%
          </p>
        </div>
      </div>

      {/* Main Trend Chart */}
      <section className="gk-card p-6">
        <RevenueAreaChart data={trendSeries} />
      </section>

      {/* Secondary Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="gk-card p-6">
          <EventMixBarChart data={categorySeries} />
        </section>

        <section className="gk-card p-6 flex items-center">
          <CollectionDonutChart
            collected={totalCollected}
            pending={totalPending}
          />
        </section>
      </div>
    </div>
  );
}