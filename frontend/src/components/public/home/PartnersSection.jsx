import { usePublicLanguage } from "../../../context/PublicLanguageContext";

export default function PartnersSection({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const partnerTypes = Array.isArray(tp("homePartnerTypes"))
    ? tp("homePartnerTypes")
    : [];

  return (
    <section
      className="w-full min-w-0 max-w-full px-3 py-6 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6 min-w-0">
        <div className="mx-auto flex min-w-0 max-w-3xl flex-col items-center gap-2 sm:gap-3 text-center">
          <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
            {tp("homePartnersHeading")}
          </h1>
          <p className="text-[11px] sm:text-sm leading-relaxed break-words">
            {tp("homePartnersSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 min-w-0">
          {partnerTypes.map((partner) => (
            <article
              key={partner.title}
              className="gk-card flex min-w-0 flex-col gap-1.5 sm:gap-2 p-3.5 sm:p-6 min-w-0"
            >
              <h2 className="text-sm sm:text-lg font-bold break-words">
                {partner.title}
              </h2>
              <p className="text-[11px] sm:text-sm leading-relaxed opacity-80 break-words">
                {partner.description}
              </p>
            </article>
          ))}
        </div>
        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate?.("contact")}
            className="gk-btn gk-btn-red w-full sm:w-auto text-[11px] sm:text-sm py-2 sm:py-2.5"
          >
            {tp("homePartnersCta")}
          </button>
        </div>
      </div>
    </section>
  );
}