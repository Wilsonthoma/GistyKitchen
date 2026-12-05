import { useCallback, useEffect, useRef, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import ThemeToggle from "../shared/ThemeToggle";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "sw", label: "Kiswahili" },
];

const SERVICE_SLUGS = [
  "weddings-receptions",
  "corporate-conferences",
  "graduations-family-gatherings",
  "private-parties-milestones",
  "tea-breaks-refreshments",
  "buffet-live-stations",
  "custom-dietary-menus",
  "onsite-crew-cleanup",
];

const DARK_CARD_GRADIENT =
  "linear-gradient(145deg, rgba(24, 24, 27, 0.98) 0%, rgba(15, 15, 18, 0.98) 100%)";

export default function Navbar({ activePage, onSelectPage }) {
  const { publicLang, setPublicLang, tp } = usePublicLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const surfaceBackground = isDark ? DARK_CARD_GRADIENT : "var(--gk-white)";
  const overlayBackground = isDark
    ? "rgba(0, 0, 0, 0.82)"
    : "rgba(15, 23, 42, 0.68)";

  const [openPanel, setOpenPanel] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);

  const navRef = useRef(null);
  const closeTimer = useRef(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => {
      setOpenPanel(null);
    }, 150);
  }, [cancelClose]);

  const openMenu = useCallback(
    (panel) => {
      cancelClose();
      setOpenPanel(panel);
    },
    [cancelClose]
  );

  useEffect(() => {
    return () => cancelClose();
  }, [cancelClose]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenPanel(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    setOpenPanel(null);
    setMobileOpen(false);
    setMobileSection(null);
  }, [activePage]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const navigateTo = useCallback(
    (page) => {
      cancelClose();
      setOpenPanel(null);
      setMobileOpen(false);
      setMobileSection(null);
      if (typeof onSelectPage === "function") {
        onSelectPage(page);
      }
    },
    [cancelClose, onSelectPage]
  );

  const toggleMobileSection = (section) => {
    setMobileSection((prev) => (prev === section ? null : section));
  };

  const rawServices = Array.isArray(tp("servicesList")) ? tp("servicesList") : [];
  const allServiceLinks = SERVICE_SLUGS.map((slug, idx) => ({
    page: slug,
    label: rawServices[idx]?.name || slug.replace(/-/g, " "),
  }));

  const midpoint = Math.ceil(allServiceLinks.length / 2);
  const serviceColumns = [
    {
      heading: tp("navServicesGroupPrimary") || tp("navServices"),
      items: allServiceLinks.slice(0, midpoint),
    },
    {
      heading: tp("navServicesGroupSecondary") || tp("navMenus"),
      items: allServiceLinks.slice(midpoint),
    },
  ];

  const desktopMenuColumns = [
    {
      heading: tp("navGroupMenus") || tp("navMenus"),
      items: [
        { page: "menus", label: tp("navMenus") },
        { page: "gallery", label: tp("navGallery") },
      ],
    },
    {
      heading: tp("navGroupCompany") || tp("navAbout"),
      items: [
        { page: "about", label: tp("navAbout") },
        { page: "blog", label: tp("navBlog") },
        { page: "testimonials", label: tp("navTestimonials") },
      ],
    },
    {
      heading: tp("navGroupHelp") || tp("navFaq"),
      items: [{ page: "faq", label: tp("navFaq") }],
    },
  ];

  const mobileMenuColumns = [
    {
      heading: tp("navGroupMenus") || tp("navMenus"),
      items: [
        { page: "menus", label: tp("navMenus") },
        { page: "pricing", label: tp("navPricing") },
        { page: "gallery", label: tp("navGallery") },
      ],
    },
    {
      heading: tp("navGroupCompany") || tp("navAbout"),
      items: [
        { page: "about", label: tp("navAbout") },
        { page: "contact", label: tp("navContact") },
        { page: "blog", label: tp("navBlog") },
        { page: "testimonials", label: tp("navTestimonials") },
      ],
    },
    {
      heading: tp("navGroupHelp") || tp("navFaq"),
      items: [{ page: "faq", label: tp("navFaq") }],
    },
  ];

  const renderMegaPanel = () => {
    if (openPanel === "menu") {
      return (
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
            {desktopMenuColumns.map((col) => (
              <div key={col.heading}>
                <h4
                  className="text-xs font-bold uppercase tracking-wider mb-4"
                  style={{ color: "var(--gk-red)" }}
                >
                  {col.heading}
                </h4>
                <ul className="space-y-2.5 list-none p-0 m-0">
                  {col.items.map((item) => (
                    <li key={`${col.heading}-${item.page}`}>
                      <button
                        type="button"
                        onClick={() => navigateTo(item.page)}
                        className="text-sm font-semibold cursor-pointer bg-transparent border-0 p-0 text-left transition-colors hover:opacity-80"
                        style={{
                          color:
                            activePage === item.page
                              ? "var(--gk-red)"
                              : "var(--gk-text-body)",
                        }}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (openPanel === "services") {
      return (
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="mb-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigateTo("services")}
              className="text-xs font-bold uppercase tracking-wider underline bg-transparent border-0 p-0 cursor-pointer"
              style={{ color: "var(--gk-red)" }}
            >
              {tp("viewAllServicesLabel") || tp("navServices")}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
            {serviceColumns.map((col) => (
              <div key={col.heading}>
                <h4
                  className="text-xs font-bold uppercase tracking-wider mb-4"
                  style={{ color: "var(--gk-red)" }}
                >
                  {col.heading}
                </h4>
                <ul className="space-y-2.5 list-none p-0 m-0">
                  {col.items.map((item) => (
                    <li key={item.page}>
                      <button
                        type="button"
                        onClick={() => navigateTo(item.page)}
                        className="text-sm font-semibold cursor-pointer bg-transparent border-0 p-0 text-left transition-colors hover:opacity-80"
                        style={{
                          color:
                            activePage === item.page
                              ? "var(--gk-red)"
                              : "var(--gk-text-body)",
                        }}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (openPanel === "language") {
      return (
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="max-w-md mx-auto">
            <h4
              className="text-xs font-bold uppercase tracking-wider mb-4 text-center"
              style={{ color: "var(--gk-red)" }}
            >
              {tp("chooseLanguageLabel")}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              {LANGUAGES.map((lang) => {
                const selected = publicLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setPublicLang(lang.code);
                      setOpenPanel(null);
                    }}
                    className="flex items-center justify-center px-5 py-4 rounded-xl text-sm font-bold cursor-pointer transition-all"
                    style={{
                      backgroundColor: selected
                        ? "var(--gk-red-soft)"
                        : "var(--gk-surface)",
                      color: selected ? "var(--gk-red)" : "var(--gk-text-body)",
                      border: selected
                        ? "1px solid var(--gk-red)"
                        : "1px solid var(--gk-border-subtle)",
                    }}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const hasBackdrop = Boolean(openPanel || mobileOpen);
  const isDedicatedServiceActive =
    SERVICE_SLUGS.includes(activePage) ||
    activePage === "services" ||
    activePage === "service-detail";
  const activeLanguageLabel =
    LANGUAGES.find((l) => l.code === publicLang)?.label || "English";

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{
        background: surfaceBackground,
        borderColor: "var(--gk-border)",
      }}
    >
      <div ref={navRef} className="relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="relative flex items-center justify-between h-16 md:h-[70px] gap-3">
            {/* LEFT ZONE */}
            <div className="flex items-center gap-2 md:gap-3 min-w-0 shrink-0">
              <button
                type="button"
                onClick={() => navigateTo("home")}
                aria-label={tp("navHome")}
                className="flex items-center bg-transparent border-0 p-0 cursor-pointer shrink-0"
              >
                <img
                  src={logo}
                  alt={tp("brandName")}
                  className="h-10 md:h-11 w-auto object-contain rounded-lg"
                />
              </button>

              <button
                type="button"
                onMouseEnter={() => openMenu("menu")}
                onMouseLeave={scheduleClose}
                onClick={() =>
                  setOpenPanel((prev) => (prev === "menu" ? null : "menu"))
                }
                aria-expanded={openPanel === "menu"}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    openPanel === "menu" ? "var(--gk-surface)" : "transparent",
                  color:
                    openPanel === "menu"
                      ? "var(--gk-red)"
                      : "var(--gk-text-body)",
                  border: "none",
                }}
              >
                <span>{tp("navMenuLabel")}</span>
                <span
                  className={`text-xs transition-transform duration-200 ${
                    openPanel === "menu" ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>
              </button>

              <button
                type="button"
                onMouseEnter={() => openMenu("language")}
                onMouseLeave={scheduleClose}
                onClick={() =>
                  setOpenPanel((prev) =>
                    prev === "language" ? null : "language"
                  )
                }
                aria-expanded={openPanel === "language"}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    openPanel === "language"
                      ? "var(--gk-surface)"
                      : "transparent",
                  color:
                    openPanel === "language"
                      ? "var(--gk-red)"
                      : "var(--gk-text-body)",
                  border: "none",
                }}
              >
                <span>{activeLanguageLabel}</span>
                <span
                  className={`text-xs transition-transform duration-200 ${
                    openPanel === "language" ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>
              </button>
            </div>

            {/* CENTER ZONE */}
            <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-1">
              <button
                type="button"
                onMouseEnter={() => openMenu("services")}
                onMouseLeave={scheduleClose}
                onClick={() =>
                  setOpenPanel((prev) =>
                    prev === "services" ? null : "services"
                  )
                }
                aria-expanded={openPanel === "services"}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    openPanel === "services" || isDedicatedServiceActive
                      ? "var(--gk-surface)"
                      : "transparent",
                  color:
                    openPanel === "services" || isDedicatedServiceActive
                      ? "var(--gk-red)"
                      : "var(--gk-text-body)",
                  border: "none",
                }}
              >
                <span>{tp("navServices")}</span>
                <span
                  className={`text-xs transition-transform duration-200 ${
                    openPanel === "services" ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo("pricing")}
                className="inline-flex items-center px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    activePage === "pricing"
                      ? "var(--gk-surface)"
                      : "transparent",
                  color:
                    activePage === "pricing"
                      ? "var(--gk-red)"
                      : "var(--gk-text-body)",
                  border: "none",
                }}
              >
                {tp("navPricing")}
              </button>

              <button
                type="button"
                onClick={() => navigateTo("contact")}
                className="inline-flex items-center px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    activePage === "contact"
                      ? "var(--gk-surface)"
                      : "transparent",
                  color:
                    activePage === "contact"
                      ? "var(--gk-red)"
                      : "var(--gk-text-body)",
                  border: "none",
                }}
              >
                {tp("navContact")}
              </button>
            </div>

            {/* RIGHT ZONE */}
            <div className="flex items-center justify-end gap-1.5 md:gap-2 min-w-0 shrink-0">
              <ThemeToggle />

              <button
                type="button"
                onClick={() => {
                  setOpenPanel(null);
                  setMobileOpen((prev) => !prev);
                }}
                aria-label={mobileOpen ? tp("closeMenuLabel") : tp("openMenuLabel")}
                className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold cursor-pointer"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  color: "var(--gk-text-body)",
                  border: "1px solid var(--gk-border-subtle)",
                }}
              >
                {mobileOpen ? "×" : "☰"}
              </button>
            </div>
          </div>
        </div>

        {/* DESKTOP DROPDOWN PANEL */}
        {openPanel && (
          <div
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            className="hidden md:block border-t"
            style={{
              background: surfaceBackground,
              borderColor: "var(--gk-border)",
            }}
          >
            {renderMegaPanel()}
          </div>
        )}

        {/* MOBILE DRAWER */}
        {mobileOpen && (
          <div
            className="md:hidden border-t max-h-[80vh] overflow-y-auto px-6 py-5 space-y-4"
            style={{
              background: surfaceBackground,
              borderColor: "var(--gk-border)",
            }}
          >
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSection("services")}
                className="w-full flex items-center justify-between py-2 text-sm font-bold bg-transparent border-0 cursor-pointer"
                style={{ color: "var(--gk-text-body)" }}
              >
                <span>{tp("navServices")}</span>
                <span>{mobileSection === "services" ? "−" : "+"}</span>
              </button>
              {mobileSection === "services" && (
                <ul className="mt-2 space-y-2 pl-3 list-none">
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo("services")}
                      className="text-sm font-bold bg-transparent border-0 p-0 cursor-pointer text-left"
                      style={{ color: "var(--gk-red)" }}
                    >
                      {tp("viewAllServicesLabel") || tp("navServices")}
                    </button>
                  </li>
                  {allServiceLinks.map((item) => (
                    <li key={item.page}>
                      <button
                        type="button"
                        onClick={() => navigateTo(item.page)}
                        className="text-sm font-medium bg-transparent border-0 p-0 cursor-pointer text-left"
                        style={{
                          color:
                            activePage === item.page
                              ? "var(--gk-red)"
                              : "var(--gk-text-body)",
                        }}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {mobileMenuColumns.map((col) => (
              <div key={col.heading}>
                <h4
                  className="text-xs font-bold uppercase tracking-wider mb-2"
                  style={{ color: "var(--gk-red)" }}
                >
                  {col.heading}
                </h4>
                <ul className="space-y-2 pl-3 list-none m-0">
                  {col.items.map((item) => (
                    <li key={`${col.heading}-${item.page}`}>
                      <button
                        type="button"
                        onClick={() => navigateTo(item.page)}
                        className="text-sm font-medium bg-transparent border-0 p-0 cursor-pointer text-left"
                        style={{
                          color:
                            activePage === item.page
                              ? "var(--gk-red)"
                              : "var(--gk-text-body)",
                        }}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="pt-2 border-t" style={{ borderColor: "var(--gk-border)" }}>
              <div className="grid grid-cols-2 gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setPublicLang(lang.code)}
                    className="py-2 px-3 rounded-lg text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor:
                        publicLang === lang.code
                          ? "var(--gk-red-soft)"
                          : "var(--gk-surface)",
                      color:
                        publicLang === lang.code
                          ? "var(--gk-red)"
                          : "var(--gk-text-body)",
                      border: "1px solid var(--gk-border-subtle)",
                    }}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {hasBackdrop && (
        <div
          onClick={() => {
            setOpenPanel(null);
            setMobileOpen(false);
          }}
          className="fixed inset-0 top-16 md:top-[70px] -z-10"
          style={{ backgroundColor: overlayBackground }}
        />
      )}
    </header>
  );
}