import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import EventCard from "../../shared/EventCard";
import image1 from "../../../assets/image1.jpg";
import image2 from "../../../assets/image2.jpg";
import image3 from "../../../assets/image3.jpg";

const PACKAGE_META = [
  { id: "classic-buffet", image: image1, price: 45000 },
  { id: "executive-day", image: image2, price: 65000 },
  { id: "custom-menu", image: image3, price: 120000 },
];

export default function FeaturedPackagesSection({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const packages = Array.isArray(tp("homePackages")) ? tp("homePackages") : [];

  return (
    <section
      className="w-full min-w-0 max-w-full px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {tp("homePackagesHeading")}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate("services")}
            className="gk-btn gk-btn-surface w-full sm:w-auto"
          >
            {tp("homeSeeAllPackages")}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          {packages.map((pkg, idx) => {
            const meta = PACKAGE_META[idx % PACKAGE_META.length];

            return (
              <EventCard
                key={pkg.name}
                id={meta.id}
                title={pkg.name}
                category={pkg.summary}
                imageUrl={meta.image}
                county="Nakuru & Rift Valley"
                price={meta.price}
                isFeatured={idx === 0}
                detailsLabel={tp("homeSeeAllPackages")}
                bookLabel={tp("homeRequestQuote")}
                onSelect={() => onNavigate("services")}
                onBook={() => onNavigate("contact")}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}