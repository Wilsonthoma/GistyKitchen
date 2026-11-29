import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function AboutPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const highlights = tp("aboutHighlights") || [];

  return (
    <div className="space-y-8 pb-8">
      <section className="gk-card p-6 md:p-10 space-y-4">
        <span className="gk-badge-red">{tp("aboutBadge")}</span>
        <h1 className="text-3xl md:text-4xl">{tp("aboutTitle")}</h1>
        <p className="text-base max-w-3xl leading-relaxed">{tp("aboutBody")}</p>
        <div className="pt-2 flex flex-wrap gap-3">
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

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {highlights.map((item, idx) => (
          <div key={idx} className="gk-surface-card p-6 space-y-2">
            <span className="gk-badge-black">{tp("regionBadge")}</span>
            <p className="text-sm font-semibold leading-relaxed pt-1">{item}</p>
          </div>
        ))}
      </section>
    </div>
  );
}