import { usePublicLanguage } from "../../context/PublicLanguageContext";
import video1 from "../../assets/video1.mp4";
import image1 from "../../assets/image1.jpg";
import image2 from "../../assets/image2.jpg";
import image3 from "../../assets/image3.jpg";
import image4 from "../../assets/image4.jpg";
import image5 from "../../assets/image5.jpg";
import image6 from "../../assets/image6.jpg";
import image7 from "../../assets/image7.jpg";
import image8 from "../../assets/image8.jpg";

export const SERVICE_ROUTES = [
  { slug: "weddings-receptions", index: 0, videoUrl: video1, imageUrl: image1 },
  { slug: "corporate-conferences", index: 1, imageUrl: image2 },
  { slug: "graduations-family-gatherings", index: 2, imageUrl: image3 },
  { slug: "private-parties-milestones", index: 3, imageUrl: image4 },
  { slug: "tea-breaks-refreshments", index: 4, imageUrl: image5 },
  { slug: "buffet-live-stations", index: 5, imageUrl: image6 },
  { slug: "custom-dietary-menus", index: 6, imageUrl: image7 },
  { slug: "onsite-crew-cleanup", index: 7, imageUrl: image8 },
];

export default function ServiceDetailPage({
  serviceIndex = 0,
  onBookInquiry,
  onNavigate,
}) {
  const { publicLang, tp } = usePublicLanguage();
  const list = Array.isArray(tp("servicesList")) ? tp("servicesList") : [];
  const service = list[serviceIndex] || list[0] || { name: "", desc: "" };
  const media = SERVICE_ROUTES[serviceIndex] || SERVICE_ROUTES[0];
  const ctaLabel = tp("servicesBookBtn");

  function handleBook() {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(service.name);
      return;
    }
    if (typeof onNavigate === "function") {
      onNavigate("contact");
    }
  }

  return (
    <section
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--gk-red)" }}
          >
            {tp("servicesBadge")}
          </span>
          {typeof onNavigate === "function" && (
            <button
              type="button"
              onClick={() => onNavigate("menus")}
              className="text-sm font-semibold underline bg-transparent border-0 p-0 cursor-pointer"
              style={{ color: "var(--gk-text-body)" }}
            >
              {publicLang === "sw" ? "Tazama Menyu Zetu" : "Browse Our Menus"}
            </button>
          )}
        </div>

        <div className="gk-card overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-6 items-center p-5 sm:p-7">
          <div className="w-full overflow-hidden rounded-xl">
            {media.videoUrl ? (
              <video
                src={media.videoUrl}
                poster={media.imageUrl}
                controls
                playsInline
                className="w-full h-64 sm:h-72 object-cover rounded-xl"
              />
            ) : (
              <img
                src={media.imageUrl}
                alt={service.name}
                className="w-full h-64 sm:h-72 object-cover rounded-xl"
              />
            )}
          </div>

          <div className="space-y-4">
            <h1 className="gk-page-title text-2xl sm:text-3xl break-words">
              {service.name}
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: "var(--gk-text-body)" }}
            >
              {service.desc}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleBook}
                className="gk-btn gk-btn-red"
              >
                {ctaLabel && ctaLabel !== "servicesBookBtn"
                  ? ctaLabel
                  : "Inquire About Service"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
