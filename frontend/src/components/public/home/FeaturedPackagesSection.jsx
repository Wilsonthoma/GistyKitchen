import { useMemo } from "react";
import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import { useCatalog } from "../../../hooks/useCatalog";
import LoadingSpinner from "../../shared/LoadingSpinner";
import EventCard from "../../shared/EventCard";
import { resolveItemImage } from "../../admin/catalog/catalogConfig";
import image1 from "../../../assets/image1.jpg";
import image2 from "../../../assets/image2.jpg";
import image3 from "../../../assets/image3.jpg";

const PACKAGE_MEDIA = [
  { id: "pkg-1", image: image1 },
  { id: "pkg-2", image: image2 },
  { id: "pkg-3", image: image3 },
];

export default function FeaturedPackagesSection({ onNavigate }) {
  const { tp } = usePublicLanguage();
  const { packages, loading, error } = useCatalog();

  const displayedPackages = useMemo(() => {
    if (!Array.isArray(packages) || packages.length === 0) return [];
    const featured = packages.filter((p) => p.is_featured);
    const pool = featured.length > 0 ? featured : packages;
    return pool.slice(0, 3);
  }, [packages]);

  return (
    <section
      className="w-full min-w-0 max-w-full px-3 sm:px-6 py-8 sm:py-12 md:py-16"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto w-full max-w-6xl space-y-4 sm:space-y-6 md:space-y-8 min-w-0">
        <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words text-center text-lg sm:text-2xl md:text-3xl">
          {tp("homePackagesHeading")}
        </h1>

        {loading ? (
          <LoadingSpinner label="Loading featured packages..." />
        ) : error ? (
          <div
            role="alert"
            className="gk-card p-3 sm:p-6 text-center text-xs sm:text-sm font-bold break-words"
            style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
          >
            {error}
          </div>
        ) : displayedPackages.length === 0 ? (
          <div className="gk-card p-3 sm:p-6 text-center text-xs sm:text-sm">
            No catering packages available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 min-w-0">
            {displayedPackages.map((pkg, idx) => {
              const media = PACKAGE_MEDIA[idx % PACKAGE_MEDIA.length];
              const summaryText =
                pkg.subtitle ||
                (Array.isArray(pkg.features) && pkg.features.length > 0
                  ? pkg.features.slice(0, 2).join(" • ")
                  : "Catering Package");

              const resolvedFromApi = resolveItemImage(pkg);
              const imageUrl = resolvedFromApi || media.image;

              return (
                <div
                  key={pkg.id ?? pkg.name}
                  className="min-w-0 h-full [&>*]:h-full"
                >
                  <EventCard
                    id={pkg.id ?? media.id}
                    title={pkg.name}
                    category={summaryText}
                    imageUrl={imageUrl}
                    county="Nakuru & Rift Valley"
                    price={Number(pkg.price_kes) || 0}
                    priceSuffix={pkg.per_guest ? "/ guest" : ""}
                    isFeatured={Boolean(pkg.is_featured || idx === 0)}
                    detailsLabel={tp("homeSeeAllPackages")}
                    bookLabel={tp("homeRequestQuote")}
                    onSelect={() => onNavigate("pricing")}
                    onBook={() => onNavigate("contact")}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}