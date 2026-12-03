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
      className="w-full min-w-0 max-w-full px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
          {tp("homeEventsHeading")}
        </h1>

        {loading ? (
          <LoadingSpinner label="Loading event highlights..." />
        ) : error ? (
          <div
            role="alert"
            className="gk-card p-6 text-center text-sm font-bold"
            style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
          >
            {error}
          </div>
        ) : highlights.length === 0 ? (
          <div className="gk-card p-6 text-center text-sm">
            No event categories published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
            {highlights.map((item, idx) => {
              const media = HIGHLIGHT_MEDIA[idx % HIGHLIGHT_MEDIA.length];

              return (
                <EventCard
                  key={item.id ?? item.slug ?? item.name}
                  id={item.slug || media.id}
                  variant="event"
                  title={item.name}
                  caption={item.description || ""}
                  imageUrl={media.image}
                  county="Kenya"
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}