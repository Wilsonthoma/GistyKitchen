import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import image7 from "../../../assets/image7.jpg";

const HIGHLIGHTS = {
  en: [
    "Vegetarian and plant-forward dishes prepared with care",
    "Adjustable spice levels to suit diverse guest preferences",
    "Menu adjustments tailored before locking your final quote",
  ],
  sw: [
    "Vyakula vya mboga na chaguo mbalimbali zilizoandaliwa kwa makini",
    "Viwango vya viungo vinavyoweza kurekebishwa kwa wageni wote",
    "Marekebisho ya menyu kabla ya kuthibitisha makadirio ya mwisho",
  ],
};

export default function CustomDietaryMenusPage({ onBookInquiry, onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const list = Array.isArray(tp("servicesList")) ? tp("servicesList") : [];
  const service = list[6] || { name: "Custom & Dietary Menus", desc: "" };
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
            <img
              src={image7}
              alt={service.name}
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
