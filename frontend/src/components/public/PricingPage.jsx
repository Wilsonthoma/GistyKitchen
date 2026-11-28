import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function PricingPage({ onBookInquiry }) {
  const { tp } = usePublicLanguage();
  const packages = Array.isArray(tp("pricingPackages"))
    ? tp("pricingPackages")
    : [];
  const heading = tp("pricingTitle");
  const subtitle = tp("pricingSubtitle");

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

        <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          {packages.map((pkg, idx) => (
            <article
              key={idx}
              className="gk-card flex h-full min-w-0 max-w-full flex-col justify-between gap-5 p-6"
            >
              <div className="space-y-3">
                <h2 className="text-2xl font-bold leading-snug break-words">
                  {pkg.name}
                </h2>
                <p className="text-base font-extrabold break-words">{pkg.price}</p>
                {pkg.note && (
                  <p className="text-xs font-semibold gk-muted-text break-words">
                    {pkg.note}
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
                {tp("pricingSelectBtn")}
              </button>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}