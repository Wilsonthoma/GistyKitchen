import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function FaqPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const faqs = tp("faqItems") || [];

  return (
    <div className="space-y-8 pb-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="gk-badge-red">{tp("faqBadge")}</span>
          <h1 className="text-3xl md:text-4xl pt-1">{tp("faqTitle")}</h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("contact")}
          className="gk-btn gk-btn-red"
        >
          {tp("homeBookCta")}
        </button>
      </section>

      <section className="space-y-4">
        {faqs.map((item, idx) => (
          <div key={idx} className="gk-surface-card p-6 space-y-2">
            <h2 className="text-xl">{item.q}</h2>
            <p className="text-sm leading-relaxed">{item.a}</p>
          </div>
        ))}
      </section>
    </div>
  );
}