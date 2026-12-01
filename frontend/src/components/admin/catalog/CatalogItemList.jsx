import { formatKes } from "../../../utils/formatters";
import LoadingSpinner from "../../shared/LoadingSpinner";
import { INPUT_STYLE } from "./catalogConfig";

export default function CatalogItemList({
  activeTab,
  currentTab,
  items,
  searchQuery,
  loading,
  onSearchChange,
  onEdit,
  onDelete,
}) {
  const filtered = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const text = `${item.name || ""} ${item.title || ""} ${
      item.subtitle || ""
    } ${item.category || ""} ${item.location || ""} ${
      item.author || ""
    }`.toLowerCase();
    return text.includes(q);
  });

  return (
    <section className="lg:col-span-7 space-y-4">
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={`Search ${currentTab.label.toLowerCase()}...`}
        className="w-full rounded-xl border px-4 py-2.5 text-sm"
        style={INPUT_STYLE}
      />

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <div
          className="gk-card p-8 text-center text-sm border border-dashed opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          No items found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const thumb = item.image_url || item.image || "";
            const summaryText =
              item.excerpt ||
              item.summary ||
              item.overview ||
              item.subtitle ||
              item.description ||
              item.caption;

            return (
              <article
                key={item.id}
                className="gk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  {thumb && (
                    <img
                      src={thumb}
                      alt={item.name || item.title}
                      className="w-16 h-16 rounded-lg object-cover shrink-0 border"
                      style={{ borderColor: "var(--gk-border)" }}
                    />
                  )}

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-extrabold text-base truncate">
                        {item.name || item.title}
                      </h4>
                      {item.is_featured && (
                        <span className="gk-badge-red">Featured</span>
                      )}
                      {item.category && (
                        <span className="gk-badge-black">{item.category}</span>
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
                        <p className="text-xs opacity-80 pt-0.5">
                          {[item.serving_info, item.dietary_notes]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}

                    {activeTab === "services" && (
                      <div className="text-xs opacity-80 space-y-0.5 pt-0.5">
                        {item.pricing_summary && (
                          <p className="font-bold">{item.pricing_summary}</p>
                        )}
                        {item.where && <p>{item.where}</p>}
                      </div>
                    )}

                    {activeTab === "gallery" && item.location && (
                      <p className="text-xs opacity-75 pt-0.5">{item.location}</p>
                    )}

                    {activeTab === "blog" && item.author && (
                      <p className="text-xs opacity-75 pt-0.5">
                        By {item.author}
                      </p>
                    )}

                    {item.price_kes !== undefined && item.price_kes !== null && (
                      <p
                        className="text-sm font-extrabold tabular-nums pt-0.5"
                        style={{ color: "var(--gk-red)" }}
                      >
                        {formatKes(item.price_kes)}
                        {item.per_guest ? " / guest" : ""}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="gk-btn gk-btn-black text-xs py-1.5 px-3"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="gk-btn gk-btn-red text-xs py-1.5 px-3"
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
