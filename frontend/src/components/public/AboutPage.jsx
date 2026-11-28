import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function AboutPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const highlights = Array.isArray(tp("aboutHighlights"))
    ? tp("aboutHighlights")
    : [];
  const heading = tp("aboutTitle");

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="gk-card min-w-0 max-w-full space-y-4 p-6 md:p-10">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {heading && heading !== "aboutTitle" ? heading : "About GistyKitchen"}
          </h1>
          <p className="mx-auto max-w-3xl text-center text-base leading-relaxed break-words">
            {tp("aboutBody")}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("contact")}
              className="gk-btn gk-btn-red"
            >
              {tp("homeBookCta")}
            </button>
            <button
              type="button"
              onClick={() => onNavigate("services")}
              className="gk-btn gk-btn-white"
            >
              {tp("navServices")}
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="gk-surface-card min-w-0 max-w-full p-6"
            >
              <p className="text-sm font-semibold leading-relaxed break-words">
                {item}
              </p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}