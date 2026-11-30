import { useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import EventCard from "../shared/EventCard";
import video1 from "../../assets/video1.mp4";
import image1 from "../../assets/image1.jpg";
import image2 from "../../assets/image2.jpg";
import image3 from "../../assets/image3.jpg";
import image4 from "../../assets/image4.jpg";

const FAQ_MEDIA = [
  { id: "faq-1", videoUrl: video1, imageUrl: image1 },
  { id: "faq-2", imageUrl: image2 },
  { id: "faq-3", imageUrl: image3 },
  { id: "faq-4", imageUrl: image4 },
];

const EXTRA_FAQ_ITEMS = {
  en: [
    {
      q: "Can guest counts or menu dishes be adjusted after booking?",
      a: "Yes. Adjustments to guest counts, dishes, or serving times can be updated with the team ahead of event preparation so your KES quote and balance schedule stay accurate.",
    },
  ],
  sw: [
    {
      q: "Je, idadi ya wageni au vyakula vinaweza kubadilishwa baada ya kuhifadhi?",
      a: "Ndiyo. Mabadiliko ya idadi ya wageni, menyu, au muda wa huduma yanaweza kupangwa na timu kabla ya maandalizi ya tukio ili makadirio ya KES na salio vibaki sahihi.",
    },
  ],
};

export default function FaqPage({ onBookInquiry, onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const [openIndex, setOpenIndex] = useState(0);

  const heading = tp("faqTitle");
  const baseItems = Array.isArray(tp("faqItems")) ? tp("faqItems") : [];
  const extraItems = EXTRA_FAQ_ITEMS[publicLang] || EXTRA_FAQ_ITEMS.en;
  const faqItems = [...baseItems, ...extraItems];

  const activeMedia = FAQ_MEDIA[openIndex % FAQ_MEDIA.length] || FAQ_MEDIA[0];
  const activeFaq = faqItems[openIndex] || faqItems[0];

  function handleOpenInquiry(topicLabel) {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(topicLabel);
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
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {heading && heading !== "faqTitle"
              ? heading
              : "Frequently Asked Questions"}
          </h1>
        </header>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 max-w-full space-y-4 lg:col-span-7">
            {faqItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <article
                  key={`${idx}-${item.q}`}
                  className="gk-surface-card min-w-0 max-w-full p-5"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex w-full min-w-0 items-center justify-between gap-4 text-left"
                  >
                    <h2 className="text-base font-bold leading-snug sm:text-lg break-words">
                      {item.q}
                    </h2>
                    <span className="shrink-0 text-lg font-bold">
                      {isOpen ? "-" : "+"}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mt-3 space-y-3 border-t border-black/10 pt-3 dark:border-white/10">
                      <p className="text-sm leading-relaxed break-words">
                        {item.a}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOpenInquiry(item.q)}
                        className="gk-btn gk-btn-red"
                      >
                        {tp("homeRequestQuote") !== "homeRequestQuote"
                          ? tp("homeRequestQuote")
                          : "Request Quote"}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <aside className="flex min-w-0 max-w-full flex-col gap-5 lg:col-span-5">
            {activeMedia && (
              <EventCard
                id={activeMedia.id}
                variant="event"
                title={activeFaq?.q || tp("faqTitle")}
                caption={activeFaq?.a || tp("homeFaqText")}
                imageUrl={activeMedia.imageUrl}
                videoUrl={activeMedia.videoUrl}
              />
            )}

            <div className="gk-surface-card min-w-0 max-w-full space-y-3 p-6">
              <h2 className="text-lg font-bold break-words">
                {tp("homeFaqHeading") !== "homeFaqHeading"
                  ? tp("homeFaqHeading")
                  : "Booking & Payment FAQ"}
              </h2>
              <p className="text-sm leading-relaxed break-words">
                {tp("homeFaqText") !== "homeFaqText"
                  ? tp("homeFaqText")
                  : "Lock your date with an agreed deposit, settle the balance before the event, and pay in KES via M-Pesa."}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenInquiry("Booking & Payment Inquiry")}
                  className="gk-btn gk-btn-red"
                >
                  {tp("homeBookCta") !== "homeBookCta"
                    ? tp("homeBookCta")
                    : "Book Your Event"}
                </button>
                {typeof onNavigate === "function" && (
                  <button
                    type="button"
                    onClick={() => onNavigate("pricing")}
                    className="gk-btn"
                  >
                    {tp("navPricing") !== "navPricing"
                      ? tp("navPricing")
                      : "Pricing"}
                  </button>
                )}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}