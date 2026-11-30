import { usePublicLanguage } from "../../context/PublicLanguageContext";
import EventCard from "../shared/EventCard";
import video1 from "../../assets/video1.mp4";
import image1 from "../../assets/image1.jpg";
import image2 from "../../assets/image2.jpg";
import image3 from "../../assets/image3.jpg";
import image4 from "../../assets/image4.jpg";
import image5 from "../../assets/image5.jpg";
import image6 from "../../assets/image6.jpg";
import image7 from "../../assets/image7.jpg";
import image8 from "../../assets/image8.jpg";

const SERVICE_MEDIA = [
  { id: "s1", videoUrl: video1, imageUrl: image1 },
  { id: "s2", imageUrl: image2 },
  { id: "s3", imageUrl: image3 },
  { id: "s4", imageUrl: image4 },
  { id: "s5", imageUrl: image5 },
  { id: "s6", imageUrl: image6 },
  { id: "s7", imageUrl: image7 },
  { id: "s8", imageUrl: image8 },
];

const FALLBACK_SERVICES_EN = [
  {
    name: "Weddings & Receptions",
    desc: "Full buffet service, chafing stations, and attentive service staff for large and intimate celebrations.",
  },
  {
    name: "Corporate & Conferences",
    desc: "On-time morning teas, executive lunches, and working platters tailored for teams and workshops.",
  },
  {
    name: "Graduations & Family Gatherings",
    desc: "Hearty Kenyan favorites and celebratory spreads for home, garden, and hall events.",
  },
  {
    name: "Private Parties & Milestones",
    desc: "Tailored menus, warm dishes, and smooth table service for birthdays, anniversaries, and home milestones.",
  },
  {
    name: "Tea Breaks & Refreshments",
    desc: "Freshly brewed tea and coffee, savory bites, juices, and snacks scheduled cleanly for meetings.",
  },
  {
    name: "Buffet & Live Stations",
    desc: "Organized serving lines, hot chafing dishes, and continuous replenishment throughout guest service.",
  },
  {
    name: "Custom & Dietary Menus",
    desc: "Balanced options accommodating vegetarian, mild/spiced, and event-specific menu preferences.",
  },
  {
    name: "On-Site Crew & Cleanup",
    desc: "Punctual venue setup, serving attendants, and tidy post-event pack-down so hosts can focus on guests.",
  },
];

export default function ServicesPage({ onBookInquiry, onNavigate }) {
  const { tp } = usePublicLanguage();

  const heading = tp("servicesTitle");
  const subtitle = tp("servicesSubtitle");
  const ctaLabel = tp("servicesBookBtn");
  const translatedServices = tp("servicesList");
  const servicesList =
    Array.isArray(translatedServices) && translatedServices.length > 0
      ? translatedServices
      : FALLBACK_SERVICES_EN;

  function handleSelectService(serviceName) {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(serviceName);
      return;
    }
    if (typeof onNavigate === "function") {
      onNavigate("contact");
    }
  }

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {heading && heading !== "servicesTitle"
              ? heading
              : "Full-Service Event Catering"}
          </h1>
          {subtitle && subtitle !== "servicesSubtitle" && (
            <p className="mx-auto max-w-2xl text-sm leading-relaxed break-words">
              {subtitle}
            </p>
          )}
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {servicesList.map((service, idx) => {
            const media = SERVICE_MEDIA[idx % SERVICE_MEDIA.length];
            const serviceTitle = service.name || "";

            return (
              <div
                key={`${media.id}-${idx}`}
                className="flex h-full min-w-0 max-w-full flex-col justify-between gap-4"
              >
                <EventCard
                  id={media.id}
                  variant="event"
                  title={serviceTitle}
                  caption={service.desc || service.description || ""}
                  imageUrl={media.imageUrl}
                  videoUrl={media.videoUrl}
                />

                <button
                  type="button"
                  onClick={() => handleSelectService(serviceTitle)}
                  className="gk-btn gk-btn-red w-full"
                >
                  {ctaLabel && ctaLabel !== "servicesBookBtn"
                    ? ctaLabel
                    : "Inquire About Service"}
                </button>
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}