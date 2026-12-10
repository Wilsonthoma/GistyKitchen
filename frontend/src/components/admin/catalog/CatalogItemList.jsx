import { formatKes } from "../../../utils/formatters";
import LoadingSpinner from "../../shared/LoadingSpinner";
import {
  INPUT_STYLE,
  MENU_CATEGORY_OPTIONS,
  resolveItemImage,
  resolveItemVideo,
  SERVICE_SLUG_OPTIONS,
} from "./catalogConfig";

const CATEGORY_LABELS = new Map(
  [...SERVICE_SLUG_OPTIONS, ...MENU_CATEGORY_OPTIONS].map((opt) => [
    opt.value,
    opt.label,
  ])
);

const STATUS_TABS = new Set(["packages", "services", "gallery", "blog"]);

export default function CatalogItemList({
  activeTab,
  currentTab,
  items,
  searchQuery,
  loading,
  error,
  onSearchChange,
  onRetry,
  onEdit,
  onEditPricing,
  onDelete,
}) {
  const query = searchQuery.trim().toLowerCase();
  const filtered = query
    ? items.filter((item) =>
        [
          item.name,
          item.title,
          item.subtitle,
          item.summary,
          item.content,
          item.service_slug,
          item.slug,
          item.location,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query)
      )
    : items;

  const searchPlaceholder = `Search ${currentTab.label.toLowerCase()}...`;

  return (
    <section className="space-y-3 sm:space-y-4 min-w-0">
      <div
        className="rounded-2xl border p-2.5 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 min-w-0"
        style={{
          borderColor: "var(--gk-border)",
          backgroundColor: "var(--gk-white)",
        }}
      >
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full min-w-0 rounded-xl border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-sm"
          style={INPUT_STYLE}
        />
        <button
          type="button"
          onClick={onRetry}
          disabled={loading}
          className="rounded-xl border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold shrink-0 cursor-pointer disabled:opacity-60 w-full sm:w-auto"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-surface)",
          }}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border p-3.5 sm:p-6 min-w-0"
          style={{
            borderColor: "var(--gk-red)",
            backgroundColor: "var(--gk-red-soft)",
          }}
        >
          <p className="text-[11px] sm:text-sm font-semibold break-words">
            {error}
          </p>
        </div>
      ) : loading ? (
        <div
          className="rounded-2xl border p-5 sm:p-8"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <LoadingSpinner />
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-6 sm:p-10 text-center"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <p className="text-[11px] sm:text-sm font-bold opacity-75">
            {query ? "No matching items." : "No items found."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3 min-w-0">
          {filtered.map((item) => {
            const title = item.name || item.title || "Untitled item";
            const thumb = resolveItemImage(item);
            const videoThumb = resolveItemVideo(item);
            const summaryText =
              item.excerpt ||
              item.summary ||
              item.overview ||
              item.subtitle ||
              item.description ||
              item.caption;
            const categoryKey = String(item.service_slug || item.slug || "");
            const badgeLabel =
              CATEGORY_LABELS.get(categoryKey) ||
              categoryKey
                .replace(/-/g, " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase());
            const isInactive =
              STATUS_TABS.has(activeTab) && item.is_active === false;
            const isUnavailable =
              activeTab === "menus" && item.is_available === false;
            const metaText =
              activeTab === "menus"
                ? [item.serving_info, item.dietary_notes]
                    .filter(Boolean)
                    .join(" • ")
                : activeTab === "services"
                ? [item.pricing_summary, item.who_for]
                    .filter(Boolean)
                    .join(" • ")
                : activeTab === "gallery"
                ? item.location || ""
                : "";
            const hasPrice =
              item.price_kes !== undefined &&
              item.price_kes !== null &&
              item.price_kes !== "";

            return (
              <article
                key={item.id}
                className="flex min-w-0 flex-col gap-2 sm:gap-2.5 rounded-2xl border p-2 sm:p-3.5"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-white)",
                }}
              >
                <div className="flex min-w-0 flex-col sm:flex-row items-start gap-2 sm:gap-3">
                  {videoThumb ? (
                    <video
                      src={videoThumb}
                      poster={thumb || undefined}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-lg sm:rounded-xl border object-cover"
                      style={{ borderColor: "var(--gk-border)" }}
                    />
                  ) : thumb ? (
                    <img
                      src={thumb}
                      alt={title}
                      className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-lg sm:rounded-xl border object-cover"
                      style={{ borderColor: "var(--gk-border)" }}
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-lg sm:rounded-xl border text-[9px] sm:text-[10px] font-bold uppercase opacity-50"
                      style={{
                        borderColor: "var(--gk-border)",
                        backgroundColor: "var(--gk-surface)",
                      }}
                    >
                      No Media
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1 sm:space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1 sm:gap-2 min-w-0">
                      <h3 className="font-extrabold text-xs sm:text-base break-words line-clamp-2">
                        {title}
                      </h3>
                      {item.is_featured && (
                        <span className="gk-badge-red text-[9px] sm:text-xs">
                          Featured
                        </span>
                      )}
                      {activeTab === "blog" && (
                        <span
                          className={`text-[9px] sm:text-xs ${
                            isInactive ? "gk-badge-red" : "gk-badge-black"
                          }`}
                        >
                          {isInactive ? "Draft" : "Published"}
                        </span>
                      )}
                      {badgeLabel && (
                        <span className="gk-badge-black text-[9px] sm:text-xs max-w-full truncate">
                          {badgeLabel}
                        </span>
                      )}
                      {isInactive && activeTab !== "blog" && (
                        <span className="gk-badge-red text-[9px] sm:text-xs">
                          Inactive
                        </span>
                      )}
                      {isUnavailable && (
                        <span className="gk-badge-red text-[9px] sm:text-xs">
                          Unavailable
                        </span>
                      )}
                    </div>

                    {summaryText && (
                      <p className="line-clamp-2 break-words text-[10px] sm:text-xs opacity-75">
                        {summaryText}
                      </p>
                    )}

                    {metaText && (
                      <p className="break-words text-[10px] sm:text-xs opacity-80">
                        {metaText}
                      </p>
                    )}

                    {hasPrice && (
                      <p
                        className="text-xs sm:text-sm font-extrabold tabular-nums break-words"
                        style={{ color: "var(--gk-red)" }}
                      >
                        {formatKes(item.price_kes)}
                        {item.per_guest ? " / guest" : ""}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-auto grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-1.5 sm:gap-2 min-w-0">
                  {activeTab === "packages" && (
                    <button
                      type="button"
                      onClick={() => onEditPricing(item)}
                      aria-label={`Edit pricing for ${title}`}
                      className="gk-btn gk-btn-surface text-[10px] sm:text-xs py-1.5 px-2 sm:px-3.5 rounded-lg cursor-pointer min-w-0 break-words"
                    >
                      Edit Pricing
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit ${title}`}
                    className="gk-btn gk-btn-black text-[10px] sm:text-xs py-1.5 px-2 sm:px-3.5 rounded-lg cursor-pointer min-w-0 break-words"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete ${title}`}
                    className={`gk-btn gk-btn-red text-[10px] sm:text-xs py-1.5 px-2 sm:px-3.5 rounded-lg cursor-pointer min-w-0 break-words ${
                      activeTab === "packages"
                        ? "col-span-2 sm:col-span-1"
                        : "col-span-2 sm:col-span-1"
                    }`}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}