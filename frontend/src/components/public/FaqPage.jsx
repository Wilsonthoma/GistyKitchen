import { useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";

const FAQ_COPY = {
  en: {
    title: "Frequently asked questions",
    subtitle:
      "Helpful information for planning catering with GistyKitchen. If you have a question about your event, contact our team.",
    items: [
      {
        question: "What should I include when requesting a quote?",
        answer:
          "Share your event date, estimated guest count, the service or menu you are interested in, and any budget or dietary preferences you already know.",
      },
      {
        question: "Does sending an inquiry confirm my booking?",
        answer:
          "No. An inquiry starts a conversation and does not by itself reserve a date. Wait for the team to confirm availability and provide the quote and booking terms for your event.",
      },
      {
        question: "Can you accommodate dietary needs or a custom menu?",
        answer:
          "Use the custom-menu option on the Contact page to tell us about dietary needs and preferences. Our team will discuss available options with you before confirming the menu.",
      },
      {
        question: "Can I change guest numbers or menu details?",
        answer:
          "Contact the team as early as possible. Changes depend on timing and availability and may affect the final quote, so confirm any updated details with us.",
      },
      {
        question: "What are the deposit, payment, and cancellation terms?",
        answer:
          "These details should be confirmed for your specific event. Review the written quote and booking terms with our team before making a payment.",
      },
      {
        question: "How can I speak with the catering team?",
        answer:
          "Email bookings@gistykitchen.co.ke or call +254 700 000 000. You can also send an inquiry through our Contact page.",
      },
    ],
    ctaTitle: "Still have a question?",
    ctaText:
      "Tell us what you are planning and our team will help with the details.",
    cta: "Contact our team",
  },
  sw: {
    title: "Maswali yanayoulizwa mara kwa mara",
    subtitle:
      "Maelezo ya kukusaidia kupanga upishi na GistyKitchen. Ukiwa na swali kuhusu hafla yako, wasiliana na timu yetu.",
    items: [
      {
        question: "Nijumuishe maelezo gani ninapoomba makadirio?",
        answer:
          "Tuma tarehe ya hafla, idadi inayokadiriwa ya wageni, huduma au menyu unayovutiwa nayo, pamoja na bajeti au mahitaji ya lishe unayoyajua.",
      },
      {
        question: "Kutuma ombi kunathibitisha nafasi yangu?",
        answer:
          "Hapana. Ombi huanzisha mazungumzo na halihifadhi tarehe lenyewe. Subiri timu ithibitishe upatikanaji na ikutumie makadirio pamoja na masharti ya hafla yako.",
      },
      {
        question: "Mnaweza kuzingatia mahitaji ya lishe au menyu maalum?",
        answer:
          "Tumia chaguo la menyu maalum kwenye ukurasa wa Mawasiliano kueleza mahitaji ya lishe na mapendeleo yako. Timu yetu itajadili chaguo zinazopatikana kabla ya kuthibitisha menyu.",
      },
      {
        question: "Naweza kubadilisha idadi ya wageni au maelezo ya menyu?",
        answer:
          "Wasiliana na timu mapema iwezekanavyo. Mabadiliko hutegemea muda na upatikanaji na yanaweza kubadilisha makadirio ya mwisho; thibitisha maelezo mapya nasi.",
      },
      {
        question: "Masharti ya amana, malipo na kughairi ni yapi?",
        answer:
          "Maelezo haya yanapaswa kuthibitishwa kulingana na hafla yako. Pitia makadirio yaliyoandikwa na masharti ya nafasi pamoja na timu yetu kabla ya kulipa.",
      },
      {
        question: "Ninawezaje kuzungumza na timu ya upishi?",
        answer:
          "Tuma barua pepe bookings@gistykitchen.co.ke au piga simu +254 700 000 000. Unaweza pia kutuma ombi kupitia ukurasa wa Mawasiliano.",
      },
    ],
    ctaTitle: "Bado una swali?",
    ctaText:
      "Tuambie unachopanga na timu yetu itakusaidia kupata maelezo zaidi.",
    cta: "Wasiliana na timu yetu",
  },
};

export default function FaqPage({ onBookInquiry, onNavigate }) {
  const { publicLang } = usePublicLanguage();
  const copy = FAQ_COPY[publicLang] || FAQ_COPY.en;
  const [openIndex, setOpenIndex] = useState(0);

  function contactTeam() {
    if (typeof onBookInquiry === "function") {
      onBookInquiry("FAQ inquiry");
    } else {
      onNavigate?.("contact");
    }
  }

  return (
    <section className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-3 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-8 min-w-0">
        <header className="max-w-3xl space-y-2 sm:space-y-3 min-w-0">
          <h1 className="gk-page-title break-words">{copy.title}</h1>
          <p className="text-[11px] sm:text-sm leading-relaxed md:text-base break-words">
            {copy.subtitle}
          </p>
        </header>

        <section
          aria-label={copy.title}
          className="space-y-2 sm:space-y-3 min-w-0"
        >
          {copy.items.map((item, index) => {
            const isOpen = openIndex === index;
            const answerId = `faq-answer-${index}`;
            return (
              <article
                key={item.question}
                className="gk-surface-card rounded-2xl border min-w-0"
                style={{ borderColor: "var(--gk-border-subtle)" }}
              >
                <h2>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-3 sm:gap-4 rounded-2xl p-3 sm:p-5 text-left"
                  >
                    <span className="text-[12px] sm:text-base font-bold leading-relaxed break-words">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-lg sm:text-xl font-semibold"
                      style={{ color: "var(--gk-red)" }}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h2>
                {isOpen && (
                  <div
                    id={answerId}
                    className="px-3 pb-4 sm:px-5 sm:pb-5"
                  >
                    <p className="text-[11px] sm:text-sm leading-relaxed break-words">
                      {item.answer}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <footer
          className="flex flex-col items-start justify-between gap-3 sm:gap-4 rounded-2xl border p-3.5 sm:p-6 sm:flex-row sm:items-center min-w-0"
          style={{ borderColor: "var(--gk-border-subtle)" }}
        >
          <div className="space-y-1 min-w-0">
            <h2 className="text-sm sm:text-base font-bold break-words">
              {copy.ctaTitle}
            </h2>
            <p className="text-[11px] sm:text-sm leading-relaxed break-words">
              {copy.ctaText}
            </p>
          </div>
          <button
            type="button"
            onClick={contactTeam}
            className="gk-btn gk-btn-red w-full sm:w-auto text-[11px] sm:text-sm py-2 sm:py-2.5"
          >
            {copy.cta}
          </button>
        </footer>
      </div>
    </section>
  );
}