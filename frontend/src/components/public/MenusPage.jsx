import { usePublicLanguage } from "../../context/PublicLanguageContext";

const FALLBACK_ITEMS = [
  {
    id: "m1",
    name: "Slow-Roasted Beef & Gravy",
    description:
      "Tender cuts simmered in rich savory seasoning for buffet or plated service.",
  },
  {
    id: "m2",
    name: "Crispy Herb Chicken",
    description:
      "Golden-seared chicken portions seasoned with classic kitchen herbs.",
  },
  {
    id: "m3",
    name: "Pilau & Steamed Basmati",
    description:
      "Aromatic rice dishes prepared fresh to pair with meats, stews, and greens.",
  },
  {
    id: "m4",
    name: "Garden Kachumbari & Greens",
    description:
      "Crisp seasonal salads and fresh accompaniments to balance hearty plates.",
  },
  {
    id: "m5",
    name: "Tropical Juice & Spiced Tea",
    description:
      "Chilled fruit blends and hot tea or coffee service for guests and meetings.",
  },
];

export default function MenusPage({ onBookInquiry }) {
  const { tp } = usePublicLanguage();
  const translatedItems = tp("menusItems");
  const visibleItems = Array.isArray(translatedItems)
    ? translatedItems
    : FALLBACK_ITEMS;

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

        <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => (
            <article
              key={item.id || idx}
              className="gk-card flex h-full min-w-0 max-w-full flex-col justify-between space-y-4 p-6"
            >
              <div className="space-y-2">
                <h2 className="text-xl font-bold leading-snug break-words">
                  {item.name}
                </h2>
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
      </div>
    </main>
  );
}