import { usePublicLanguage } from "../../../context/PublicLanguageContext";

const COPY = {
  en: {
    heading: "Ready to Plan Your Event?",
    subtitle: "Share your event date and guest count to start.",
    cta: "Contact GistyKitchen",
  },
  sw: {
    heading: "Tayari Kupanga Hafla Yako?",
    subtitle: "Tuma tarehe ya tukio na idadi ya wageni kuanza.",
    cta: "Wasiliana na GistyKitchen",
  },
};

export default function CtaBannerSection({ onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const lang = publicLang === "sw" ? "sw" : "en";
  const copy = COPY[lang];

  return (
    <section
      className="w-full min-w-0 max-w-full px-3 py-6 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 sm:gap-5 text-center min-w-0">
        <div className="min-w-0 max-w-3xl space-y-1.5 sm:space-y-2">
          <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
            {tp("homeCtaHeading") || copy.heading}
          </h1>
          <p className="text-[11px] sm:text-sm break-words">{copy.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("contact")}
          className="gk-btn gk-btn-red w-full sm:w-auto text-[11px] sm:text-sm py-2 sm:py-2.5"
        >
          {tp("homeCtaButton") || copy.cta}
        </button>
      </div>
    </section>
  );
}