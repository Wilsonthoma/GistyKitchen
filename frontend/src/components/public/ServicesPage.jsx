import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import LoadingSpinner from "../shared/LoadingSpinner";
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

export default function ServicesPage({ onBookInquiry, onNavigate }) {
  const { tp } = usePublicLanguage();
  const { services, loading, error } = useCatalog();

  const heading = tp("servicesTitle");
  const subtitle = tp("servicesSubtitle");
  const ctaLabel = tp("servicesBookBtn");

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

        {loading ? (
          <LoadingSpinner label="Loading catering services..." />
        ) : error ? (
          <div
            role="alert"
            className="gk-card p-6 text-center text-sm font-bold"
            style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
          >
            {error}
          </div>
        ) : services.length === 0 ? (
          <div className="gk-card p-6 text-center text-sm">
            No catering services published yet.
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {services.map((service, idx) => {
              const media = SERVICE_MEDIA[idx % SERVICE_MEDIA.length];
              const serviceTitle = service.title || "";

              return (
                <div
                  key={service.id ?? `${media.id}-${idx}`}
                  className="flex h-full min-w-0 max-w-full flex-col justify-between gap-4"
                >
                  <EventCard
                    id={media.id}
                    variant="event"
                    title={serviceTitle}
                    caption={service.summary || ""}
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
        )}
      </div>
    </main>
  );
}