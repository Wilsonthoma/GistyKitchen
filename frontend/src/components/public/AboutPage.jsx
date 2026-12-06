import { usePublicLanguage } from "../../context/PublicLanguageContext";
import image1 from "../../assets/image1.jpg";
import video1 from "../../assets/video1.mp4";

export default function AboutPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const values = tp("aboutValues");

  return (
    <section className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-10">
        <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0 space-y-5">
            <header className="space-y-3">
              <h1 className="gk-page-title">{tp("aboutTitle")}</h1>
              <p className="max-w-2xl text-sm leading-relaxed md:text-base">
                {tp("aboutSubtitle")}
              </p>
            </header>
            <div className="space-y-2">
              <h2 className="text-xl font-bold sm:text-2xl">
                {tp("aboutStoryHeading")}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed md:text-base">
                {tp("aboutStoryText")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate?.("contact")}
                className="gk-btn gk-btn-red"
              >
                {tp("aboutContactCta")}
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.("services")}
                className="gk-btn gk-btn-surface"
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

        <section aria-labelledby="about-approach-heading" className="space-y-5">
          <header className="max-w-3xl space-y-2">
            <h2
              id="about-approach-heading"
              className="text-xl font-bold sm:text-2xl"
            >
              {tp("aboutApproachHeading")}
            </h2>
            <p className="text-sm leading-relaxed md:text-base">
              {tp("aboutApproachText")}
            </p>
          </header>

          {Array.isArray(values) && values.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {values.map((value) => (
                <article
                  key={value.title}
                  className="gk-surface-card space-y-2 rounded-2xl border p-5 sm:p-6"
                  style={{ borderColor: "var(--gk-border-subtle)" }}
                >
                  <h3 className="text-base font-bold">{value.title}</h3>
                  <p className="text-sm leading-relaxed">{value.description}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
