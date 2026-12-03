import { formatKes } from "../../../utils/formatters";
import LoadingSpinner from "../../shared/LoadingSpinner";
import {
  GALLERY_CATEGORY_OPTIONS,
  INPUT_STYLE,
  MENU_CATEGORY_OPTIONS,
  resolveItemImage,
  SERVICE_SLUG_OPTIONS,
} from "./catalogConfig";

const CATEGORY_LABELS = new Map(
  [
    ...GALLERY_CATEGORY_OPTIONS,
    ...MENU_CATEGORY_OPTIONS,
    ...SERVICE_SLUG_OPTIONS,
  ].map((option) => [option.value, option.label])
);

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
  onDelete,
}) {
  const query = searchQuery.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (!query) return true;
    const text = `${item.name || ""} ${item.title || ""} ${
      item.subtitle || ""
    } ${item.service_slug || ""} ${item.slug || ""} ${item.category || ""} ${
      item.location || ""
    } ${item.author || ""}`.toLowerCase();
    return text.includes(query);
  });

  return (
    <section className="space-y-4">
      <div
        className="rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{
          borderColor: "var(--gk-border)",
          backgroundColor: "var(--gk-white)",
        }}
      >
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search ${currentTab.label.toLowerCase()}...`}
          aria-label={`Search ${currentTab.label.toLowerCase()}`}
          className="w-full rounded-xl border px-3.5 py-2 text-sm"
          style={INPUT_STYLE}
        />
        <button
          type="button"
          onClick={onRetry}
          disabled={loading}
          className="rounded-xl border px-3.5 py-2 text-xs font-extrabold shrink-0 disabled:opacity-60"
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
          className="rounded-2xl border p-6 space-y-3"
          style={{
            borderColor: "var(--gk-red)",
            backgroundColor: "var(--gk-red-soft)",
          }}
        >
          <p className="text-sm font-semibold">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="gk-btn gk-btn-red text-xs py-2 px-4 rounded-xl"
          >
            Try Again
          </button>
        </div>
      ) : loading ? (
        <div
          className="rounded-2xl border p-8"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <LoadingSpinner />
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-10 text-center"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <p className="text-sm font-bold opacity-75">
            {query ? "No matching items." : "No items found."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {filtered.map((item) => {
            const title = item.name || item.title || "Untitled item";
            const thumb = resolveItemImage(item);
            const summaryText =
              item.excerpt ||
              item.summary ||
              item.overview ||
              item.subtitle ||
              item.description ||
              item.caption;
            const categoryLabel =
              item.category_label ||
              (activeTab === "menus" && item.category === item.service_slug
                ? ""
                : CATEGORY_LABELS.get(item.category) || item.category);
            const isInactive =
              ["packages", "services", "categories"].includes(activeTab) &&
              item.is_active === false;

            return (
              <article
                key={item.id}
                className="rounded-2xl border p-4 flex flex-col gap-3"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-white)",
                }}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt=""
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border"
                      style={{ borderColor: "var(--gk-border)" }}
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-16 h-16 rounded-xl shrink-0 border flex items-center justify-center text-[10px] font-bold uppercase opacity-50"
                      style={{
                        borderColor: "var(--gk-border)",
                        backgroundColor: "var(--gk-surface)",
                      }}
                    >
                      No Photo
                    </div>
                  )}

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-sm sm:text-base break-words">
                        {title}
                      </h3>
                      {item.is_featured && (
                        <span className="gk-badge-red">Featured</span>
                      )}
                      {categoryLabel && (
                        <span className="gk-badge-black">{categoryLabel}</span>
                      )}
                      {isInactive && (
                        <span className="gk-badge-red">Inactive</span>
                      )}
                      {activeTab === "blog" && (
                        <span
                          className={
                            item.is_published !== false
                              ? "gk-badge-black"
                              : "gk-badge-red"
                          }
                        >
                          {item.is_published !== false ? "Published" : "Draft"}
                        </span>
                      )}
                      {activeTab === "menus" && item.is_available === false && (
                        <span className="gk-badge-red">Unavailable</span>
                      )}
                    </div>

                    {summaryText && (
                      <p className="text-xs opacity-75 line-clamp-2">
                        {summaryText}
                      </p>
                    )}

                    {activeTab === "menus" &&
                      (item.serving_info || item.dietary_notes) && (
                        <p className="text-xs opacity-80">
                          {[item.serving_info, item.dietary_notes]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}

                    {activeTab === "services" &&
                      (item.pricing_summary || item.where) && (
                        <p className="text-xs opacity-80">
                          {[item.pricing_summary, item.where]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}

                    {activeTab === "gallery" && item.location && (
                      <p className="text-xs opacity-75">{item.location}</p>
                    )}

                    {activeTab === "blog" && item.author && (
                      <p className="text-xs opacity-75">By {item.author}</p>
                    )}

                    {item.price_kes !== undefined && item.price_kes !== null && (
                      <p
                        className="text-sm font-extrabold tabular-nums"
                        style={{ color: "var(--gk-red)" }}
                      >
                        {formatKes(item.price_kes)}
                        {item.per_guest ? " / guest" : ""}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit ${title}`}
                    className="gk-btn gk-btn-black text-xs py-1.5 px-3.5 rounded-lg"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete ${title}`}
                    className="gk-btn gk-btn-red text-xs py-1.5 px-3.5 rounded-lg"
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
