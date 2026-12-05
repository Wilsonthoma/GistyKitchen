import { useState } from "react";
import { usePublicLanguage } from "../../../context/PublicLanguageContext";

export default function GallerySection({ items = [] }) {
  const { publicLang } = usePublicLanguage();
  const isSw = publicLang === "sw";
  const [selectedItem, setSelectedItem] = useState(null);

  const mediaItems = (Array.isArray(items) ? items : []).filter(
    (item) => Boolean(item?.resolved_image_url || item?.resolved_video_url)
  );

  return (
    <section id="gallery" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2 max-w-2xl">
        <span className="gk-badge-red">
          {isSw ? "Matukio Yetu" : "Event Showcase"}
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {isSw
            ? "Picha na Video za Huduma Zetu"
            : "Moments & Setups From Recent Events"}
        </h2>
        <p className="text-sm opacity-75">
          {isSw
            ? "Tazama maandalizi ya chakula, mapambo ya meza, na huduma za hafla mbalimbali."
            : "Explore real buffet presentations, live grill stations, and on-site hospitality setups."}
        </p>
      </div>

      {mediaItems.length === 0 ? (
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
          {mediaItems.map((item) => {
            const hasVideo = Boolean(item.resolved_video_url);
            const hasImage = Boolean(item.resolved_image_url);

            return (
              <article
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="gk-card overflow-hidden cursor-pointer group flex flex-col"
              >
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden"
                  style={{ backgroundColor: "var(--gk-surface)" }}
                >
                  {hasVideo ? (
                    <video
                      src={item.resolved_video_url}
                      poster={hasImage ? item.resolved_image_url : undefined}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                      onMouseLeave={(e) => {
                        e.currentTarget.pause();
                        e.currentTarget.currentTime = 0;
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.resolved_image_url}
                      alt={item.title}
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
                  <h3 className="font-extrabold text-base leading-snug">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="text-xs opacity-75 line-clamp-2">
                      {item.caption}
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
                  poster={selectedItem.resolved_image_url || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
              ) : (
                <img
                  src={selectedItem.resolved_image_url}
                  alt={selectedItem.title}
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}