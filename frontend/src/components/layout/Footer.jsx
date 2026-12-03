import { useCallback } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { STANDARD_SERVICE_SLUGS } from "../../config/publicServices";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

const DARK_SURFACE_GRADIENT =
  "linear-gradient(180deg, rgba(18, 18, 22, 0.98) 0%, rgba(12, 12, 15, 1) 100%)";

export default function Footer({ onSelectPage, onOpenPortal }) {
  const { t, copy } = usePublicLanguage();
  const tp = t;

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const surfaceBackground = isDark ? DARK_SURFACE_GRADIENT : "var(--gk-white)";
  const currentYear = new Date().getFullYear();

  const navigateTo = useCallback(
    (page) => {
      if (typeof onSelectPage === "function") {
        onSelectPage(page);
      }
    },
    [onSelectPage]
  );

  const rawServices = Array.isArray(tp("servicesList")) ? tp("servicesList") : [];
  const serviceLinks = STANDARD_SERVICE_SLUGS.map((slug, idx) => ({
    page: slug,
    label:
      rawServices[idx]?.name ||
      tp(`serviceSlugs.${slug}`, slug.replace(/-/g, " ")),
  }));

  const exploreLinks = [
    { page: "home", label: tp("navHome", "Home") },
    { page: "menus", label: tp("navMenus", "Menus") },
    { page: "pricing", label: tp("navPricing", "Pricing") },
    { page: "gallery", label: tp("navGallery", "Gallery") },
    { page: "about", label: tp("navAbout", "About") },
    { page: "blog", label: tp("navBlog", "Blog") },
    { page: "testimonials", label: tp("navTestimonials", "Testimonials") },
    { page: "faq", label: tp("navFaq", "FAQ") },
    { page: "contact", label: tp("navContact", "Contact") },
  ];

  const renderLinks = (links) => (
    <ul className="space-y-2 list-none p-0 m-0">
      {links.map((item) => (
        <li key={item.page}>
          <button
            type="button"
            onClick={() => navigateTo(item.page)}
            className="text-sm font-medium bg-transparent border-0 p-0 cursor-pointer text-left transition-opacity hover:opacity-80"
            style={{ color: "var(--gk-text-body)" }}
          >
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  );

  const brandName = tp("brandName", copy?.brandName || "GistyKitchen");
  const tagline = tp(
    "footerTagline",
    copy?.footerTagline ||
      "Fresh event catering, live stations, and custom menus across Nairobi and the Rift Valley."
  );
  const regionLabel = tp(
    "footerRegionLabel",
    copy?.regionBadge || "Nairobi & Rift Valley · KES"
  );
  const contactSummary = tp(
    "footerContactSummary",
    copy?.footerContactSummary || "bookings@gistykitchen.co.ke · +254 700 000 000"
  );
  const copyrightText = tp(
    "footerCopyright",
    `${brandName} · ${currentYear}. ${tp("footerRightsReserved", "All rights reserved.")}`
  );

  return (
    <footer
      className="mt-14 border-t"
      style={{
        background: surfaceBackground,
        borderColor: "var(--gk-border)",
        color: "var(--gk-text-body)",
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* BRAND COLUMN */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigateTo("home")}
              aria-label={tp("navHome", "Home")}
              className="inline-flex items-center gap-2.5 bg-transparent border-0 p-0 cursor-pointer text-left"
            >
              <img
                src={logo}
                alt={brandName}
                className="h-10 w-auto object-contain rounded-lg"
              />
              <span
                className="text-base font-bold tracking-tight"
                style={{ color: "var(--gk-text-heading, var(--gk-text-body))" }}
              >
                {brandName}
              </span>
            </button>

            <p className="text-sm leading-relaxed opacity-85 m-0">
              {tagline}
            </p>

            <div className="space-y-1 text-xs font-semibold opacity-85">
              <p className="m-0" style={{ color: "var(--gk-red)" }}>
                {regionLabel}
              </p>
              <p className="m-0">{contactSummary}</p>
            </div>
          </div>

          {/* EXPLORE COLUMN */}
          <div>
            <h4
              className="text-xs font-bold uppercase tracking-wider mb-4"
              style={{ color: "var(--gk-red)" }}
            >
              {tp("footerExploreHeading", "Explore")}
            </h4>
            {renderLinks(exploreLinks)}
          </div>

          {/* SERVICES COLUMN (ALL 8 SLUGS) */}
          <div className="lg:col-span-2">
            <h4
              className="text-xs font-bold uppercase tracking-wider mb-4"
              style={{ color: "var(--gk-red)" }}
            >
              {tp("footerServicesHeading", "Catering Services")}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
              {renderLinks(serviceLinks.slice(0, 4))}
              {renderLinks(serviceLinks.slice(4, 8))}
            </div>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ borderColor: "var(--gk-border)" }}
        >
          <p className="m-0 opacity-80">{copyrightText}</p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo("contact")}
              className="font-semibold bg-transparent border-0 p-0 cursor-pointer hover:opacity-80"
              style={{ color: "var(--gk-red)" }}
            >
              {tp("footerRequestQuoteCta", "Request a Quote")}
            </button>

            {typeof onOpenPortal === "function" && (
              <button
                type="button"
                onClick={onOpenPortal}
                className="font-semibold bg-transparent border-0 p-0 cursor-pointer opacity-80 hover:opacity-100"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("footerPortalLink", "Staff Portal")}
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}