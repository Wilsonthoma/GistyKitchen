import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import EventCard from "../../shared/EventCard";
import image4 from "../../../assets/image4.jpg";
import image5 from "../../../assets/image5.jpg";
import image6 from "../../../assets/image6.jpg";

const HIGHLIGHT_META = [
  { id: "weddings-celebrations", image: image4 },
  { id: "corporate-conferences", image: image5 },
  { id: "private-family", image: image6 },
];

export default function EventHighlightsSection() {
  const { tp } = usePublicLanguage();
  const highlights = Array.isArray(tp("homeEventHighlights"))
    ? tp("homeEventHighlights")
    : [];

  return (
    <section
      className="w-full min-w-0 max-w-full px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
          {tp("homeEventsHeading")}
        </h1>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          {highlights.map((item, idx) => {
            const meta = HIGHLIGHT_META[idx % HIGHLIGHT_META.length];

            return (
              <EventCard
                key={item.title}
                id={meta.id}
                variant="event"
                title={item.title}
                caption={item.description}
                imageUrl={meta.image}
                county="Kenya"
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}