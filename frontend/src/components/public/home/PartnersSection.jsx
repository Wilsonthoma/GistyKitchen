import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import EventCard from "../../shared/EventCard";
import image7 from "../../../assets/image7.jpg";
import image8 from "../../../assets/image8.jpg";

const PARTNER_IMAGES = [image7, image8];

export default function PartnersSection() {
  const { tp } = usePublicLanguage();
  const partners = Array.isArray(tp("homePartners")) ? tp("homePartners") : [];

  return (
    <section
      className="w-full min-w-0 max-w-full px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="min-w-0 max-w-full text-center">
          <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
            {tp("homePartnersHeading")}
          </h1>
          <p className="mt-2 text-sm break-words">
            {tp("homePartnersSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-4">
          {partners.map((partner, idx) => (
            <EventCard
              key={partner.name}
              id={`partner-${idx + 1}`}
              variant="partner"
              title={partner.name}
              caption={partner.note || partner.role || ""}
              imageUrl={PARTNER_IMAGES[idx % PARTNER_IMAGES.length]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}