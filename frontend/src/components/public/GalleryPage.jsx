import { useEffect, useState } from "react";
import { fetchCatalogItems } from "../components/admin/catalog/catalogApi";
import {
  extractListPayload,
  resolveItemImage,
  SERVICE_SLUG_OPTIONS,
} from "../components/admin/catalog/catalogConfig";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import { usePublicLanguage } from "../context/PublicLanguageContext";

const SERVICE_LABELS = new Map(
  SERVICE_SLUG_OPTIONS.map((opt) => [opt.value, opt.label])
);

export default function GalleryPage() {
  const { publicLang } = usePublicLanguage();
  const isSw = publicLang === "sw";

  const [items, setItems] = useState([]);
  const [selectedService, setSelectedService] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchCatalogItems("gallery")
      .then((data) => {
        if (!active) return;
        const activeItems = extractListPayload(data).filter(
          (item) =>
            item.is_active !== false &&
            Boolean(resolveItemImage(item) || item.resolved_video_url)
        );
        setItems(activeItems);
      })
      .catch(() => {
        if (!active) return;
        setError(
          isSw
            ? "Imeshindwa kupakia picha za matukio kwa sasa."
            : "Unable to load gallery items right now."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isSw]);

  const visibleItems =
    selectedService === "all"
      ? items
      : items.filter((item) => item.service_slug === selectedService);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <header className="space-y-2 max-w-2xl">
        <span className="gk-badge-red">
          {isSw ? "Matukio Yetu" : "Event Showcase"}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {isSw
            ? "Picha na Video za Huduma Zetu"
            : "Moments & Setups From Recent Events"}
        </h1>
        <p className="text-sm opacity-75">
          {isSw
            ? "Tazama maandalizi ya chakula, mapambo ya meza, na huduma za hafla mbalimbali."
            : "Explore real buffet presentations, live grill stations, and on-site hospitality setups."}
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedService("all")}
          className={`gk-btn text-xs py-2 px-3.5 ${
            selectedService === "all" ? "gk-btn-red" : "gk-btn-black"
          }`}
        >
          {isSw ? "Picha Zote" : "All Photos"}
        </button>
        {SERVICE_SLUG_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setSelectedService(opt.value)}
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
      ) : visibleItems.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-10 text-center text-sm opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {isSw
            ? "Picha na video za matukio zitaongezwa hivi karibuni."
            : "Event photos and videos will be published here soon."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleItems.map((photo) => {
            const imageUrl = resolveItemImage(photo);
            const hasVideo = Boolean(photo.resolved_video_url);
            const hasImage = Boolean(imageUrl);
            const serviceLabel =
              SERVICE_LABELS.get(photo.service_slug) || photo.service_slug;

            return (
              <article
                key={photo.id}
                onClick={() => setSelectedItem(photo)}
                className="gk-card overflow-hidden cursor-pointer group flex flex-col"
              >
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden"
                  style={{ backgroundColor: "var(--gk-surface)" }}
                >
                  {hasVideo ? (
                    <video
                      src={photo.resolved_video_url}
                      poster={hasImage ? imageUrl : undefined}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      onMouseEnter={(e) =>
                        e.currentTarget.play().catch(() => {})
                      }
                      onMouseLeave={(e) => {
                        e.currentTarget.pause();
                        e.currentTarget.currentTime = 0;
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}

                  {hasVideo && (
                    <span className="gk-badge-black absolute top-3 right-3">
                      {isSw ? "Video" : "Video"}
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-1 flex-1">
                  <h2 className="font-extrabold text-base leading-snug">
                    {photo.title}
                  </h2>
                  {photo.caption && (
                    <p className="text-xs opacity-75 line-clamp-2">
                      {photo.caption}
                    </p>
                  )}
                  {(serviceLabel || photo.location || photo.event_date) && (
                    <p className="text-[11px] font-semibold opacity-70 pt-1">
                      {[serviceLabel, photo.location, photo.event_date]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="gk-card max-w-3xl w-full overflow-hidden space-y-4 p-4 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold">{selectedItem.title}</h3>
                {selectedItem.caption && (
                  <p className="text-xs opacity-75 mt-0.5">
                    {selectedItem.caption}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="gk-btn gk-btn-black text-xs py-1.5 px-3"
              >
                {isSw ? "Funga" : "Close"}
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-black">
              {selectedItem.resolved_video_url ? (
                <video
                  src={selectedItem.resolved_video_url}
                  poster={resolveItemImage(selectedItem) || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
              ) : (
                <img
                  src={resolveItemImage(selectedItem)}
                  alt={selectedItem.title}
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}