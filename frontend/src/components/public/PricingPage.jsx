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
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <header className="space-y-2 max-w-2xl">
        <span className="gk-badge-red">
          {isSw ? "Vifurushi na Bei" : "Packages & Pricing"}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {isSw ? "Vifurushi vya Hafla" : "Event Packages & Rates"}
        </h1>
        <p className="text-sm opacity-75">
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
          className="rounded-2xl border p-5 text-sm font-semibold"
          style={{
            borderColor: "var(--gk-red)",
            backgroundColor: "var(--gk-red-soft)",
          }}
        >
          {error}
        </div>
      ) : packages.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-10 text-center text-sm opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {isSw ? "Hakuna vifurushi kwa sasa." : "No packages available."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => {
            const imageUrl = resolveItemImage(pkg);
            const highlights = Array.isArray(pkg.features)
              ? pkg.features.slice(0, 3).join(" • ")
              : "";
            const caption = [pkg.subtitle, highlights]
              .filter(Boolean)
              .join(" • ");
            const minimumGuests =
              pkg.min_guests && (isSw
                ? `Wageni kuanzia ${pkg.min_guests}`
                : `Minimum ${pkg.min_guests} guests`);

            return (
              <EventCard
                key={pkg.id}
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
            );
          })}
        </div>
      )}
    </main>
  );
}