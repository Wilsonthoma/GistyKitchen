import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function TestimonialsPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const testimonials = Array.isArray(tp("testimonialsList"))
    ? tp("testimonialsList")
    : [];
  const heading = tp("testimonialsTitle");

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="flex flex-col items-center gap-4 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {heading && heading !== "testimonialsTitle"
              ? heading
              : "Client Feedback"}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate("contact")}
            className="gk-btn gk-btn-red w-full sm:w-auto"
          >
            {tp("homeBookCta")}
          </button>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          {testimonials.map((item, idx) => (
            <blockquote
              key={idx}
              className="gk-surface-card m-0 flex h-full min-w-0 max-w-full flex-col justify-between space-y-3 p-6"
            >
              <p className="text-sm leading-relaxed break-words">
                &ldquo;{item.quote}&rdquo;
              </p>
              <footer className="text-xs font-bold break-words">
                {item.author}
              </footer>
            </blockquote>
          ))}
        </section>
      </div>
    </main>
  );
}