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

      <select
        value={selectedService}
        onChange={(event) => setSelectedService(event.target.value)}
        aria-label={isSw ? "Chuja picha kwa huduma" : "Filter gallery by service"}
        className="w-full max-w-xs rounded-xl border px-3.5 py-2.5 text-sm outline-none"
        style={{
          borderColor: "var(--gk-border)",
          backgroundColor: "var(--gk-white)",
        }}
      >
        <option value="all">{isSw ? "Picha Zote" : "All Photos"}</option>
        {serviceOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {loading ? (
        <p role="status">{isSw ? "Inapakia..." : "Loading gallery..."}</p>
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
            const caption = [
              photo.caption,
              photo.location,
              photo.event_date,
              hasVideo ? "Video" : "",
            ]
              .filter(Boolean)
              .join(" • ");

            return (
              <EventCard
                key={photo.id}
                id={photo.id}
                title={photo.title}
                caption={caption}
                imageUrl={hasImage ? imageUrl : ""}
                videoUrl={photo.resolved_video_url}
                videoAutoPlay={false}
                variant="gallery"
                onSelect={() => setSelectedItem(photo)}
              />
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
              ) : resolveItemImage(selectedItem) ? (
                <img
                  src={resolveItemImage(selectedItem)}
                  alt={selectedItem.title}
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
              ) : (
                <p className="p-8 text-center text-sm text-white">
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