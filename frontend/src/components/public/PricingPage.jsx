import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import LoadingSpinner from "../shared/LoadingSpinner";

export default function PricingPage({ onBookInquiry }) {
  const { tp } = usePublicLanguage();
  const { packages, currency, loading, error } = useCatalog();

  const heading = tp("pricingTitle");
  const subtitle = tp("pricingSubtitle");
  const selectLabel = tp("pricingSelectBtn");

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {heading && heading !== "pricingTitle"
              ? heading
              : "Catering Packages & Pricing"}
          </h1>
          {subtitle && subtitle !== "pricingSubtitle" && (
            <p className="mx-auto max-w-2xl text-sm leading-relaxed break-words">
              {subtitle}
            </p>
          )}
        </section>

        {loading ? (
          <LoadingSpinner label="Loading catering packages..." />
        ) : error ? (
          <div
            role="alert"
            className="gk-card p-6 text-center text-sm font-bold"
            style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
          >
            {error}
          </div>
        ) : packages.length === 0 ? (
          <div className="gk-card p-6 text-center text-sm">
            No catering packages published yet.
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
            {packages.map((pkg) => {
              const formattedPrice = `${currency} ${Number(
                pkg.price_kes
              ).toLocaleString()}${pkg.per_guest ? " / guest" : ""}`;
              const noteParts = [
                pkg.subtitle,
                pkg.min_guests ? `Min ${pkg.min_guests} guests` : "",
              ].filter(Boolean);

              return (
                <article
                  key={pkg.id}
                  className="gk-card flex h-full min-w-0 max-w-full flex-col justify-between gap-5 p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-2xl font-bold leading-snug break-words">
                        {pkg.name}
                      </h2>
                      {pkg.is_featured && (
                        <span className="gk-badge-red shrink-0">Popular</span>
                      )}
                    </div>

                    <p className="text-base font-extrabold break-words">
                      {formattedPrice}
                    </p>

                    {noteParts.length > 0 && (
                      <p className="text-xs font-semibold gk-muted-text break-words">
                        {noteParts.join(" • ")}
                      </p>
                    )}

                    <ul className="m-0 list-disc space-y-2 pt-1 pl-5 text-sm break-words">
                      {(pkg.features || []).map((feat, fIdx) => (
                        <li key={fIdx} className="break-words">
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookInquiry(pkg.name)}
                    className="gk-btn gk-btn-red w-full"
                  >
                    {selectLabel && selectLabel !== "pricingSelectBtn"
                      ? selectLabel
                      : "Book Package"}
                  </button>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}