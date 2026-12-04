import { useMemo, useState } from "react";
import LoadingSpinner from "../shared/LoadingSpinner";
import EventCard from "../shared/EventCard";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import { resolveItemImage } from "../admin/catalog/catalogConfig";

const COPY = {
  en: {
    eyebrow: "OUR MENUS",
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
    eyebrow: "MENYU ZETU",
    title: "Menyu Maalum",
    description:
      "Tazama chaguo zetu za menyu au tuombe tukuandalie menyu ya tukio lako.",
    searchPlaceholder: "Tafuta vyakula...",
    loading: "Inapakia menyu...",
    error: "Imeshindwa kupakia menyu kwa sasa.",
    emptyTitle: "Hakuna menyu zilizopatikana",
    emptyBody: "Jaribu utafutaji mwingine au wasiliana nasi kuhusu menyu maalum.",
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
    <section className="space-y-8 py-8">
      <header className="space-y-3">
        <p className="text-xs font-extrabold tracking-widest uppercase opacity-75">{t.eyebrow}</p>
        <h1 className="text-2xl font-black tracking-tight md:text-3xl">{t.title}</h1>
        <p className="max-w-2xl text-sm opacity-85 md:text-base">{t.description}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => onBookInquiry?.(t.title, { customMenu: true })}
            className="gk-btn gk-btn-red cursor-pointer px-5 py-3 text-sm"
          >
            {t.requestMenu}
          </button>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none sm:w-64"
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
        <div role="alert" className="rounded-xl border p-4 text-sm font-semibold" style={{ borderColor: "var(--gk-border)" }}>
          {error || t.error}
        </div>
      ) : visibleMenus.length === 0 ? (
        <div
          className="space-y-2 rounded-2xl border p-8 text-center"
          style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
        >
          <h2 className="text-lg font-extrabold">{t.emptyTitle}</h2>
          <p className="text-sm opacity-80">{t.emptyBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMenus.map((item) => (
            <EventCard
              key={item.id ?? item.name}
              id={item.id ?? item.name}
              title={item.name}
              caption={item.description}
              imageUrl={resolveItemImage(item)}
              county={[item.serving_info, item.dietary_notes].filter(Boolean).join(" • ")}
              price={item.price_kes ?? null}
              bookLabel={t.bookMenu}
              onBook={() => onBookInquiry?.(item.name)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
