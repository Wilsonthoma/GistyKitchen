import { useEffect, useMemo, useRef, useState } from "react";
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

const DATE_RANGES = [
  { key: "3m", label: "Last 3 Months", months: 3 },
  { key: "6m", label: "Last 6 Months", months: 6 },
  { key: "12m", label: "Last 12 Months", months: 12 },
  { key: "all", label: "All Time", months: Infinity },
];

const METRIC_FILTERS = [
  { key: "both", label: "Quoted & Collected" },
  { key: "quoted", label: "Quoted only" },
  { key: "collected", label: "Collected only" },
];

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
      rawLabel: String(rawLabel),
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

/* ─── Grouped Bar Chart (Quoted vs Collected) ─────────────────────── */
function RevenueGroupedBarChart({
  data,
  metricFilter,
  dateRange,
  onMetricChange,
  onDateRangeChange,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [mounted, setMounted] = useState(false);
  const scrollRef = useRef(null);

  const filteredData = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return data;
    const rangeConfig = DATE_RANGES.find((r) => r.key === dateRange);
    if (!rangeConfig || rangeConfig.months === Infinity) return data;
    return data.slice(-rangeConfig.months);
  }, [data, dateRange]);

  useEffect(() => {
    setMounted(false);
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, [filteredData, metricFilter]);

  const showQuoted = metricFilter === "both" || metricFilter === "quoted";
  const showCollected = metricFilter === "both" || metricFilter === "collected";

  const maxVal = useMemo(() => {
    const peak = Math.max(
      1,
      ...filteredData.map((d) =>
        Math.max(showQuoted ? d.value : 0, showCollected ? d.secondary : 0)
      )
    );
    return peak * 1.1;
  }, [filteredData, showQuoted, showCollected]);

  const formatAxisTick = (value) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${Math.round(value / 1000)}k`;
    return String(Math.round(value));
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const activePoint = hoveredIdx != null ? filteredData[hoveredIdx] : null;

  const barMinWidth = filteredData.length > 8 ? 32 : 40;
  const chartMinWidth = Math.max(
    320,
    filteredData.length * (barMinWidth + 12)
  );

  // The chart area uses a fixed pixel height so bar percentages resolve correctly.
  const CHART_HEIGHT = 210;
  const AXIS_LABEL_HEIGHT = 28;

  return (
    <div className="space-y-3 sm:space-y-4 min-w-0 analytics-card">
      {/* Header */}
      <div className="flex flex-col gap-2.5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-start sm:justify-between gap-2.5 min-w-0">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-extrabold break-words">
              Revenue &amp; Collections Trend
            </h3>
            <p className="text-[10px] sm:text-xs opacity-70 break-words leading-snug">
              Quoted contract value vs. collected payments per month
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide opacity-60">
                Period
              </span>
              <select
                value={dateRange}
                onChange={(e) => onDateRangeChange(e.target.value)}
                className="rounded-lg border px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-semibold outline-none min-w-[110px]"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-input-bg)",
                  color: "var(--gk-text-body)",
                }}
                aria-label="Filter by date range"
              >
                {DATE_RANGES.map((range) => (
                  <option key={range.key} value={range.key}>
                    {range.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide opacity-60">
                Show
              </span>
              <select
                value={metricFilter}
                onChange={(e) => onMetricChange(e.target.value)}
                className="rounded-lg border px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-semibold outline-none min-w-[130px]"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-input-bg)",
                  color: "var(--gk-text-body)",
                }}
                aria-label="Filter by metric"
              >
                {METRIC_FILTERS.map((filter) => (
                  <option key={filter.key} value={filter.key}>
                    {filter.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 text-[10px] sm:text-xs font-bold shrink-0">
          {showQuoted && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: "var(--gk-red)" }}
              />
              Quoted
            </span>
          )}
          {showCollected && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: "var(--gk-black)" }}
              />
              Collected
            </span>
          )}
        </div>
      </div>

      {/* Hover tooltip */}
      {activePoint && (
        <div
          className="rounded-lg border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-1 sm:gap-2 break-words"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-border)",
          }}
        >
          <span>{activePoint.label}</span>
          <span className="tabular-nums break-words flex flex-wrap gap-x-3 gap-y-0.5">
            {showQuoted && (
              <span>
                <span style={{ color: "var(--gk-red)" }}>Quoted:</span>{" "}
                <strong>{formatKes(activePoint.value)}</strong>
              </span>
            )}
            {showCollected && (
              <span>
                <span style={{ color: "var(--gk-text-muted)" }}>
                  Collected:
                </span>{" "}
                <strong>{formatKes(activePoint.secondary)}</strong>
              </span>
            )}
          </span>
        </div>
      )}

      {/* Chart */}
      {filteredData.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-4 sm:p-6 text-center text-[11px] sm:text-xs opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          No revenue activity available yet.
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="w-full min-w-0 overflow-x-auto analytics-chart-scroll"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div
            className="flex gap-2 sm:gap-3 min-w-0"
            style={{ minWidth: `${chartMinWidth}px` }}
          >
            {/* Y-axis labels */}
            <div
              className="flex flex-col justify-between text-[9px] sm:text-[10px] font-semibold text-right shrink-0 w-9 sm:w-11"
              style={{
                color: "var(--gk-text-muted)",
                height: `${CHART_HEIGHT + AXIS_LABEL_HEIGHT}px`,
                paddingBottom: `${AXIS_LABEL_HEIGHT}px`,
                paddingTop: "0.25rem",
              }}
            >
              {[...yTicks].reverse().map((ratio) => (
                <span key={ratio} className="leading-none">
                  {formatAxisTick(maxVal * ratio)}
                </span>
              ))}
            </div>

            {/* Chart area */}
            <div className="relative flex-1 min-w-0">
              {/* Grid lines */}
              <div
                className="absolute inset-x-0 top-0 flex flex-col justify-between pointer-events-none"
                style={{
                  height: `${CHART_HEIGHT}px`,
                  paddingBottom: `${AXIS_LABEL_HEIGHT}px`,
                }}
              >
                {yTicks.map((ratio) => (
                  <div
                    key={ratio}
                    className="border-t"
                    style={{
                      borderColor: "var(--gk-border)",
                      borderTopStyle: "dashed",
                      opacity: 0.5,
                    }}
                  />
                ))}
              </div>

              {/* Bars container — explicit pixel height makes % bar heights resolve */}
              <div
                className="relative flex items-end justify-between gap-1 sm:gap-2"
                style={{
                  height: `${CHART_HEIGHT}px`,
                  paddingBottom: `${AXIS_LABEL_HEIGHT}px`,
                }}
              >
                {filteredData.map((item, idx) => {
                  const quotedPct = (item.value / maxVal) * 100;
                  const collectedPct = (item.secondary / maxVal) * 100;
                  const isHovered = hoveredIdx === idx;
                  const barDelay = idx * 0.05;

                  return (
                    <div
                      key={item.id}
                      className="flex-1 min-w-0 flex items-end justify-center gap-[2px] sm:gap-1 cursor-pointer relative h-full"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    >
                      {showQuoted && (
                        <div
                          className="flex-1 max-w-[20px] sm:max-w-[28px] rounded-t-[3px]"
                          style={{
                            height: mounted
                              ? `${Math.max(quotedPct, 1.5)}%`
                              : "0%",
                            minHeight: "2px",
                            background:
                              "linear-gradient(180deg, #ff2d55 0%, #e4002b 100%)",
                            transition: `height 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${barDelay}s, filter 0.2s ease`,
                            filter: isHovered
                              ? "brightness(1.15)"
                              : "brightness(1)",
                            boxShadow: isHovered
                              ? "0 0 12px rgba(228, 0, 43, 0.5)"
                              : "none",
                          }}
                        />
                      )}
                      {showCollected && (
                        <div
                          className="flex-1 max-w-[20px] sm:max-w-[28px] rounded-t-[3px]"
                          style={{
                            height: mounted
                              ? `${Math.max(collectedPct, 1.5)}%`
                              : "0%",
                            minHeight: "2px",
                            background:
                              "linear-gradient(180deg, #5a5a5a 0%, #1a1a1a 100%)",
                            transition: `height 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${barDelay + 0.05}s, filter 0.2s ease`,
                            filter: isHovered
                              ? "brightness(1.5)"
                              : "brightness(1)",
                            boxShadow: isHovered
                              ? "0 0 12px rgba(0, 0, 0, 0.4)"
                              : "none",
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* X-axis labels */}
              <div className="relative flex justify-between gap-1 sm:gap-2 pt-1.5">
                {filteredData.map((item, idx) => {
                  const isHovered = hoveredIdx === idx;
                  return (
                    <div
                      key={item.id}
                      className="flex-1 min-w-0 text-center text-[8px] sm:text-[10px] font-semibold whitespace-nowrap overflow-hidden"
                      style={{
                        color: isHovered
                          ? "var(--gk-red)"
                          : "var(--gk-text-muted)",
                        transition: "color 0.15s ease",
                      }}
                      title={item.label}
                    >
                      {item.label}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Modern Bar Chart (Category Mix) ──────────────────────────────── */
function EventMixBarChart({ data }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(false);
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, [data]);

  const maxValue = useMemo(
    () => Math.max(1, ...data.map((item) => item.value)),
    [data]
  );

  return (
    <div className="space-y-3 sm:space-y-4 min-w-0 analytics-card">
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
        <div className="space-y-3 sm:space-y-3.5 min-w-0">
          {data.map((item, idx) => {
            const pct = Math.min(
              100,
              Math.round((item.value / maxValue) * 100)
            );
            const active = hoveredId === item.id;
            const barDelay = idx * 0.08;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="space-y-1 sm:space-y-1.5 cursor-pointer min-w-0"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold min-w-0">
                  <span className="truncate" title={item.label}>
                    {item.label}
                  </span>
                  <span
                    className="tabular-nums shrink-0 px-2 py-0.5 rounded-md"
                    style={{
                      backgroundColor: active
                        ? "var(--gk-red-soft)"
                        : "transparent",
                      color: active ? "var(--gk-red)" : "inherit",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {item.value}
                  </span>
                </div>
                <div
                  className="h-2.5 sm:h-3 w-full rounded-full overflow-hidden"
                  style={{
                    backgroundColor: "var(--gk-surface)",
                    boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.06)",
                  }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: mounted ? `${pct}%` : "0%",
                      background: active
                        ? "linear-gradient(90deg, var(--gk-red), var(--gk-red-dark))"
                        : "linear-gradient(90deg, var(--gk-black), #444)",
                      transition:
                        "width 0.7s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease",
                      transitionDelay: `${barDelay}s`,
                      boxShadow: active
                        ? "0 0 8px rgba(228, 0, 43, 0.4)"
                        : "none",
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

/* ─── KPI Card ───────────────────────────────────────────────────── */
function KpiCard({ label, value, hint, accentColor }) {
  return (
    <div
      className="gk-card p-2.5 sm:p-4 space-y-1 min-w-0 analytics-kpi"
      style={{
        borderLeft: accentColor ? `3px solid ${accentColor}` : undefined,
      }}
    >
      <span className="block text-[10px] sm:text-xs font-bold opacity-70 break-words leading-tight">
        {label}
      </span>
      <p className="text-base sm:text-xl font-extrabold tabular-nums break-words">
        {value}
      </p>
      {hint && (
        <p className="text-[9px] sm:text-[10px] opacity-55 break-words leading-snug">
          {hint}
        </p>
      )}
    </div>
  );
}

/* ─── Main Analytics View ────────────────────────────────────────── */
export default function AnalyticsView({ analytics }) {
  const [dateRange, setDateRange] = useState("12m");
  const [metricFilter, setMetricFilter] = useState("both");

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
        collected: entry?.collected ?? entry?.collected_amount ?? 0,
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

  const collectionRate =
    totalQuoted > 0 ? Math.round((totalCollected / totalQuoted) * 100) : 0;

  function handleExportPdf() {
    window.print();
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 analytics-root">
      <div className="hidden print-block mb-4">
        <h1 className="text-xl font-extrabold">GistyKitchen Analytics Report</h1>
        <p className="text-sm">
          Generated on {new Date().toLocaleDateString()}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 min-w-0">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold break-words">
            Performance Overview
          </h2>
          <p className="text-[11px] sm:text-xs opacity-70 break-words">
            Track revenue, collections, and category performance at a glance
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportPdf}
          className="gk-btn gk-btn-red text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 shrink-0 no-print"
          aria-label="Export performance report as PDF"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 inline-block mr-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export PDF
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 min-w-0">
        <KpiCard
          label="Total Quoted"
          value={formatKes(totalQuoted)}
          hint="Agreed contract value"
          accentColor="var(--gk-border)"
        />
        <KpiCard
          label="Total Collected"
          value={formatKes(totalCollected)}
          hint={`${collectionRate}% of quoted value`}
          accentColor="var(--gk-black)"
        />
        <div className="col-span-2 sm:col-span-1 min-w-0">
          <KpiCard
            label="Outstanding Balance"
            value={formatKes(totalOutstanding)}
            hint="Remaining to collect"
            accentColor={
              totalOutstanding > 0 ? "var(--gk-red)" : "var(--gk-border)"
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 min-w-0">
        <section className="gk-card p-3 sm:p-5 lg:col-span-7 min-w-0">
          <RevenueGroupedBarChart
            data={trendData}
            metricFilter={metricFilter}
            dateRange={dateRange}
            onMetricChange={setMetricFilter}
            onDateRangeChange={setDateRange}
          />
        </section>

        <section className="gk-card p-3 sm:p-5 lg:col-span-5 min-w-0">
          <EventMixBarChart data={categoryData} />
        </section>
      </div>

      <style>{`
        @media print {
          .no-print,
          .gk-btn,
          aside,
          nav,
          header {
            display: none !important;
          }
          .print-block {
            display: block !important;
          }
          .analytics-root {
            padding: 0 !important;
          }
          .analytics-kpi,
          .analytics-card {
            break-inside: avoid;
            page-break-inside: avoid;
            border: 1px solid #ccc !important;
            box-shadow: none !important;
          }
          .analytics-chart-scroll {
            overflow: visible !important;
          }
          .gk-card {
            box-shadow: none !important;
            border: 1px solid #ccc !important;
          }
          body {
            background: #fff !important;
            color: #000 !important;
          }
          .analytics-root * {
            color: #000 !important;
          }
        }
      `}</style>
    </div>
  );
}