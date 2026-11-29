import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function TestimonialsPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const testimonials = tp("testimonialsList") || [];

  return (
    <div className="space-y-8 pb-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="gk-badge-red">{tp("testimonialsBadge")}</span>
          <h1 className="text-3xl md:text-4xl pt-1">{tp("testimonialsTitle")}</h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("contact")}
          className="gk-btn gk-btn-red"
        >
          {tp("homeBookCta")}
        </button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.map((item, idx) => (
          <blockquote key={idx} className="gk-surface-card p-6 space-y-3 m-0">
            <p className="text-sm leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
            <footer className="text-xs font-bold">{item.author}</footer>
          </blockquote>
        ))}
      </section>
    </div>
  );
}