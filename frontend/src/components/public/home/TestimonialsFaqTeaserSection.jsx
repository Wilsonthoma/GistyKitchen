import { usePublicLanguage } from "../../../context/PublicLanguageContext";

const COPY = {
  en: {
    feedbackHeading: "What Hosts Say",
    quote:
      "Hot food, smooth service, and clear deposit and balance tracking in KES.",
    author: "Event Host, Nakuru County",
    blogCta: "Catering Tips",
    faqHeading: "Booking & Payment FAQ",
    faqQuestion: "How do I secure my event date?",
    faqText:
      "Lock your date with an agreed deposit, settle the balance before the event, and pay in KES via M-Pesa.",
    faqCta: "View FAQs",
    sectionHeading: "Client Reviews & FAQs",
    sectionSubtitle:
      "Hear from event hosts and find helpful answers as you plan your event.",
  },
  sw: {
    feedbackHeading: "Wanachosema Wenyeji",
    quote:
      "Chakula kilifika moto, huduma ilikuwa nzuri, na malipo ya awali na salio kwa KES yalikuwa wazi.",
    author: "Mwenyeji wa Hafla, Nakuru",
    blogCta: "Vidokezo vya Upishi",
    faqHeading: "Maswali ya Uhifadhi na Malipo",
    faqQuestion: "Ninawezaje kuhifadhi tarehe ya hafla yangu?",
    faqText: 
      "Hifadhi tarehe kwa malipo ya awali, maliza salio kabla ya tukio, na ulipe kwa KES kupitia M-Pesa.",
    faqCta: "Angalia Maswali",
    sectionHeading: "Maoni ya Wateja na Maswali",
    sectionSubtitle:
      "Soma maoni ya wenyeji wa hafla na upate majibu muhimu unapopanga hafla yako.",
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
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-center">
          <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
            {copy.sectionHeading}
          </h1>
          <p className="text-sm leading-relaxed break-words">
            {copy.sectionSubtitle}
          </p>
        </header>

        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 md:gap-6">
          <article className="gk-card flex min-w-0 flex-col justify-between gap-5 p-6 text-left sm:p-8">
            <div className="min-w-0 space-y-4">
              <h2 className="text-lg font-bold break-words sm:text-xl">
                {tp("homeTestimonialsHeading") || copy.feedbackHeading}
              </h2>
              <blockquote className="text-sm leading-relaxed break-words sm:text-base">
                &ldquo;{copy.quote}&rdquo;
              </blockquote>
              <p className="text-xs font-bold break-words sm:text-sm">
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
          </article>

          <article className="gk-card flex min-w-0 flex-col justify-between gap-5 p-6 text-left sm:p-8">
            <div className="min-w-0 space-y-4">
              <h2 className="text-lg font-bold break-words sm:text-xl">
                {tp("homeFaqHeading") || copy.faqHeading}
              </h2>
              <div className="space-y-2">
                <h3 className="text-sm font-bold break-words sm:text-base">
                  {copy.faqQuestion}
                </h3>
                <p className="text-sm leading-relaxed break-words">
                  {copy.faqText}
                </p>
              </div>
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
          </article>
        </div>
      </div>
    </section>
  );
}
