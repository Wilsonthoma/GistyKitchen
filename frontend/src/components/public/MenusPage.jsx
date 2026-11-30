import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import LoadingSpinner from "../shared/LoadingSpinner";

export default function MenusPage({ onBookInquiry }) {
  const { tp } = usePublicLanguage();
  const { menus, currency, loading, error } = useCatalog();

  const heading = tp("menusTitle");
  const subtitle = tp("menusSubtitle");
  const buttonLabel = tp("menusIncludeBtn");

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {heading && heading !== "menusTitle" ? heading : "Event Menus"}
          </h1>
          {subtitle && subtitle !== "menusSubtitle" && (
            <p className="mx-auto max-w-2xl text-sm leading-relaxed break-words">
              {subtitle}
            </p>
          )}
        </section>

        {loading ? (
          <LoadingSpinner label="Loading event menus..." />
        ) : error ? (
          <div
            role="alert"
            className="gk-card p-6 text-center text-sm font-bold"
            style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
          >
            {error}
          </div>
        ) : menus.length === 0 ? (
          <div className="gk-card p-6 text-center text-sm">
            No menu items published yet.
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {menus.map((item) => (
              <article
                key={item.id}
                className="gk-card flex h-full min-w-0 max-w-full flex-col justify-between space-y-4 p-6"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl font-bold leading-snug break-words">
                      {item.name}
                    </h2>
                    {item.category_label && (
                      <span className="gk-badge-red shrink-0">
                        {item.category_label}
                      </span>
                    )}
                  </div>

                  {item.price_kes && (
                    <p className="text-sm font-extrabold">
                      {currency} {Number(item.price_kes).toLocaleString()}
                    </p>
                  )}

                  <p className="text-sm leading-relaxed break-words">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onBookInquiry(`Menu: ${item.name}`)}
                  className="gk-btn gk-btn-white w-full"
                >
                  {buttonLabel && buttonLabel !== "menusIncludeBtn"
                    ? buttonLabel
                    : "Include in Quote"}
                </button>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}