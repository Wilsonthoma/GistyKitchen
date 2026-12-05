import { usePublicLanguage } from "../../context/PublicLanguageContext";
import EventCard from "../shared/EventCard";
import video1 from "../../assets/video1.mp4";
import image1 from "../../assets/image1.jpg";
import image2 from "../../assets/image2.jpg";
import image3 from "../../assets/image3.jpg";

const ABOUT_FEATURE_MEDIA = {
  id: "about-feature",
  videoUrl: video1,
  imageUrl: image1,
};

const STORY_GALLERY_MEDIA = [
  { id: "about-1", imageUrl: image1 },
  { id: "about-2", imageUrl: image2 },
  { id: "about-3", imageUrl: image3 },
];

export default function AboutPage({ onNavigate }) {
  const { tp } = usePublicLanguage();

  const title = tp("aboutTitle");
  const body = tp("aboutBody");
  const highlights = Array.isArray(tp("aboutHighlights"))
    ? tp("aboutHighlights")
    : [];
  const howItWorksTitle = tp("howItWorksTitle");
  const steps = Array.isArray(tp("howItWorksSteps"))
    ? tp("howItWorksSteps")
    : [];
  const ctaButton = tp("homeCtaButton");

  function handleNavigate(page) {
    if (typeof onNavigate === "function") {
      onNavigate(page);
    }
  }

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-10">
        <header className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {title && title !== "aboutTitle"
              ? title
              : "Crafted in Kenya for Every Milestone"}
          </h1>
          {body && body !== "aboutBody" && (
            <p className="mx-auto max-w-2xl text-sm leading-relaxed break-words">
              {body}
            </p>
          )}
        </header>

        <section className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="min-w-0 max-w-full lg:col-span-6">
            <EventCard
              id={ABOUT_FEATURE_MEDIA.id}
              variant="event"
              title={
                title && title !== "aboutTitle"
                  ? title
                  : "Crafted in Kenya for Every Milestone"
              }
              caption={
                body && body !== "aboutBody"
                  ? body
                  : "Freshly prepared meals with clear KES quotes, agreed deposits, and dependable event-day service."
              }
              imageUrl={ABOUT_FEATURE_MEDIA.imageUrl}
              videoUrl={ABOUT_FEATURE_MEDIA.videoUrl}
            />
          </div>

          <div className="gk-surface-card flex h-full min-w-0 max-w-full flex-col justify-between gap-6 p-6 lg:col-span-6">
            {highlights.length > 0 && (
              <ul className="space-y-3 text-sm leading-relaxed">
                {highlights.map((item, idx) => (
                  <li key={idx} className="min-w-0 max-w-full break-words">
                    {item}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleNavigate("contact")}
                className="gk-btn gk-btn-red"
              >
                {ctaButton && ctaButton !== "homeCtaButton"
                  ? ctaButton
                  : "Contact GistyKitchen"}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("weddings-receptions")}
                className="gk-btn"
              >
                {tp("homeServicesCta") !== "homeServicesCta"
                  ? tp("homeServicesCta")
                  : "Explore Services"}
              </button>
            </div>
          </div>
        </section>

        {STORY_GALLERY_MEDIA.length > 0 && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {STORY_GALLERY_MEDIA.map((media, idx) => {
              const highlightText = highlights[idx] || "";
              return (
                <EventCard
                  key={media.id}
                  id={media.id}
                  variant="event"
                  title={highlightText || tp("brandName")}
                  caption={
                    body && body !== "aboutBody"
                      ? body
                      : "Dependable event catering across Kenya in KES."
                  }
                  imageUrl={media.imageUrl}
                />
              );
            })}
          </section>
        )}

        {steps.length > 0 && (
          <section className="min-w-0 max-w-full space-y-5 pt-2">
            <h2 className="text-center text-2xl font-bold break-words">
              {howItWorksTitle && howItWorksTitle !== "howItWorksTitle"
                ? howItWorksTitle
                : "How It Works"}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
              {steps.map((step, idx) => (
                <article
                  key={step.number || idx}
                  className="gk-surface-card flex h-full min-w-0 max-w-full flex-col space-y-2 p-6"
                >
                  {step.number && (
                    <span className="text-sm font-extrabold">
                      {step.number}
                    </span>
                  )}
                  <h3 className="text-lg font-bold leading-snug break-words">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed break-words">
                    {step.desc}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
