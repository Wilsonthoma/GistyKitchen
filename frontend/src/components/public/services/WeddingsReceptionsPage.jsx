import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import video1 from "../../../assets/video1.mp4";
import image1 from "../../../assets/image1.jpg";

const HIGHLIGHTS = {
  en: [
    "Full buffet spread with warm chafing stations",
    "Attentive service team for formal receptions",
    "Custom KES quote with agreed deposit and balance schedule",
  ],
  sw: [
    "Bafe kamili yenye vyombo vya kuwekea chakula moto",
    "Wahudumu makini kwa sherehe rasmi za mapokezi",
    "Makadirio wazi ya KES na ratiba ya amana na salio",
  ],
};

export default function WeddingsReceptionsPage({ onBookInquiry, onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const list = Array.isArray(tp("servicesList")) ? tp("servicesList") : [];
  const service = list[0] || { name: "Weddings & Receptions", desc: "" };
  const highlights = HIGHLIGHTS[publicLang] || HIGHLIGHTS.en;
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
            <video
              src={video1}
              poster={image1}
              controls
              playsInline
              className="w-full h-64 sm:h-72 object-cover rounded-xl"
            />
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
            <ul className="space-y-2 text-sm list-disc pl-5 m-0">
              {highlights.map((point) => (
                <li key={point} style={{ color: "var(--gk-text-body)" }}>
                  {point}
                </li>
              ))}
            </ul>
            <div className="pt-2">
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
