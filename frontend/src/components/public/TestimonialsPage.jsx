import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function TestimonialsPage({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const testimonials = (Array.isArray(tp("testimonialsList"))
    ? tp("testimonialsList")
    : []
  ).filter(
    (item) =>
      item &&
      typeof item.quote === "string" &&
      item.quote.trim() &&
      typeof item.author === "string" &&
      item.author.trim()
  );

  return (
    <section className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-3 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-5 sm:space-y-8 min-w-0">
        <header className="max-w-3xl space-y-2 sm:space-y-3 min-w-0">
          <h1 className="gk-page-title break-words">
            {tp("testimonialsTitle")}
          </h1>
          <p className="text-[11px] sm:text-sm leading-relaxed md:text-base break-words">
            {tp("testimonialsSubtitle")}
          </p>
        </header>

        {testimonials.length > 0 ? (
          <section
            aria-label={tp("testimonialsTitle")}
            className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-2 min-w-0"
          >
            {testimonials.map((item) => (
              <blockquote
                key={`${item.author}-${item.quote}`}
                className="gk-surface-card m-0 flex h-full min-w-0 max-w-full flex-col justify-between gap-3 sm:gap-5 rounded-2xl border p-3.5 sm:p-6 break-words"
                style={{ borderColor: "var(--gk-border-subtle)" }}
              >
                <p className="text-[12px] sm:text-base leading-relaxed break-words">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer
                  className="text-[10px] sm:text-sm font-bold break-words"
                  style={{ color: "var(--gk-text-muted)" }}
                >
                  {item.author}
                </footer>
              </blockquote>
            ))}
          </section>
        ) : (
          <div
            className="rounded-2xl border p-3.5 sm:p-8"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border-subtle)",
            }}
          >
            <h2
              className="text-base sm:text-lg font-bold break-words"
              style={{ color: "var(--gk-text-heading)" }}
            >
              {tp("testimonialsEmptyHeading")}
            </h2>
            <p
              className="mt-2 max-w-2xl text-[11px] sm:text-sm leading-relaxed break-words"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("testimonialsEmptyMessage")}
            </p>
          </div>
        )}

        <footer
          className="flex flex-col items-start justify-between gap-3 sm:gap-4 rounded-2xl border p-3.5 sm:p-6 sm:flex-row sm:items-center min-w-0"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-border-subtle)",
          }}
        >
          <div className="space-y-1 min-w-0">
            <h2
              className="text-sm sm:text-base font-bold break-words"
              style={{ color: "var(--gk-text-heading)" }}
            >
              {tp("testimonialsCtaHeading")}
            </h2>
            <p
              className="text-[11px] sm:text-sm leading-relaxed break-words"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("testimonialsCtaMessage")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate?.("contact")}
            className="gk-btn gk-btn-red w-full sm:w-auto text-[11px] sm:text-sm py-2 sm:py-2.5"
          >
            {tp("testimonialsContactCta")}
          </button>
        </footer>
      </div>
    </section>
  );
}