import { useCallback, useEffect, useRef, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { STANDARD_SERVICE_SLUGS } from "../../config/publicServices";
import ThemeToggle from "../shared/ThemeToggle";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

const DARK_CARD_GRADIENT =
  "linear-gradient(145deg, rgba(36, 36, 40, 0.99) 0%, rgba(24, 24, 28, 0.99) 100%)";

function NavbarContent({ activePage, onSelectPage }) {
  const { language, setLanguage, t, copy } = usePublicLanguage();
  const publicLang = language;
  const setPublicLang = setLanguage;
  const tp = t;

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const surfaceBackground = isDark ? DARK_CARD_GRADIENT : "var(--gk-white)";
  const overlayBackground = isDark
    ? "rgba(26, 26, 28, 0.72)"
    : "rgba(15, 23, 42, 0.36)";

  const [openPanel, setOpenPanel] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);

  const navRef = useRef(null);
  const closeTimer = useRef(null);

  const languages = [
    { code: "en", label: tp("language.en", copy?.language?.en || "English") },
    { code: "sw", label: tp("language.sw", copy?.language?.sw || "Kiswahili") },
  ];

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
    }, 180);
  }, [cancelClose]);

  const openMenu = useCallback(
    (panel) => {
      cancelClose();
      setOpenPanel(panel);
    },
    [cancelClose]
  );

  const closeMenuImmediately = useCallback(() => {
    cancelClose();
    setOpenPanel(null);
  }, [cancelClose]);

  useEffect(() => {
    return () => cancelClose();
  }, [cancelClose]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenPanel(null);
        setMobileOpen(false);
        setMobileSection(null);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setOpenPanel(null);
        setMobileOpen(false);
        setMobileSection(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
        setMobileSection(null);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
  const allServiceLinks = STANDARD_SERVICE_SLUGS.map((slug, idx) => ({
    page: slug,
    label:
      rawServices[idx]?.name ||
      tp(`serviceSlugs.${slug}`, slug.replace(/-/g, " ")),
  }));

  const exploreLinks = [
    { page: "menus", label: tp("navMenus") },
    { page: "gallery", label: tp("navGallery") },
    { page: "about", label: tp("navAbout") },
    { page: "blog", label: tp("navBlog") },
    { page: "testimonials", label: tp("navTestimonials") },
    { page: "faq", label: tp("navFaq") },
    { page: "privacy", label: tp("navPrivacy") },
    { page: "terms", label: tp("navTerms") },
  ];

  const renderLinkGrid = (items, className) => (
    <div className={className}>
      {items.map((item) => {
        const isActive = activePage === item.page;
        return (
          <button
            key={item.page}
            type="button"
            onClick={() => navigateTo(item.page)}
            className="min-h-11 w-fit max-w-full cursor-pointer px-3.5 py-2.5 text-left text-sm font-medium no-underline transition-colors hover:no-underline"
            style={{
              backgroundColor: "transparent",
              color: isActive ? "var(--gk-red)" : "var(--gk-text-body)",
              border: "none",
              textDecoration: "none",
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );

  const renderMegaPanel = () => {
    if (openPanel === "menu") {
      return (
        <div key="panel-menu" id="navbar-explore-panel">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
            {renderLinkGrid(
              exploreLinks,
              "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 items-start gap-x-2 gap-y-1"
            )}
          </div>
        </div>
      );
    }

    if (openPanel === "services") {
      return (
        <div key="panel-services" id="navbar-services-panel">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
            {renderLinkGrid(
              allServiceLinks,
              "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-start gap-x-2 gap-y-1"
            )}
          </div>
        </div>
      );
    }

    if (openPanel === "language") {
      return (
        <div key="panel-language" id="navbar-language-panel">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <div className="max-w-md mx-auto">
              <div className="grid grid-cols-2 gap-3">
                {languages.map((lang) => {
                  const selected = publicLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setPublicLang(lang.code);
                        setOpenPanel(null);
                      }}
                      className="flex items-center justify-center px-4 py-3.5 rounded-xl text-sm font-medium cursor-pointer transition-all"
                      style={{
                        backgroundColor: selected
                          ? "var(--gk-red-soft)"
                          : "var(--gk-surface)",
                        color: selected
                          ? "var(--gk-red)"
                          : "var(--gk-text-body)",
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
        </div>
      );
    }

    return null;
  };

  const hasBackdrop = Boolean(openPanel || mobileOpen);
  const isDedicatedServiceActive =
    STANDARD_SERVICE_SLUGS.includes(activePage) ||
    activePage === "services" ||
    activePage === "service-detail";
  const activeLanguageLabel =
    languages.find((l) => l.code === publicLang)?.label ||
    tp("language.en", "English");
  const chooseLanguageLabel = tp(
    "chooseLanguageLabel",
    publicLang === "sw" ? "Chagua lugha" : "Choose language"
  );

  return (
    <>
      <header
        onMouseLeave={scheduleClose}
        onMouseEnter={cancelClose}
        className="fixed top-0 left-0 right-0 z-50 shadow-sm"
        style={{
          background: surfaceBackground,
        }}
      >
        <div ref={navRef} className="relative">
          <div className="max-w-6xl mx-auto px-2.5 sm:px-6">
            <div className="relative flex items-center justify-between h-14 sm:h-16 md:h-[70px] gap-1.5 sm:gap-3 min-w-0">
              {/* LEFT ZONE */}
              <div className="flex items-center gap-1 sm:gap-3 min-w-0 shrink">
                <button
                  type="button"
                  onMouseEnter={closeMenuImmediately}
                  onClick={() => navigateTo("home")}
                  aria-label={tp("navHome")}
                  className="flex items-center bg-transparent border-0 p-0 cursor-pointer shrink min-w-0 max-w-full"
                >
                  <img
                    src={logo}
                    alt={tp("brandName")}
                    className="h-7 sm:h-12 md:h-14 w-auto max-w-[100px] sm:max-w-[180px] object-contain rounded-lg"
                  />
                </button>

                <button
                  type="button"
                  onMouseEnter={() => openMenu("menu")}
                  onClick={() => openMenu("menu")}
                  aria-expanded={openPanel === "menu"}
                  aria-controls="navbar-explore-panel"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer no-underline transition-colors hover:no-underline"
                  style={{
                    backgroundColor:
                      openPanel === "menu" ? "var(--gk-surface)" : "transparent",
                    color:
                      openPanel === "menu"
                        ? "var(--gk-red)"
                        : "var(--gk-text-body)",
                    border: "none",
                    textDecoration: "none",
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
                  onMouseEnter={() => openMenu("services")}
                  onClick={() => openMenu("services")}
                  aria-expanded={openPanel === "services"}
                  aria-controls="navbar-services-panel"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer no-underline transition-colors whitespace-nowrap hover:no-underline"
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
                    textDecoration: "none",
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
              </div>

              {/* TABLET & DESKTOP NAVIGATION */}
              <nav
                aria-label={tp("primaryNavigationLabel")}
                className="hidden md:flex xl:absolute xl:left-1/2 xl:-translate-x-1/2 items-center gap-1"
              >
                <button
                  type="button"
                  onMouseEnter={closeMenuImmediately}
                  onClick={() => navigateTo("pricing")}
                  className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer no-underline transition-colors whitespace-nowrap hover:no-underline"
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
                    textDecoration: "none",
                  }}
                >
                  {tp("navPackages")}
                </button>

                <button
                  type="button"
                  onMouseEnter={closeMenuImmediately}
                  onClick={() => navigateTo("contact")}
                  className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer no-underline transition-colors whitespace-nowrap hover:no-underline"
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
                    textDecoration: "none",
                  }}
                >
                  {tp("navContact")}
                </button>
              </nav>

              {/* RIGHT ZONE */}
              <div className="flex items-center justify-end gap-1 sm:gap-2 min-w-0 shrink-0">
                <button
                  type="button"
                  onMouseEnter={() => openMenu("language")}
                  onClick={() => openMenu("language")}
                  aria-expanded={openPanel === "language"}
                  aria-controls="navbar-language-panel"
                  className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-semibold cursor-pointer no-underline transition-colors whitespace-nowrap hover:no-underline"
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
                    textDecoration: "none",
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

                <div onMouseEnter={closeMenuImmediately}>
                  <ThemeToggle />
                </div>

                {/* Small-screen hamburger only (< md) */}
                <button
                  type="button"
                  onClick={() => {
                    setOpenPanel(null);
                    setMobileSection(null);
                    setMobileOpen((prev) => !prev);
                  }}
                  aria-expanded={mobileOpen}
                  aria-controls="navbar-mobile-panel"
                  aria-label={
                    mobileOpen ? tp("closeMenuLabel") : tp("openMenuLabel")
                  }
                  className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-base sm:text-lg font-bold cursor-pointer shrink-0 no-underline"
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

          {/* Medium, large tablet & desktop hover dropdown */}
          {openPanel && (
            <div
              onMouseEnter={cancelClose}
              className="hidden md:block shadow-xl"
              style={{
                background: surfaceBackground,
              }}
            >
              {renderMegaPanel()}
            </div>
          )}

          {/* Small-screen dropdown menu (< md) */}
          {mobileOpen && (
            <div
              id="navbar-mobile-panel"
              className="md:hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-3 sm:px-6 py-3 sm:py-4 space-y-2 sm:space-y-2.5 shadow-2xl"
              style={{
                background: surfaceBackground,
              }}
            >
              {/* Services dropdown */}
              <div
                className="rounded-xl border overflow-hidden"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  borderColor:
                    mobileSection === "services"
                      ? "var(--gk-red)"
                      : "var(--gk-border-subtle)",
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleMobileSection("services")}
                  aria-expanded={mobileSection === "services"}
                  aria-controls="navbar-mobile-services"
                  className="w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 sm:py-2.5 flex items-center justify-between text-[13px] sm:text-sm font-semibold bg-transparent border-0 cursor-pointer no-underline hover:no-underline"
                  style={{
                    color:
                      mobileSection === "services" || isDedicatedServiceActive
                        ? "var(--gk-red)"
                        : "var(--gk-text-body)",
                  }}
                >
                  <span>{tp("navServices")}</span>
                  <span
                    className={`text-xs transition-transform duration-200 ${
                      mobileSection === "services" ? "rotate-180" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>

                {mobileSection === "services" && (
                  <div
                    id="navbar-mobile-services"
                    className="px-2.5 pb-2.5 pt-2"
                  >
                    {renderLinkGrid(
                      allServiceLinks,
                      "grid grid-cols-1 sm:grid-cols-2 gap-2"
                    )}
                  </div>
                )}
              </div>

              {/* Explore dropdown */}
              <div
                className="rounded-xl border overflow-hidden"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  borderColor:
                    mobileSection === "explore"
                      ? "var(--gk-red)"
                      : "var(--gk-border-subtle)",
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleMobileSection("explore")}
                  aria-expanded={mobileSection === "explore"}
                  aria-controls="navbar-mobile-explore"
                  className="w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 sm:py-2.5 flex items-center justify-between text-[13px] sm:text-sm font-semibold bg-transparent border-0 cursor-pointer no-underline hover:no-underline"
                  style={{
                    color:
                      mobileSection === "explore"
                        ? "var(--gk-red)"
                        : "var(--gk-text-body)",
                  }}
                >
                  <span>{tp("navMenuLabel")}</span>
                  <span
                    className={`text-xs transition-transform duration-200 ${
                      mobileSection === "explore" ? "rotate-180" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>

                {mobileSection === "explore" && (
                  <div
                    id="navbar-mobile-explore"
                    className="px-2.5 pb-2.5 pt-2"
                  >
                    {renderLinkGrid(
                      exploreLinks,
                      "grid grid-cols-2 sm:grid-cols-3 gap-2"
                    )}
                  </div>
                )}
              </div>

              {/* Language dropdown */}
              <div
                className="rounded-xl border overflow-hidden"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  borderColor:
                    mobileSection === "language"
                      ? "var(--gk-red)"
                      : "var(--gk-border-subtle)",
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleMobileSection("language")}
                  aria-expanded={mobileSection === "language"}
                  aria-controls="navbar-mobile-language"
                  className="w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 sm:py-2.5 flex items-center justify-between text-[13px] sm:text-sm font-semibold bg-transparent border-0 cursor-pointer no-underline hover:no-underline"
                  style={{
                    color:
                      mobileSection === "language"
                        ? "var(--gk-red)"
                        : "var(--gk-text-body)",
                  }}
                >
                  <span>
                    {chooseLanguageLabel}: {activeLanguageLabel}
                  </span>
                  <span
                    className={`text-xs transition-transform duration-200 ${
                      mobileSection === "language" ? "rotate-180" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>

                {mobileSection === "language" && (
                  <div
                    id="navbar-mobile-language"
                    className="px-2.5 pb-2.5 pt-2 grid grid-cols-2 gap-2"
                  >
                    {languages.map((lang) => {
                      const selected = publicLang === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            setPublicLang(lang.code);
                            setMobileSection(null);
                            setMobileOpen(false);
                          }}
                          className="min-h-[36px] sm:min-h-[40px] py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-sm font-medium cursor-pointer no-underline hover:no-underline"
                          style={{
                            backgroundColor: selected
                              ? "var(--gk-red-soft)"
                              : "transparent",
                            color: selected
                              ? "var(--gk-red)"
                              : "var(--gk-text-body)",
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
                )}
              </div>

              {/* Direct Quick Links (Pricing & Contact) */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigateTo("pricing")}
                  className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[13px] sm:text-sm font-medium text-center cursor-pointer no-underline hover:no-underline"
                  style={{
                    backgroundColor:
                      activePage === "pricing"
                        ? "var(--gk-red-soft)"
                        : "var(--gk-surface)",
                    color:
                      activePage === "pricing"
                        ? "var(--gk-red)"
                        : "var(--gk-text-body)",
                    border:
                      activePage === "pricing"
                        ? "1px solid var(--gk-red)"
                        : "1px solid var(--gk-border-subtle)",
                  }}
                >
                  {tp("navPackages")}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("contact")}
                  className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[13px] sm:text-sm font-medium text-center cursor-pointer no-underline hover:no-underline"
                  style={{
                    backgroundColor:
                      activePage === "contact"
                        ? "var(--gk-red-soft)"
                        : "var(--gk-surface)",
                    color:
                      activePage === "contact"
                        ? "var(--gk-red)"
                        : "var(--gk-text-body)",
                    border:
                      activePage === "contact"
                        ? "1px solid var(--gk-red)"
                        : "1px solid var(--gk-border-subtle)",
                  }}
                >
                  {tp("navContact")}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* OPAQUE BACKDROP OVER THE REST OF THE SCREEN */}
      {hasBackdrop && (
        <div
          aria-hidden="true"
          onMouseEnter={scheduleClose}
          onClick={() => {
            setOpenPanel(null);
            setMobileOpen(false);
            setMobileSection(null);
          }}
          className="fixed inset-0 top-14 sm:top-16 md:top-[70px] z-40 transition-opacity"
          style={{
            backgroundColor: overlayBackground,
            backdropFilter: "blur(2px)",
          }}
        />
      )}
    </>
  );
}

export default function Navbar(props) {
  return <NavbarContent key={props.activePage} {...props} />;
} 