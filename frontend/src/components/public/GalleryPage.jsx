import { useMemo, useState } from "react";
import {
  resolveItemImage,
  SERVICE_SLUG_OPTIONS,
} from "../admin/catalog/catalogConfig";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import EventCard from "../shared/EventCard";

export default function GalleryPage() {
  const { publicLang } = usePublicLanguage();
  const isSw = publicLang === "sw";
  const { gallery, services, loading, error } = useCatalog();

  const [selectedService, setSelectedService] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);

  const serviceOptions = useMemo(() => {
    const optionsBySlug = new Map(
      SERVICE_SLUG_OPTIONS.map((option) => [option.value, option])
    );
    services.forEach((service) => {
      if (service.slug) {
        optionsBySlug.set(service.slug, {
          value: service.slug,
          label: service.title || service.slug,
        });
      }
    });
    return Array.from(optionsBySlug.values());
  }, [services]);

  const visibleItems =
    selectedService === "all"
      ? gallery
      : gallery.filter((item) => item.service_slug === selectedService);

  const itemCount = visibleItems.length;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 md:py-14 space-y-4 sm:space-y-6 md:space-y-8 min-w-0">
      <header className="space-y-1.5 sm:space-y-2 max-w-2xl min-w-0">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight break-words">
          {isSw
            ? "Picha na Video za Huduma Zetu"
            : "Moments & Setups From Recent Events"}
        </h1>
        <p className="text-[11px] sm:text-sm opacity-75 leading-snug break-words">
          {isSw
            ? "Tazama maandalizi ya chakula, mapambo ya meza, na huduma za hafla mbalimbali."
            : "Explore real buffet presentations, live grill stations, and on-site hospitality setups."}
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
        <select
          value={selectedService}
          onChange={(event) => setSelectedService(event.target.value)}
          aria-label={
            isSw ? "Chuja picha kwa huduma" : "Filter gallery by service"
          }
          className="flex-1 sm:flex-none min-w-0 sm:max-w-xs rounded-xl border px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 text-[11px] sm:text-sm outline-none"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <option value="all">
            {isSw ? "Picha na Video Zote" : "All Media"}
          </option>
          {serviceOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <span
          className="text-[10px] sm:text-xs font-bold tabular-nums shrink-0 px-1.5 sm:px-2 py-1 rounded-md"
          style={{
            color: "var(--gk-text-muted)",
            backgroundColor: "var(--gk-surface)",
          }}
          aria-live="polite"
        >
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      {loading ? (
        <p role="status" className="text-[11px] sm:text-sm">
          {isSw ? "Inapakia..." : "Loading gallery..."}
        </p>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border p-3.5 sm:p-5 text-[11px] sm:text-sm font-semibold break-words"
          style={{
            borderColor: "var(--gk-red)",
            backgroundColor: "var(--gk-red-soft)",
          }}
        >
          {error}
        </div>
      ) : visibleItems.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-6 sm:p-10 text-center text-[11px] sm:text-sm opacity-75 break-words"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {isSw
            ? "Picha na video za matukio zitaongezwa hivi karibuni."
            : "Event photos and videos will be published here soon."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 min-w-0">
          {visibleItems.map((photo) => {
            const imageUrl = resolveItemImage(photo);
            const hasVideo = Boolean(photo.resolved_video_url);
            const hasImage = Boolean(imageUrl);
            const caption = [
              photo.caption,
              photo.location,
              photo.event_date,
              hasVideo ? "Video" : "",
            ]
              .filter(Boolean)
              .join(" • ");

            return (
              <div key={photo.id} className="min-w-0 h-full [&>*]:h-full">
                <EventCard
                  id={photo.id}
                  title={photo.title}
                  caption={caption}
                  imageUrl={hasImage ? imageUrl : ""}
                  videoUrl={photo.resolved_video_url}
                  variant="gallery"
                  onSelect={() => setSelectedItem(photo)}
                />
              </div>
            );
          })}
        </div>
      )}

      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="gk-card max-w-3xl w-full overflow-hidden space-y-3 sm:space-y-4 p-2.5 sm:p-6 min-w-0"
          >
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-lg font-extrabold break-words">
                  {selectedItem.title}
                </h3>
                {selectedItem.caption && (
                  <p className="text-[10px] sm:text-xs opacity-75 mt-0.5 break-words">
                    {selectedItem.caption}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="gk-btn gk-btn-sm gk-btn-black shrink-0 cursor-pointer"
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
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
              ) : resolveItemImage(selectedItem) ? (
                <img
                  src={resolveItemImage(selectedItem)}
                  alt={selectedItem.title}
                  className="w-full max-h-[70vh] object-contain mx-auto"
                  loading="lazy"
                />
              ) : (
                <p className="p-6 sm:p-8 text-center text-[11px] sm:text-sm text-white">
                  {isSw ? "Hakuna picha inayopatikana." : "No image available."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}