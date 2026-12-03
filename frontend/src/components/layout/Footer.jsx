import { useCallback } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

const DARK_SURFACE_GRADIENT =
  "linear-gradient(180deg, rgba(18, 18, 22, 0.98) 0%, rgba(12, 12, 15, 1) 100%)";

export default function Footer({ onSelectPage, onOpenPortal }) {
  const { t } = usePublicLanguage();
  const tp = t;
  const { theme } = useTheme();
  const surfaceBackground =
    theme === "dark" ? DARK_SURFACE_GRADIENT : "var(--gk-white)";
  const currentYear = new Date().getFullYear();

  const navigateTo = useCallback(
    (page) => {
      if (typeof onSelectPage === "function") {
        onSelectPage(page);
      }
    },
    [onSelectPage]
  );

  const exploreLinks = [
    { page: "menus", label: tp("navMenus", "Menus") },
    { page: "pricing", label: tp("navPricing", "Pricing") },
    { page: "gallery", label: tp("navGallery", "Gallery") },
    { page: "about", label: tp("navAbout", "About") },
    { page: "blog", label: tp("navBlog", "Blog") },
    { page: "testimonials", label: tp("navTestimonials", "Testimonials") },
    { page: "faq", label: tp("navFaq", "FAQ") },
  ];

  const renderLinks = (links) => (
    <ul className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-3 p-0 sm:grid-cols-1">
      {links.map((item) => (
        <li key={item.page}>
          <button
            type="button"
            onClick={() => navigateTo(item.page)}
            className="cursor-pointer rounded-sm border-0 bg-transparent p-0 text-left text-sm font-medium transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
            style={{ color: "var(--gk-text-body)" }}
          >
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  );

  const brandName = tp("brandName", "GistyKitchen");
  const tagline = tp(
    "footerTagline",
    "Fresh event catering, live stations, and custom menus across Nairobi and the Rift Valley."
  );
  const copyrightText = `${brandName} · ${currentYear}. ${tp(
    "footerRightsReserved",
    "All rights reserved."
  )}`;

  return (
    <footer
      className="mt-12 md:mt-16"
      style={{
        background: surfaceBackground,
        color: "var(--gk-text-body)",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12">
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-12">
          <section className="space-y-4 sm:col-span-2 lg:col-span-1">
            <button
              type="button"
              onClick={() => navigateTo("home")}
              aria-label={tp("navHome", "Home")}
              className="inline-flex cursor-pointer items-center rounded-sm border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
            >
              <img
                src={logo}
                alt={brandName}
                className="h-11 w-auto object-contain"
              />
            </button>

            <p className="m-0 max-w-sm text-sm leading-relaxed opacity-85">
              {tagline}
            </p>

            <div className="flex flex-col items-start gap-2 text-sm">
              <a
                href="mailto:bookings@gistykitchen.co.ke"
                aria-label={`${tp("contactEmailLabel", "Email")}: bookings@gistykitchen.co.ke`}
                className="break-all font-medium underline-offset-4 hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                bookings@gistykitchen.co.ke
              </a>
              <a
                href="tel:+254700000000"
                aria-label={`${tp("contactPhoneLabel", "Phone")}: +254 700 000 000`}
                className="font-medium underline-offset-4 hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                +254 700 000 000
              </a>
            </div>

            <button
              type="button"
              onClick={() => navigateTo("contact")}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border-0 px-4 py-2 text-sm font-bold transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
              style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
            >
              {tp("footerRequestQuoteCta", "Request a Quote")}
            </button>
          </section>

          <nav aria-label={tp("footerExploreHeading", "Explore")}>
            <h2
              className="mb-4 mt-0 text-xs font-bold uppercase tracking-wider"
              style={{
                color: "var(--gk-red)",
                fontFamily: "var(--gk-font-body)",
              }}
            >
              {tp("footerExploreHeading", "Explore")}
            </h2>
            {renderLinks(exploreLinks)}
          </nav>

          <nav aria-label={tp("footerServicesHeading", "Services")}>
            <h2
              className="mb-4 mt-0 text-xs font-bold uppercase tracking-wider"
              style={{
                color: "var(--gk-red)",
                fontFamily: "var(--gk-font-body)",
              }}
            >
              {tp("footerServicesHeading", "Catering Services")}
            </h2>
            {renderLinks([
              {
                page: "services",
                label: tp("navServices", "All services"),
              },
            ])}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-3 text-xs opacity-80 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">{copyrightText}</p>
          {typeof onOpenPortal === "function" && (
            <button
              type="button"
              onClick={onOpenPortal}
              className="w-fit cursor-pointer rounded-sm border-0 bg-transparent p-0 text-left font-semibold hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("footerPortalLink", "Staff Portal")}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
