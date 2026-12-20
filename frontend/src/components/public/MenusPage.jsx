import { useMemo, useState } from "react";
import LoadingSpinner from "../shared/LoadingSpinner";
import EventCard from "../shared/EventCard";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import { resolveItemImage } from "../admin/catalog/catalogConfig";

const COPY = {
  en: {
    title: "Signature Menus",
    description:
      "Explore our menu selections, or ask us to tailor a menu for your event.",
    searchPlaceholder: "Search menu items...",
    loading: "Loading menus...",
    error: "Unable to load menus right now.",
    emptyTitle: "No menu items found",
    emptyBody: "Try a different search, or contact us about a custom menu.",
    requestMenu: "Request a Custom Menu",
    bookMenu: "Ask About This Menu",
  },
  sw: {
    title: "Menyu Maalum",
    description:
      "Tazama chaguo zetu za menyu au tuombe tukuandalie menyu ya tukio lako.",
    searchPlaceholder: "Tafuta vyakula...",
    loading: "Inapakia menyu...",
    error: "Imeshindwa kupakia menyu kwa sasa.",
    emptyTitle: "Hakuna menyu zilizopatikana",
    emptyBody:
      "Jaribu utafutaji mwingine au wasiliana nasi kuhusu menyu maalum.",
    requestMenu: "Omba Menyu Maalum",
    bookMenu: "Uliza Kuhusu Menyu Hii",
  },
};

export default function MenusPage({ onBookInquiry }) {
  const { language } = usePublicLanguage();
  const t = COPY[language] || COPY.en;
  const { menus, loading, error } = useCatalog();
  const [searchQuery, setSearchQuery] = useState("");

  const visibleMenus = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menus.filter((item) => {
      if (item.is_available === false) return false;
      if (!query) return true;
      return [item.name, item.description, item.serving_info, item.dietary_notes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [menus, searchQuery]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 md:py-14 space-y-4 sm:space-y-6 md:space-y-8 min-w-0">
      <header className="space-y-2 sm:space-y-3 min-w-0">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight break-words">
          {t.title}
        </h1>
        <p className="max-w-2xl text-[11px] sm:text-sm md:text-base opacity-85 leading-snug break-words">
          {t.description}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={() => onBookInquiry?.(t.title, { customMenu: true })}
            className="gk-btn gk-btn-red cursor-pointer px-3 sm:px-5 py-2 sm:py-3 text-[11px] sm:text-sm w-full sm:w-auto"
          >
            {t.requestMenu}
          </button>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full rounded-xl border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-sm outline-none sm:w-64"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </div>
      </header>

      {loading ? (
        <LoadingSpinner label={t.loading} />
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border p-3.5 sm:p-4 text-[11px] sm:text-sm font-semibold break-words"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {error || t.error}
        </div>
      ) : visibleMenus.length === 0 ? (
        <div
          className="space-y-1.5 sm:space-y-2 rounded-2xl border p-5 sm:p-8 text-center"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <h2 className="text-base sm:text-lg font-extrabold break-words">
            {t.emptyTitle}
          </h2>
          <p className="text-[11px] sm:text-sm opacity-80 break-words">
            {t.emptyBody}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 min-w-0">
          {visibleMenus.map((item) => (
            <div
              key={item.id ?? item.name}
              className="min-w-0 h-full [&>*]:h-full"
            >
              <EventCard
                id={item.id ?? item.name}
                title={item.name}
                caption={item.description}
                imageUrl={resolveItemImage(item)}
                county={[item.serving_info, item.dietary_notes]
                  .filter(Boolean)
                  .join(" • ")}
                price={item.price_kes ?? null}
                bookLabel={t.bookMenu}
                onBook={() => onBookInquiry?.(item.name)}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}