import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import LoadingSpinner from "../shared/LoadingSpinner";
import EventCard from "../shared/EventCard";

export default function GalleryPage() {
  const { tp } = usePublicLanguage();
  const { gallery, loading, error } = useCatalog();

  const headingText = tp("galleryTitle");
  const subtitleText = tp("gallerySubtitle");
  const items = Array.isArray(gallery) ? gallery : [];

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {headingText && headingText !== "galleryTitle"
              ? headingText
              : "Catering Gallery"}
          </h1>
          {subtitleText && subtitleText !== "gallerySubtitle" && (
            <p className="mx-auto max-w-2xl text-sm leading-relaxed break-words">
              {subtitleText}
            </p>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading gallery items..." />
        ) : error ? (
          <div
            role="alert"
            className="gk-card p-6 text-center text-sm font-bold"
            style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
          >
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="gk-card p-6 text-center text-sm">
            No gallery items published yet.
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {items.map((item, idx) => (
              <EventCard
                key={item.id ?? `gallery-${idx}`}
                id={item.id ?? `g-${idx + 1}`}
                variant="gallery"
                title={item.title || ""}
                caption={item.caption || ""}
                imageUrl={item.resolved_image_url || item.image_url || ""}
                videoUrl={item.resolved_video_url || item.video_url || ""}
              />
            ))}
          </section>
        )}
      </div>
    </main>
  );
}