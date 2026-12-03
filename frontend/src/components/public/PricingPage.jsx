export { default } from "./ServiceDirectoryPage";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCatalogItems } from "../components/admin/catalog/catalogApi";
import {
  extractListPayload,
  resolveItemImage,
} from "../components/admin/catalog/catalogConfig";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import { usePublicLanguage } from "../context/PublicLanguageContext";
import { formatKes } from "../utils/formatters";

export default function PricingPage() {
  const { publicLang } = usePublicLanguage();
  const isSw = publicLang === "sw";

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchCatalogItems("packages")
      .then((data) => {
        if (!active) return;
        const activePackages = extractListPayload(data).filter(
          (item) => item.is_active !== false
        );
        setPackages(activePackages);
      })
      .catch(() => {
        if (!active) return;
        setError(
          isSw
            ? "Imeshindwa kupakia vifurushi kwa sasa."
            : "Unable to load packages right now."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isSw]);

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
            const highlights = Array.isArray(pkg.features) ? pkg.features : [];

            return (
              <article
                key={pkg.id}
                className="gk-card overflow-hidden group flex flex-col"
              >
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden"
                  style={{ backgroundColor: "var(--gk-surface)" }}
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={pkg.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-xs font-bold uppercase opacity-50">
                      {isSw ? "Hakuna Picha" : "No Image"}
                    </div>
                  )}

                  {pkg.is_featured && (
                    <span className="gk-badge-red absolute top-3 right-3">
                      {isSw ? "Maalum" : "Featured"}
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col">
                  <h2 className="font-extrabold text-base leading-snug">
                    {pkg.name}
                  </h2>

                  {pkg.subtitle && (
                    <p className="text-xs opacity-75 line-clamp-2">
                      {pkg.subtitle}
                    </p>
                  )}

                  {pkg.price_kes !== undefined && pkg.price_kes !== null && (
                    <p
                      className="text-base font-extrabold tabular-nums"
                      style={{ color: "var(--gk-red)" }}
                    >
                      {formatKes(pkg.price_kes)}
                      {pkg.per_guest
                        ? isSw
                          ? " / mgeni"
                          : " / guest"
                        : ""}
                    </p>
                  )}

                  {pkg.min_guests && (
                    <p className="text-xs font-semibold opacity-75">
                      {isSw
                        ? `Wageni kuanzia ${pkg.min_guests}`
                        : `Minimum ${pkg.min_guests} guests`}
                    </p>
                  )}

                  {highlights.length > 0 && (
                    <ul className="space-y-1 text-xs opacity-80 list-disc pl-4">
                      {highlights.map((feat, idx) => (
                        <li key={idx}>{feat}</li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-3">
                    <Link
                      to={`/contact?package=${encodeURIComponent(pkg.name)}`}
                      className="gk-btn gk-btn-red w-full text-center text-xs py-2 px-3 block"
                    >
                      {isSw ? "Weka Nafasi" : "Book Package"}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}