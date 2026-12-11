import { usePublicLanguage } from "../../context/PublicLanguageContext";
import image1 from "../../assets/image1.jpg";
import video1 from "../../assets/video1.mp4";

export default function AboutPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const values = tp("aboutValues");

  return (
    <section className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-3 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-7 sm:space-y-10 min-w-0">
        <section className="grid items-center gap-5 sm:gap-8 lg:grid-cols-2 lg:gap-12 min-w-0">
          <div className="min-w-0 space-y-4 sm:space-y-5">
            <header className="space-y-2 sm:space-y-3 min-w-0">
              <h1 className="gk-page-title break-words">{tp("aboutTitle")}</h1>
              <p className="max-w-2xl text-[11px] sm:text-sm leading-relaxed md:text-base break-words">
                {tp("aboutSubtitle")}
              </p>
            </header>
            <div className="space-y-1.5 sm:space-y-2 min-w-0">
              <h2 className="text-base sm:text-2xl font-bold break-words">
                {tp("aboutStoryHeading")}
              </h2>
              <p className="max-w-2xl text-[11px] sm:text-sm leading-relaxed md:text-base break-words">
                {tp("aboutStoryText")}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate?.("contact")}
                className="gk-btn gk-btn-red text-[11px] sm:text-sm py-2 sm:py-2.5"
              >
                {tp("aboutContactCta")}
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.("services")}
                className="gk-btn gk-btn-surface text-[11px] sm:text-sm py-2 sm:py-2.5"
              >
                {tp("aboutServicesCta")}
              </button>
            </div>
          </div>

          <figure
            className="m-0 overflow-hidden rounded-2xl border bg-black/10 shadow-sm"
            style={{ borderColor: "var(--gk-border-subtle)" }}
          >
            <video
              src={video1}
              poster={image1}
              aria-label={tp("aboutMediaLabel")}
              controls
              muted
              playsInline
              preload="metadata"
              className="aspect-[4/3] w-full object-cover"
            />
          </figure>
        </section>

        <section
          aria-labelledby="about-approach-heading"
          className="space-y-3 sm:space-y-5 min-w-0"
        >
          <header className="max-w-3xl space-y-1.5 sm:space-y-2 min-w-0">
            <h2
              id="about-approach-heading"
              className="text-base sm:text-2xl font-bold break-words"
            >
              {tp("aboutApproachHeading")}
            </h2>
            <p className="text-[11px] sm:text-sm leading-relaxed md:text-base break-words">
              {tp("aboutApproachText")}
            </p>
          </header>

          {Array.isArray(values) && values.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 min-w-0">
              {values.map((value) => (
                <article
                  key={value.title}
                  className="gk-surface-card space-y-1.5 sm:space-y-2 rounded-2xl border p-3.5 sm:p-6 min-w-0"
                  style={{ borderColor: "var(--gk-border-subtle)" }}
                >
                  <h3 className="text-sm sm:text-base font-bold break-words">
                    {value.title}
                  </h3>
                  <p className="text-[11px] sm:text-sm leading-relaxed break-words">
                    {value.description}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}