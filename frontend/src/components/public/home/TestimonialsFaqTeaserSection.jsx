import { usePublicLanguage } from "../../../context/PublicLanguageContext";

const COPY = {
  en: {
    feedbackHeading: "What Hosts Say",
    quote:
      "Hot food, smooth service, and clear deposit and balance tracking in KES.",
    author: "Event Host, Nakuru County",
    blogCta: "Catering Tips",
    faqHeading: "Booking & Payment FAQ",
    faqText:
      "Lock your date with an agreed deposit, settle the balance before the event, and pay in KES via M-Pesa.",
    faqCta: "View FAQs",
  },
  sw: {
    feedbackHeading: "Wanachosema Wenyeji",
    quote:
      "Chakula kilifika moto, huduma ilikuwa nzuri, na malipo ya awali na salio kwa KES yalikuwa wazi.",
    author: "Mwenyeji wa Hafla, Nakuru",
    blogCta: "Vidokezo vya Upishi",
    faqHeading: "Maswali ya Uhifadhi na Malipo",
    faqText:
      "Hifadhi tarehe kwa malipo ya awali, maliza salio kabla ya tukio, na ulipe kwa KES kupitia M-Pesa.",
    faqCta: "Angalia Maswali",
  },
};

export default function TestimonialsFaqTeaserSection({ onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const lang = publicLang === "sw" ? "sw" : "en";
  const copy = COPY[lang];

  return (
    <section
      className="w-full min-w-0 max-w-full px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        <div className="gk-card flex min-w-0 flex-col justify-between gap-4 p-2 text-center">
          <div className="min-w-0 space-y-3">
            <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
              {tp("homeTestimonialsHeading") || copy.feedbackHeading}
            </h1>
            <p className="text-sm leading-relaxed break-words">
              &ldquo;{copy.quote}&rdquo;
            </p>
            <p className="text-xs font-bold break-words">
              &mdash; {copy.author}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigate("blog")}
              className="gk-btn gk-btn-surface w-full sm:w-auto"
            >
              {tp("homeBlogCta") || copy.blogCta}
            </button>
          </div>
        </div>

        <div className="gk-card flex min-w-0 flex-col justify-between gap-4 p-2 text-center">
          <div className="min-w-0 space-y-3">
            <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
              {tp("homeFaqHeading") || copy.faqHeading}
            </h1>
            <p className="text-sm leading-relaxed break-words">
              {copy.faqText}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigate("faq")}
              className="gk-btn gk-btn-surface w-full sm:w-auto"
            >
              {tp("homeFaqCta") || copy.faqCta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}