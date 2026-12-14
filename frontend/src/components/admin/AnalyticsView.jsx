import { useEffect, useMemo, useState } from "react";
import { formatKes } from "../../utils/formatters";

const SERVICE_LABELS = {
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

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

function formatLabel(raw) {
  const key = String(raw || "").trim();
  if (!key) return "Uncategorized";
  if (/^\d{4}-\d{2}$/.test(key)) {
    const [y, m] = key.split("-").map(Number);
    const dt = new Date(y, m - 1, 1);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
    }
  }
  return (
    SERVICE_LABELS[key] ||
    key.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

function formatTick(v) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}k`;
  return String(Math.round(v));
}

function useMountAnim(dep) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(false);
    const id = setTimeout(() => setReady(true), 80);
    return () => clearTimeout(id);
  }, [dep]);
  return ready;
}

function normalizeSeries(list, labelKey, valueKey, secondaryKey = null) {
  if (!Array.isArray(list)) return [];
  return list.map((row, i) => {
    const raw =
      row?.[labelKey] ?? row?.service_slug ?? row?.name ?? row?.month ?? `#${i + 1}`;
    return {
      id: row?.id ?? raw ?? `row-${i}`,
      label: formatLabel(raw),
      value: Math.max(0, num(row?.[valueKey] ?? row?.amount ?? row?.total ?? row?.count)),
      secondary: secondaryKey
        ? Math.max(0, num(row?.[secondaryKey] ?? row?.collected ?? 0))
        : 0,
    };
  });
}

function normalizeAssets(payload) {
  const block =
    payload?.asset_analytics && typeof payload.asset_analytics === "object"
      ? payload.asset_analytics
      : null;
  const rawList = Array.isArray(block?.items)
    ? block.items
    : Array.isArray(payload?.assets)
    ? payload.assets
    : Array.isArray(payload?.company_assets)
    ? payload.company_assets
    : [];

  const items = rawList
    .map((row, i) => {
      const name = String(row?.name ?? row?.title ?? row?.asset_name ?? `Asset #${i + 1}`);
      const allocatedCount = Math.max(
        0,
        num(
          row?.allocated_count ??
            row?.allocated_quantity ??
            row?.allocated_units ??
            row?.allocated ??
            row?.in_use ??
            row?.count
        )
      );
      const totalUnits = Math.max(
        0,
        num(row?.total_units ?? row?.total_quantity ?? row?.quantity ?? row?.stock)
      );
      const availableUnits = Math.max(
        0,
        num(
          row?.available_units ??
            row?.available_quantity ??
            (totalUnits > 0 ? totalUnits - allocatedCount : 0)
        )
      );
      const utilizationPercent =
        Math.round(
          num(
            row?.utilization_percent ??
              (totalUnits > 0 ? (allocatedCount / totalUnits) * 100 : 0)
          ) * 10
        ) / 10;
      const needsRestock = Boolean(
        row?.needs_restock ??
          (utilizationPercent >= 80 ||
            (totalUnits > 0 && availableUnits <= 2) ||
            (totalUnits === 0 && allocatedCount > 0))
      );

      return {
        id: row?.id ?? `${name}-${i}`,
        name,
        category: formatLabel(row?.category ?? row?.asset_type ?? "General"),
        allocatedCount,
        totalUnits,
        availableUnits,
        utilizationPercent,
        needsRestock,
      };
    })
    .sort(
      (a, b) =>
        b.allocatedCount - a.allocatedCount || b.utilizationPercent - a.utilizationPercent
    );

  return {
    items,
    summary: {
      trackedAssets: num(block?.summary?.tracked_assets, items.length),
      totalUnits: num(
        block?.summary?.total_units,
        items.reduce((s, x) => s + x.totalUnits, 0)
      ),
      allocatedUnits: num(
        block?.summary?.allocated_units,
        items.reduce((s, x) => s + x.allocatedCount, 0)
      ),
      needsRestockCount: num(
        block?.summary?.needs_restock_count,
        items.filter((x) => x.needsRestock).length
      ),
    },
  };
}

/* ---------- UI Primitives ---------- */

function EmptyBox({ text }) {
  return (
    <div
      className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-4 text-center text-xs opacity-70 min-h-[200px]"
      style={{ borderColor: "var(--gk-border)" }}
    >
      {text}
    </div>
  );
}

function SelectControl({ label, value, onChange, options }) {
  return (
    <label className="flex items-center gap-1.5">
      <span className="text-[10px] font-bold uppercase tracking-wide opacity-55">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border px-2 py-1 text-[11px] font-semibold outline-none cursor-pointer"
        style={{
          borderColor: "var(--gk-border)",
          backgroundColor: "var(--gk-input-bg)",
          color: "var(--gk-text-body)",
        }}
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <h3 className="text-sm sm:text-base font-extrabold leading-tight">{title}</h3>
        {subtitle && <p className="text-[11px] opacity-65 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function KpiCard({ label, value, hint, accent }) {
  return (
    <div
      className="gk-card relative p-3 space-y-0.5 min-w-0 overflow-hidden"
      style={{ borderLeft: accent ? `3px solid ${accent}` : undefined }}
    >
      <span className="block text-[10px] font-bold uppercase tracking-wide opacity-60 truncate">
        {label}
      </span>
      <p className="text-base sm:text-lg font-extrabold tabular-nums truncate leading-tight">
        {value}
      </p>
      {hint && <p className="text-[10px] opacity-55 truncate">{hint}</p>}
    </div>
  );
}

function ChartCard({ children, className = "" }) {
  return (
    <section
      className={`gk-card p-4 flex flex-col gap-3 min-w-0 h-full ${className}`}
    >
      {children}
    </section>
  );
}

/* ---------- Revenue Trend (Compact) ---------- */

function RevenueTrendSection({
  data,
  dateRange,
  metricFilter,
  onDateRangeChange,
  onMetricChange,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const series = useMemo(() => {
    const cfg = DATE_RANGES.find((r) => r.key === dateRange);
    return !cfg || cfg.months === Infinity ? data : data.slice(-cfg.months);
  }, [data, dateRange]);

  const animated = useMountAnim(`${dateRange}-${metricFilter}-${series.length}`);
  const showQuoted = metricFilter !== "collected";
  const showCollected = metricFilter !== "quoted";

  const maxVal = useMemo(() => {
    const peak = Math.max(
      1,
      ...series.map((d) =>
        Math.max(showQuoted ? d.value : 0, showCollected ? d.secondary : 0)
      )
    );
    return peak * 1.1;
  }, [series, showQuoted, showCollected]);

  const active = hoveredIdx != null ? series[hoveredIdx] : null;
  const chartH = 165;
  const minW = Math.max(280, series.length * 42);

  return (
    <ChartCard>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SectionHeader
          title="Revenue & Collections Trend"
          subtitle="Monthly quoted contracts vs. collected payments"
        />

        <div className="flex flex-wrap items-center gap-3 no-print">
          <SelectControl
            label="Period"
            value={dateRange}
            onChange={onDateRangeChange}
            options={DATE_RANGES}
          />
          <SelectControl
            label="Metric"
            value={metricFilter}
            onChange={onMetricChange}
            options={METRIC_FILTERS}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
        <div className="flex items-center gap-3">
          {showQuoted && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: "var(--gk-red)" }}
              />
              Quoted
            </span>
          )}
          {showCollected && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: "var(--gk-black)" }}
              />
              Collected
            </span>
          )}
        </div>

        {active && (
          <div className="tabular-nums flex flex-wrap gap-2.5">
            <span className="opacity-70">{active.label}:</span>
            {showQuoted && (
              <span style={{ color: "var(--gk-red)" }}>
                Quoted {formatKes(active.value)}
              </span>
            )}
            {showCollected && <span>Collected {formatKes(active.secondary)}</span>}
          </div>
        )}
      </div>

      {series.length === 0 ? (
        <EmptyBox text="No revenue activity available yet." />
      ) : (
        <div className="w-full overflow-x-auto">
          <div className="flex gap-2" style={{ minWidth: `${minW}px` }}>
            <div
              className="w-9 shrink-0 flex flex-col justify-between text-right text-[9px] font-semibold opacity-60"
              style={{ height: `${chartH}px` }}
            >
              {[1, 0.75, 0.5, 0.25, 0].map((t) => (
                <span key={t}>{formatTick(maxVal * t)}</span>
              ))}
            </div>

            <div className="flex-1 min-w-0">
              <div
                className="relative flex items-end justify-between gap-1.5 border-b px-1"
                style={{ height: `${chartH}px`, borderColor: "var(--gk-border)" }}
              >
                {[0.25, 0.5, 0.75, 1].map((t) => (
                  <div
                    key={t}
                    className="absolute inset-x-0 border-t border-dashed pointer-events-none"
                    style={{
                      bottom: `${t * 100}%`,
                      borderColor: "var(--gk-border)",
                      opacity: 0.4,
                    }}
                  />
                ))}

                {series.map((item, idx) => {
                  const isHover = hoveredIdx === idx;
                  const barStyle = (val, color) => ({
                    height: animated ? `${Math.max((val / maxVal) * 100, 2)}%` : "0%",
                    minHeight: "3px",
                    backgroundColor: color,
                    transition: `height 0.45s ease ${idx * 0.03}s`,
                    opacity: isHover ? 1 : 0.85,
                  });

                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="relative flex-1 h-full flex items-end justify-center gap-1 cursor-pointer"
                    >
                      {showQuoted && (
                        <div
                          className="w-2.5 sm:w-3.5 rounded-t-sm"
                          style={barStyle(item.value, "var(--gk-red)")}
                        />
                      )}
                      {showCollected && (
                        <div
                          className="w-2.5 sm:w-3.5 rounded-t-sm"
                          style={barStyle(item.secondary, "var(--gk-black)")}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between gap-1.5 pt-1.5">
                {series.map((item, idx) => (
                  <span
                    key={item.id}
                    className="flex-1 text-center text-[9px] font-semibold truncate"
                    style={{
                      color:
                        hoveredIdx === idx ? "var(--gk-red)" : "var(--gk-text-muted)",
                    }}
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </ChartCard>
  );
}

/* ---------- Category Mix ---------- */

function CategoryMixSection({ data }) {
  const [hoveredId, setHoveredId] = useState(null);
  const animated = useMountAnim(data.length);
  const maxVal = useMemo(() => Math.max(1, ...data.map((d) => d.value)), [data]);

  return (
    <ChartCard>
      <SectionHeader
        title="Events by Service Category"
        subtitle="Volume across event services and inquiries"
      />

      {data.length === 0 ? (
        <EmptyBox text="No category metrics available yet." />
      ) : (
        <div className="space-y-3 flex-1 overflow-y-auto max-h-[260px] pr-1">
          {data.map((item, idx) => {
            const pct = Math.min(100, Math.round((item.value / maxVal) * 100));
            const active = hoveredId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="space-y-1 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="truncate">{item.label}</span>
                  <span
                    className="tabular-nums shrink-0"
                    style={{ color: active ? "var(--gk-red)" : undefined }}
                  >
                    {item.value}
                  </span>
                </div>
                <div
                  className="h-2 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: "var(--gk-surface)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: animated ? `${pct}%` : "0%",
                      backgroundColor: active ? "var(--gk-red)" : "var(--gk-black)",
                      transition: `width 0.5s ease ${idx * 0.05}s`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
}

/* ---------- Asset Stock Graph (Fixed & Spread) ---------- */

function AssetStockGraphSection({ assetData }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [restockOnly, setRestockOnly] = useState(false);

  const items = useMemo(() => {
    const list = Array.isArray(assetData?.items) ? assetData.items : [];
    return restockOnly ? list.filter((x) => x.needsRestock) : list;
  }, [assetData, restockOnly]);

  const { summary } = assetData;

  const { maxAlloc, maxAvail, maxTotal } = useMemo(
    () => ({
      maxAlloc: Math.max(1, ...items.map((x) => x.allocatedCount)),
      maxAvail: Math.max(1, ...items.map((x) => x.availableUnits)),
      maxTotal: Math.max(1, ...items.map((x) => x.totalUnits)),
    }),
    [items]
  );

  const active = items.find((x) => x.id === (hoveredId ?? selectedId)) || null;
  const w = 580;
  const h = 225;
  const pad = { top: 22, right: 22, bottom: 34, left: 44 };
  const pw = w - pad.left - pad.right;
  const ph = h - pad.top - pad.bottom;

  // Spread points that would otherwise overlap at 0,0
  const points = useMemo(() => {
    const allZero = items.every((x) => x.allocatedCount === 0 && x.availableUnits === 0);
    return items.map((item, idx) => {
      let cx, cy;
      if (allZero) {
        // Arrange evenly in a gentle arc across the plot when all values are zero
        const frac = items.length > 1 ? idx / (items.length - 1) : 0.5;
        cx = pad.left + (0.12 + frac * 0.76) * pw;
        cy = pad.top + ph * (0.35 + (idx % 2 === 0 ? 0.15 : -0.1));
      } else {
        // Add tiny deterministic jitter when stacked on same coordinates
        const jitterX = (idx % 5) * 10 - 20;
        const jitterY = (idx % 3) * 12 - 12;
        cx = pad.left + ((item.allocatedCount || 0) / maxAlloc) * pw + jitterX;
        cy = pad.top + ph - ((item.availableUnits || 0) / maxAvail) * ph + jitterY;
        cx = Math.max(pad.left + 12, Math.min(pad.left + pw - 12, cx));
        cy = Math.max(pad.top + 12, Math.min(pad.top + ph - 12, cy));
      }
      const r = 6 + Math.sqrt(Math.max(0, (item.totalUnits || 1) / maxTotal)) * 10;
      return { item, cx, cy, r };
    });
  }, [items, maxAlloc, maxAvail, maxTotal, pw, ph, pad.left, pad.top]);

  return (
    <ChartCard>
      <SectionHeader
        title="Asset Stock Graph"
        subtitle="X: allocated · Y: available · Bubble: total pool · Red: restock"
        action={
          <button
            type="button"
            onClick={() => setRestockOnly((p) => !p)}
            className="rounded-md border px-2.5 py-1 text-[11px] font-bold no-print cursor-pointer"
            style={{
              borderColor: restockOnly ? "var(--gk-red)" : "var(--gk-border)",
              backgroundColor: restockOnly ? "var(--gk-red-soft)" : "var(--gk-input-bg)",
              color: restockOnly ? "var(--gk-red)" : "var(--gk-text-body)",
            }}
          >
            {restockOnly ? `Restock (${summary.needsRestockCount})` : "Restock Watch"}
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-2">
        <KpiCard label="Tracked" value={summary.trackedAssets} />
        <KpiCard
          label="Allocated"
          value={
            summary.totalUnits > 0
              ? `${summary.allocatedUnits}/${summary.totalUnits}`
              : summary.allocatedUnits
          }
        />
        <KpiCard
          label="Restock"
          value={summary.needsRestockCount}
          accent={summary.needsRestockCount > 0 ? "var(--gk-red)" : undefined}
        />
      </div>

      {items.length === 0 ? (
        <EmptyBox
          text={
            restockOnly
              ? "No assets flagged for restock."
              : "No company asset stock data available yet."
          }
        />
      ) : (
        <>
          <div
            className="rounded-lg border p-1.5 flex-1"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-surface)",
            }}
          >
            <svg
              viewBox={`0 0 ${w} ${h}`}
              role="img"
              aria-label="Company asset stock bubble graph"
              style={{ width: "100%", height: "auto", maxHeight: "225px", display: "block" }}
            >
              {[0, 0.5, 1].map((t) => (
                <g key={t}>
                  <line
                    x1={pad.left}
                    y1={pad.top + ph - t * ph}
                    x2={pad.left + pw}
                    y2={pad.top + ph - t * ph}
                    stroke="var(--gk-border)"
                    strokeDasharray="3 3"
                    strokeOpacity="0.5"
                  />
                  <line
                    x1={pad.left + t * pw}
                    y1={pad.top}
                    x2={pad.left + t * pw}
                    y2={pad.top + ph}
                    stroke="var(--gk-border)"
                    strokeDasharray="3 3"
                    strokeOpacity="0.35"
                  />
                  <text
                    x={pad.left - 6}
                    y={pad.top + ph - t * ph + 3}
                    textAnchor="end"
                    fontSize="8.5"
                    fill="var(--gk-text-muted)"
                  >
                    {Math.round(maxAvail * t)}
                  </text>
                  <text
                    x={pad.left + t * pw}
                    y={pad.top + ph + 13}
                    textAnchor="middle"
                    fontSize="8.5"
                    fill="var(--gk-text-muted)"
                  >
                    {Math.round(maxAlloc * t)}
                  </text>
                </g>
              ))}

              <line
                x1={pad.left}
                y1={pad.top + ph}
                x2={pad.left + pw}
                y2={pad.top + ph}
                stroke="var(--gk-border)"
              />
              <line
                x1={pad.left}
                y1={pad.top}
                x2={pad.left}
                y2={pad.top + ph}
                stroke="var(--gk-border)"
              />

              <text
                x={pad.left + pw / 2}
                y={h - 3}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="var(--gk-text-body)"
              >
                Allocated Units
              </text>
              <text
                x={11}
                y={pad.top + ph / 2}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="var(--gk-text-body)"
                transform={`rotate(-90 11 ${pad.top + ph / 2})`}
              >
                Available Stock
              </text>

              {points.map(({ item, cx, cy, r }) => {
                const isSel = hoveredId === item.id || selectedId === item.id;
                return (
                  <g
                    key={item.id}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() =>
                      setSelectedId((p) => (p === item.id ? null : item.id))
                    }
                    className="cursor-pointer"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={item.needsRestock ? "var(--gk-red)" : "var(--gk-black)"}
                      fillOpacity={isSel ? 0.95 : 0.72}
                      stroke="#ffffff"
                      strokeWidth={isSel ? 2 : 1}
                    />
                    {/* Show label only when selected/hovered or if few items to avoid clutter */}
                    {(isSel || items.length <= 6) && (
                      <text
                        x={cx}
                        y={cy - r - 3}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight={isSel ? "700" : "600"}
                        fill="var(--gk-text-body)"
                      >
                        {item.name.length > 14
                          ? `${item.name.slice(0, 13)}…`
                          : item.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            className="rounded-md border px-2.5 py-1.5 text-[11px] font-bold flex flex-wrap items-center justify-between gap-2 tabular-nums min-h-[32px]"
            style={{
              borderColor: active?.needsRestock ? "var(--gk-red)" : "var(--gk-border)",
              backgroundColor: "var(--gk-surface)",
            }}
          >
            {active ? (
              <>
                <span className="truncate">
                  {active.name}{" "}
                  <span className="opacity-60 font-semibold">({active.category})</span>
                </span>
                <span className="flex flex-wrap gap-x-2">
                  <span>
                    Alloc <strong>{active.allocatedCount}</strong>
                  </span>
                  <span className="opacity-40">·</span>
                  <span>
                    Avail <strong>{active.availableUnits}</strong>
                  </span>
                  <span className="opacity-40">·</span>
                  <span>
                    Total <strong>{active.totalUnits}</strong>
                  </span>
                  <span className="opacity-40">·</span>
                  <span>
                    Util <strong>{active.utilizationPercent}%</strong>
                  </span>
                </span>
              </>
            ) : (
              <span className="opacity-55 font-semibold">
                Hover or click a bubble to inspect asset stock details
              </span>
            )}
          </div>
        </>
      )}
    </ChartCard>
  );
}

/* ---------- Main ---------- */

export default function AnalyticsView({ analytics }) {
  const [dateRange, setDateRange] = useState("12m");
  const [metricFilter, setMetricFilter] = useState("both");

  const payload = analytics && typeof analytics === "object" ? analytics : {};
  const kpis = payload.kpis && typeof payload.kpis === "object" ? payload.kpis : payload;

  const trendData = useMemo(
    () =>
      normalizeSeries(
        payload.monthly_series ||
          payload.revenue_trend ||
          payload.monthly_revenue ||
          payload.trend ||
          [],
        "month",
        "quoted_amount",
        "collected_amount"
      ),
    [payload]
  );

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

  const assetData = useMemo(() => normalizeAssets(payload), [payload]);

  const totalQuoted = num(kpis.total_quoted ?? kpis.total_quote ?? kpis.gross_value);
  const totalCollected = num(
    kpis.total_collected ?? kpis.amount_paid ?? kpis.collected
  );
  const pendingBalance = Math.max(
    0,
    num(
      kpis.total_outstanding ?? kpis.total_pending ?? kpis.balance_due,
      totalQuoted - totalCollected
    )
  );
  const collectionRate =
    totalQuoted > 0 ? Math.round((totalCollected / totalQuoted) * 100) : 0;

  return (
    <div className="space-y-4 min-w-0 max-w-6xl mx-auto">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold leading-tight">
            Analytics &amp; Collections
          </h2>
          <p className="text-xs opacity-65">
            Revenue, collections, event categories, and asset stock
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="gk-btn gk-btn-secondary px-3 py-1.5 text-xs font-bold shrink-0 no-print"
        >
          Export / Print
        </button>
      </header>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiCard
          label="Total Quoted"
          value={formatKes(totalQuoted)}
          hint="Active & completed contracts"
          accent="var(--gk-red)"
        />
        <KpiCard
          label="Total Collected"
          value={formatKes(totalCollected)}
          hint={`${collectionRate}% collection rate`}
          accent="var(--gk-black)"
        />
        <KpiCard
          label="Pending Balance"
          value={formatKes(pendingBalance)}
          hint="Unpaid installments"
          accent="var(--gk-red)"
        />
        <KpiCard
          label="Tracked Assets"
          value={assetData.summary.trackedAssets}
          hint={`${assetData.summary.needsRestockCount} restock watch`}
          accent="var(--gk-black)"
        />
      </div>

      {/* Compact Trend Chart */}
      <RevenueTrendSection
        data={trendData}
        dateRange={dateRange}
        metricFilter={metricFilter}
        onDateRangeChange={setDateRange}
        onMetricChange={setMetricFilter}
      />

      {/* Strict Equal Split: Category + Asset */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch min-w-0">
        <CategoryMixSection data={categoryData} />
        <AssetStockGraphSection assetData={assetData} />
      </div>
    </div>
  );
}