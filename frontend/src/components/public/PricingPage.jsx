import { resolveItemImage } from "../admin/catalog/catalogConfig";
import LoadingSpinner from "../shared/LoadingSpinner";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";
import EventCard from "../shared/EventCard";

export default function PricingPage({
  onBookInquiry,
  onOpenServicePage,
  onNavigate,
}) {
  const { publicLang } = usePublicLanguage();
  const isSw = publicLang === "sw";
  const { packages, loading, error } = useCatalog();

  return (
    <main className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-6 sm:py-14 space-y-4 sm:space-y-8 min-w-0">
      <header className="space-y-1.5 sm:space-y-2 max-w-2xl min-w-0">
        <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight break-words">
          {isSw ? "Vifurushi vya Hafla" : "Event Packages & Rates"}
        </h1>
        <p className="text-[11px] sm:text-sm opacity-75 leading-snug break-words">
          {isSw
            ? "Vifurushi vilivyo wazi kulingana na idadi ya wageni na mtindo wa tukio lako."
            : "Transparent event catering packages tailored to your guest count and format."}
        </p>
      </header>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border p-3.5 sm:p-5 text-[11px] sm:text-sm font-semibold break-words"
          style={{
            borderColor: "var(--gk-red)",
            backgroundColor: "var(--gk-red-soft)",
          }}
        >
          {error}
        </div>
      ) : packages.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-6 sm:p-10 text-center text-[11px] sm:text-sm opacity-75 break-words"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {isSw ? "Hakuna vifurushi kwa sasa." : "No packages available."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 min-w-0">
          {packages.map((pkg) => {
            const imageUrl = resolveItemImage(pkg);
            const highlights = Array.isArray(pkg.features)
              ? pkg.features.slice(0, 3).join(" • ")
              : "";
            const caption = [pkg.subtitle, highlights]
              .filter(Boolean)
              .join(" • ");
            const minimumGuests =
              pkg.min_guests &&
              (isSw
                ? `Wageni kuanzia ${pkg.min_guests}`
                : `Minimum ${pkg.min_guests} guests`);

            return (
              <div key={pkg.id} className="min-w-0">
                <EventCard
                  id={pkg.id}
                  title={pkg.name}
                  caption={caption}
                  imageUrl={imageUrl}
                  county={minimumGuests}
                  price={pkg.price_kes ?? null}
                  priceSuffix={
                    pkg.per_guest
                      ? isSw
                        ? "/ mgeni"
                        : "/ guest"
                      : ""
                  }
                  isFeatured={Boolean(pkg.is_featured)}
                  detailsLabel={isSw ? "Tazama Huduma" : "View Service"}
                  bookLabel={isSw ? "Weka Nafasi" : "Book Package"}
                  featuredLabel={isSw ? "Maalum" : "Featured"}
                  onSelect={() =>
                    pkg.service_slug
                      ? onOpenServicePage?.(pkg.service_slug)
                      : onNavigate?.("services")
                  }
                  onBook={() => onBookInquiry?.(pkg.name)}
                />
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}