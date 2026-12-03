import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchCatalogItems } from "../components/admin/catalog/catalogApi";
import {
  extractListPayload,
  resolveItemImage,
  SERVICE_SLUG_OPTIONS,
} from "../components/admin/catalog/catalogConfig";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import { usePublicLanguage } from "../context/PublicLanguageContext";
import { formatKes } from "../utils/formatters";

const SERVICE_LABELS = new Map(
  SERVICE_SLUG_OPTIONS.map((opt) => [opt.value, opt.label])
);

export default function MenusPage() {
  const { publicLang } = usePublicLanguage();
  const isSw = publicLang === "sw";

  const [searchParams, setSearchParams] = useSearchParams();
  const initialService = searchParams.get("service") || "all";

  const [menus, setMenus] = useState([]);
  const [selectedService, setSelectedService] = useState(initialService);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchCatalogItems("menus")
      .then((data) => {
        if (!active) return;
        const available = extractListPayload(data).filter(
          (item) => item.is_available !== false
        );
        setMenus(available);
      })
      .catch(() => {
        if (!active) return;
        setError(
          isSw
            ? "Imeshindwa kupakia menyu kwa sasa."
            : "Unable to load menu items right now."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isSw]);

  const handleSelectService = (slug) => {
    setSelectedService(slug);
    if (slug === "all") {
      searchParams.delete("service");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ service: slug }, { replace: true });
    }
  };

  const filteredMenus =
    selectedService === "all"
      ? menus
      : menus.filter((item) => item.service_slug === selectedService);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <header className="space-y-2 max-w-2xl">
        <span className="gk-badge-red">
          {isSw ? "Menyu Yetu" : "Culinary Menu"}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {isSw ? "Menyu na Vyakula" : "Menu Items & Dishes"}
        </h1>
        <p className="text-sm opacity-75">
          {isSw
            ? "Chagua vyakula kulingana na aina ya huduma, upakuaji, na mahitaji maalum."
            : "Browse dishes by event service, serving style, and dietary notes."}
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleSelectService("all")}
          className={`gk-btn text-xs py-2 px-3.5 ${
            selectedService === "all" ? "gk-btn-red" : "gk-btn-black"
          }`}
        >
          {isSw ? "Menyu Zote" : "All Menus"}
        </button>
        {SERVICE_SLUG_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => handleSelectService(opt.value)}
            className={`gk-btn text-xs py-2 px-3.5 ${
              selectedService === opt.value ? "gk-btn-red" : "gk-btn-black"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border p-5 text-sm font-semibold"
          style={{
            borderColor: "var(--gk-red)",
            backgroundColor: "var(--gk-red-soft)",
          }}
        >
          {error}
        </div>
      ) : filteredMenus.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-10 text-center text-sm opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {isSw
            ? "Hakuna vyakula vinavyolingana na chaguo hili."
            : "No menu items match this filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMenus.map((dish) => {
            const imageUrl = resolveItemImage(dish);
            const serviceLabel =
              SERVICE_LABELS.get(dish.service_slug) || dish.service_slug;

            return (
              <article
                key={dish.id}
                className="gk-card overflow-hidden group flex flex-col"
              >
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden"
                  style={{ backgroundColor: "var(--gk-surface)" }}
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={dish.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-xs font-bold uppercase opacity-50">
                      {isSw ? "Hakuna Picha" : "No Image"}
                    </div>
                  )}

                  {serviceLabel && (
                    <span className="gk-badge-black absolute top-3 right-3">
                      {serviceLabel}
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-1.5 flex-1 flex flex-col">
                  <h2 className="font-extrabold text-base leading-snug">
                    {dish.name}
                  </h2>

                  {dish.description && (
                    <p className="text-xs opacity-75 line-clamp-2">
                      {dish.description}
                    </p>
                  )}

                  <p className="text-xs opacity-75">
                    {[dish.serving_info, dish.dietary_notes]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>

                  {dish.price_kes !== undefined && dish.price_kes !== null && (
                    <p
                      className="mt-auto pt-2 text-sm font-extrabold tabular-nums"
                      style={{ color: "var(--gk-red)" }}
                    >
                      {formatKes(dish.price_kes)}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}