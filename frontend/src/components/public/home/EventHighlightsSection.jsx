import { useMemo } from "react";
import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import { useCatalog } from "../../../hooks/useCatalog";
import LoadingSpinner from "../../shared/LoadingSpinner";
import EventCard from "../../shared/EventCard";
import image4 from "../../../assets/image4.jpg";
import image5 from "../../../assets/image5.jpg";
import image6 from "../../../assets/image6.jpg";

const HIGHLIGHT_MEDIA = [
  { id: "cat-1", image: image4 },
  { id: "cat-2", image: image5 },
  { id: "cat-3", image: image6 },
];

export default function EventHighlightsSection() {
  const { tp } = usePublicLanguage();
  const { event_categories, loading, error } = useCatalog();

  const highlights = useMemo(() => {
    if (!Array.isArray(event_categories)) return [];
    return event_categories.slice(0, 3);
  }, [event_categories]);

  return (
    <section
      className="w-full min-w-0 max-w-full px-3 py-6 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6 min-w-0">
        <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
          {tp("homeEventsHeading")}
        </h1>

        {loading ? (
          <LoadingSpinner label="Loading event highlights..." />
        ) : error ? (
          <div
            role="alert"
            className="gk-card p-4 sm:p-6 text-center text-[11px] sm:text-sm font-bold break-words"
            style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
          >
            {error}
          </div>
        ) : highlights.length === 0 ? (
          <div className="gk-card p-4 sm:p-6 text-center text-[11px] sm:text-sm">
            No event categories published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5 min-w-0">
            {highlights.map((item, idx) => {
              const media = HIGHLIGHT_MEDIA[idx % HIGHLIGHT_MEDIA.length];

              return (
                <div key={item.id ?? item.slug ?? item.name} className="min-w-0">
                  <EventCard
                    id={item.slug || media.id}
                    variant="event"
                    title={item.name}
                    caption={item.description || ""}
                    imageUrl={media.image}
                    county="Kenya"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}