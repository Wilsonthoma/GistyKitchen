import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function PricingPage({ onBookInquiry }) {
  const { tp } = usePublicLanguage();
  const packages = tp("pricingPackages") || [];

  return (
    <div className="space-y-8 pb-8">
      <section className="space-y-2 max-w-3xl">
        <span className="gk-badge-red">{tp("pricingBadge")}</span>
        <h1 className="text-3xl md:text-4xl pt-1">{tp("pricingTitle")}</h1>
        <p className="text-sm leading-relaxed">{tp("pricingSubtitle")}</p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages.map((pkg, idx) => (
          <article key={idx} className="gk-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="gk-badge-black">{pkg.price}</span>
              <h2 className="text-2xl">{pkg.name}</h2>
              <p className="text-xs font-semibold gk-muted-text">{pkg.note}</p>
              <ul className="space-y-2 text-sm list-disc pl-5 m-0 pt-1">
                {(pkg.features || []).map((feat, fIdx) => (
                  <li key={fIdx}>{feat}</li>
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
  );
}