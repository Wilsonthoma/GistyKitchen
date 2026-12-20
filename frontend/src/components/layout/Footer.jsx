import { useCallback, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

const DARK_SURFACE_GRADIENT =
  "linear-gradient(180deg, rgba(30, 30, 34, 0.98) 0%, rgba(22, 22, 26, 1) 100%)";

const SPONSOR_BADGES = [
  {
    id: "kebs",
    name: "Kenya Bureau of Standards (KEBS)",
    shortLabel: "KEBS · Standards & Quality",
    imageUrl: "https://ms.kebs.go.ke/wp-content/uploads/2025/02/kebs_logo.png",
    badgeMark: "KEBS",
  },
  {
    id: "fao",
    name: "Food and Agriculture Organization (FAO)",
    shortLabel: "FAO · Food & Nutrition",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/d/db/FAO_logo.svg",
    badgeMark: "FAO",
  },
  {
    id: "who",
    name: "World Health Organization (WHO)",
    shortLabel: "WHO · Food Safety",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/2/26/World_Health_Organization_Logo.svg",
    badgeMark: "WHO",
  },
  {
    id: "moh-kenya",
    name: "Ministry of Health Kenya — Public Health",
    shortLabel: "Kenya Public Health",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/f/f6/Coat_of_arms_of_Kenya_%28Official%29.svg",
    badgeMark: "MoH · KE",
  },
  {
    id: "eco-friendly",
    name: "Sustainable & Eco-Friendly Catering",
    shortLabel: "Eco-Friendly Kitchen",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/4/44/Recycle001.svg",
    badgeMark: "ECO",
  },
];

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.7v3.2h2.8V21h3z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/254700000000",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-4.7A8.5 8.5 0 1 1 20.5 11.5Z" />
        <path d="M9.2 8.8c.2-.4.4-.4.7-.4h.6c.2 0 .4.1.5.4l.8 1.9c.1.2.1.5 0 .7l-.5.6c-.1.2-.2.4 0 .7.3.5.8 1.1 1.4 1.6.6.5 1.2.8 1.7 1 .2.1.5 0 .7-.2l.5-.6c.2-.2.4-.2.7-.1l1.8.8c.2.1.4.3.4.5v.6c0 .3-.1.6-.4.8-.4.3-1.1.6-2 .5-1.1-.1-2.5-.8-4-2.2-1.5-1.4-2.2-2.8-2.4-3.9-.1-.9.2-1.6.5-2Z" />
      </svg>
    ),
  },
];

function FireFlash({ direction = "left" }) {
  const isLeft = direction === "left";
  return (
    <svg
      viewBox="0 0 96 28"
      className={`h-6 w-16 sm:h-7 sm:w-20 shrink-0 ${
        isLeft ? "" : "scale-x-[-1]"
      }`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`gk-fire-grad-${direction}`}
          x1="96"
          y1="14"
          x2="0"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#f97316" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M94 14C76 11 64 5 46 8C34 10 26 6 16 9C24 11 28 13 22 14C28 15 24 17 16 19C26 22 34 18 46 20C64 23 76 17 94 14Z"
        fill={`url(#gk-fire-grad-${direction})`}
      />
      <path
        d="M92 14C74 12.5 58 12.5 38 14C58 15.5 74 15.5 92 14Z"
        fill="#fde047"
        fillOpacity="0.75"
      />
    </svg>
  );
}

export default function Footer({ onSelectPage, onOpenPortal }) {
  const { t } = usePublicLanguage();
  const tp = t;
  const { theme } = useTheme();
  const [failedLogos, setFailedLogos] = useState({});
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

  const leftNavLinks = [
    { page: "home", label: tp("navHome", "Home") },
    { page: "services", label: tp("navServices", "Services") },
    { page: "menus", label: tp("navMenus", "Menus") },
    { page: "pricing", label: tp("navPricing", "Pricing") },
  ];

  const rightNavLinks = [
    { page: "gallery", label: tp("navGallery", "Gallery") },
    { page: "about", label: tp("navAbout", "About") },
    { page: "contact", label: tp("navContact", "Contact") },
    { page: "faq", label: tp("navFaq", "FAQ") },
  ];

  const brandName = tp("brandName", "GistyKitchen");
  const copyrightText = `${brandName} · ${currentYear}. ${tp(
    "footerRightsReserved",
    "All rights reserved."
  )}`;

  const renderNavGroup = (links, alignClass) => (
    <ul
      className={`m-0 flex list-none flex-wrap items-center justify-center gap-x-5 gap-y-2.5 p-0 ${alignClass}`}
    >
      {links.map((item) => (
        <li key={item.page}>
          <button
            type="button"
            onClick={() => navigateTo(item.page)}
            className="cursor-pointer rounded-sm border-0 bg-transparent p-0 text-xs sm:text-sm font-medium transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2 whitespace-normal"
            style={{ color: "var(--gk-text-body)" }}
          >
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <footer
      className="mt-12 md:mt-16"
      style={{
        background: surfaceBackground,
        color: "var(--gk-text-body)",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          <nav
            aria-label={tp("footerLeftNavHeading", "Primary navigation")}
            className="order-2 lg:order-1"
          >
            {renderNavGroup(leftNavLinks, "lg:justify-end")}
          </nav>

          <div className="order-1 flex items-center justify-center gap-2 sm:gap-4 lg:order-2">
            <span className="hidden sm:block">
              <FireFlash direction="left" />
            </span>

            <div className="flex items-center gap-2 sm:gap-4">
              <span
                aria-hidden="true"
                className="hidden h-8 w-px sm:inline-block"
                style={{ backgroundColor: "var(--gk-border)" }}
              />

              <button
                type="button"
                onClick={() => navigateTo("home")}
                aria-label={tp("navHome", "Home")}
                className="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
                style={{ maxHeight: "100%" }}
              >
                <img
                  src={logo}
                  alt={brandName}
                  className="block"
                  style={{
                    width: "auto",
                    height: "clamp(2rem, 2.2vw + 1.2rem, 3.5rem)",
                    maxWidth: "clamp(6rem, 9vw + 3rem, 11rem)",
                    maxHeight: "3.5rem",
                    objectFit: "contain",
                  }}
                />
              </button>

              <span
                aria-hidden="true"
                className="hidden h-8 w-px sm:inline-block"
                style={{ backgroundColor: "var(--gk-border)" }}
              />
            </div>

            <span className="hidden sm:block">
              <FireFlash direction="right" />
            </span>
          </div>

          <nav
            aria-label={tp("footerRightNavHeading", "More pages")}
            className="order-3"
          >
            {renderNavGroup(rightNavLinks, "lg:justify-start")}
          </nav>
        </div>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
          <div
            className="flex items-center gap-2.5"
            aria-label={tp("footerSocialLabel", "Social media")}
          >
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.name}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
                style={{ color: "var(--gk-text-body)" }}
              >
                {social.icon}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs sm:text-sm">
            <a
              href="mailto:bookings@gistykitchen.co.ke"
              aria-label={`${tp(
                "contactEmailLabel",
                "Email"
              )}: bookings@gistykitchen.co.ke`}
              className="break-all font-medium transition-opacity hover:opacity-75"
              style={{ color: "var(--gk-text-body)" }}
            >
              bookings@gistykitchen.co.ke
            </a>
            <a
              href="tel:+254700000000"
              aria-label={`${tp(
                "contactPhoneLabel",
                "Phone"
              )}: +254 700 000 000`}
              className="font-medium transition-opacity hover:opacity-75 whitespace-nowrap"
              style={{ color: "var(--gk-text-body)" }}
            >
              +254 700 000 000
            </a>
          </div>
        </div>

        <div className="mt-8 space-y-2.5">
          <p
            className="m-0 text-center text-[10px] sm:text-[11px] font-bold uppercase tracking-wider opacity-75"
            style={{ color: "var(--gk-red)" }}
          >
            {tp(
              "footerSponsorsHeading",
              "Food Safety, Nutrition & Regulatory Partners"
            )}
          </p>

          <div
            className="footer-partner-carousel overflow-hidden"
            role="region"
            aria-label={tp(
              "footerSponsorsHeading",
              "Food Safety, Nutrition & Regulatory Partners"
            )}
          >
            <div className="footer-partner-track flex w-max">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  className="flex shrink-0 gap-2 sm:gap-3 pr-2 sm:pr-3"
                  role="list"
                  aria-hidden={copy === 1 ? "true" : undefined}
                >
                  {SPONSOR_BADGES.map((badge) => {
                    const showImage =
                      Boolean(badge.imageUrl) && !failedLogos[badge.id];
                    return (
                      <div
                        key={badge.id}
                        title={badge.name}
                        className="flex w-44 sm:w-56 shrink-0 items-center justify-center gap-2 sm:gap-2.5 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-left"
                        style={{
                          backgroundColor:
                            theme === "dark"
                              ? "rgba(255, 255, 255, 0.06)"
                              : "var(--gk-surface)",
                        }}
                        role="listitem"
                      >
                        {showImage ? (
                          <img
                            src={badge.imageUrl}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedLogos((prev) => ({
                                ...prev,
                                [badge.id]: true,
                              }))
                            }
                            style={{
                              height: "1.75rem",
                              width: "2.5rem",
                              flexShrink: 0,
                              borderRadius: "0.25rem",
                              backgroundColor: "rgba(255,255,255,0.95)",
                              objectFit: "contain",
                              padding: "0.125rem",
                              display: "block",
                            }}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="inline-flex h-7 shrink-0 items-center justify-center rounded px-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-wide"
                            style={{
                              backgroundColor: "var(--gk-red-soft)",
                              color: "var(--gk-red)",
                            }}
                          >
                            {badge.badgeMark}
                          </span>
                        )}
                        <span className="min-w-0 flex-1 truncate text-[10px] sm:text-xs font-semibold opacity-90">
                          {badge.shortLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 items-center gap-2 text-center text-[11px] sm:text-xs opacity-75 sm:grid-cols-[1fr_auto_1fr]">
          <p className="m-0 sm:col-start-2 break-words">{copyrightText}</p>
          <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap sm:col-start-3 sm:justify-self-end">
            <button
              type="button"
              onClick={() => navigateTo("privacy")}
              className="cursor-pointer border-0 bg-transparent p-0 font-semibold hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("navPrivacy", "Privacy")}
            </button>
            <button
              type="button"
              onClick={() => navigateTo("terms")}
              className="cursor-pointer border-0 bg-transparent p-0 font-semibold hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("navTerms", "Terms")}
            </button>
            {typeof onOpenPortal === "function" && (
              <button
                type="button"
                onClick={onOpenPortal}
                className="cursor-pointer border-0 bg-transparent p-0 font-semibold hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2"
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