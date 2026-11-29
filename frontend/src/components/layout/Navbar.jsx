import { useCallback, useEffect, useRef, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import ThemeToggle from "../ThemeToggle";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "sw", label: "Kiswahili" },
];

export default function Navbar({
  activePage,
  onSelectPage,
  user,
  onOpenPortal,
  onLogout,
}) {
  const { publicLang, setPublicLang, tp } = usePublicLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [openPanel, setOpenPanel] = useState(null); // "menu" | "language" | "account" | null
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

  const navigateTo = (page) => {
    cancelClose();
    onSelectPage(page);
    setOpenPanel(null);
    setMobileOpen(false);
    setMobileSection(null);
  };

  const toggleMobileSection = (section) => {
    setMobileSection((prev) => (prev === section ? null : section));
  };

  const initials = (user?.username || user?.name || "U")
    .slice(0, 2)
    .toUpperCase();

  // Desktop mega-menu items (excludes Menus, Pricing, and Contact shown in the center bar)
  const desktopMenuColumns = [
    {
      heading: publicLang === "sw" ? "Huduma na Picha" : "Catering & Showcase",
      items: [
        { page: "services", label: tp("navServices") },
        { page: "gallery", label: tp("navGallery") },
      ],
    },
    {
      heading: publicLang === "sw" ? "Kampuni" : "Company",
      items: [
        { page: "about", label: tp("navAbout") },
        { page: "blog", label: tp("navBlog") },
        { page: "testimonials", label: tp("navTestimonials") },
      ],
    },
    {
      heading: publicLang === "sw" ? "Msaada" : "Help",
      items: [{ page: "faq", label: tp("navFaq") }],
    },
  ];

  // Mobile menu includes all public pages since the center bar is hidden on small screens
  const mobileMenuColumns = [
    {
      heading: publicLang === "sw" ? "Upishi na Vifurushi" : "Catering & Menus",
      items: [
        { page: "services", label: tp("navServices") },
        { page: "menus", label: tp("navMenus") },
        { page: "pricing", label: tp("navPricing") },
        { page: "gallery", label: tp("navGallery") },
      ],
    },
    {
      heading: publicLang === "sw" ? "Kampuni" : "Company",
      items: [
        { page: "about", label: tp("navAbout") },
        { page: "contact", label: tp("navContact") },
        { page: "blog", label: tp("navBlog") },
        { page: "testimonials", label: tp("navTestimonials") },
      ],
    },
    {
      heading: publicLang === "sw" ? "Msaada" : "Help",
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

    if (openPanel === "language") {
      return (
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="max-w-md mx-auto">
            <h4
              className="text-xs font-bold uppercase tracking-wider mb-4 text-center"
              style={{ color: "var(--gk-red)" }}
            >
              {publicLang === "sw" ? "Chagua Lugha" : "Choose Language"}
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
                      border: `1px solid ${
                        selected ? "var(--gk-red)" : "var(--gk-border)"
                      }`,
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

    if (openPanel === "account" && user) {
      return (
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 items-start">
            <div>
              <h4
                className="text-xs font-bold uppercase tracking-wider mb-3"
                style={{ color: "var(--gk-red)" }}
              >
                {tp("portal")}
              </h4>
              <p className="text-sm font-semibold mb-3">
                {user.username} ({(user.roles || []).join(", ") || "Staff"})
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpenPanel(null);
                  onOpenPortal();
                }}
                className="gk-btn gk-btn-red text-xs"
              >
                {publicLang === "sw" ? "Fungua Dashibodi" : "Open Workspace"}
              </button>
            </div>

            <div>
              <h4
                className="text-xs font-bold uppercase tracking-wider mb-3"
                style={{ color: "var(--gk-red)" }}
              >
                {publicLang === "sw" ? "Akaunti" : "Session"}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setOpenPanel(null);
                  onLogout();
                }}
                className="gk-btn gk-btn-white text-xs"
                style={{ color: "var(--gk-red)" }}
              >
                {tp("signOut")}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{
        backgroundColor: "var(--gk-white)",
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
                aria-label="GistyKitchen Home"
                className="flex items-center bg-transparent border-0 p-0 cursor-pointer shrink-0"
              >
                <span
                  className="text-xl md:text-2xl font-bold tracking-tight"
                  style={{
                    fontFamily: "var(--gk-font-heading)",
                    color: "var(--gk-red)",
                  }}
                >
                  {tp("brandName")}
                </span>
              </button>

              {/* Menu trigger — opens on hover */}
              <button
                type="button"
                onMouseEnter={() => openMenu("menu")}
                onMouseLeave={scheduleClose}
                onClick={() =>
                  setOpenPanel((prev) => (prev === "menu" ? null : "menu"))
                }
                aria-expanded={openPanel === "menu"}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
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
                <span>{publicLang === "sw" ? "Menyu Kuu" : "Menu"}</span>
                <span
                  className={`text-xs transition-transform duration-200 ${
                    openPanel === "menu" ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>
              </button>

              {/* Language trigger — opens on hover */}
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
                <span>
                  {LANGUAGES.find((l) => l.code === publicLang)?.label ||
                    "English"}
                </span>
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
                onClick={() => navigateTo("menus")}
                className="inline-flex items-center px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    activePage === "menus" ? "var(--gk-surface)" : "transparent",
                  color:
                    activePage === "menus"
                      ? "var(--gk-red)"
                      : "var(--gk-text-body)",
                  border: "none",
                }}
              >
                {tp("navMenus")}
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

              {user && (
                <button
                  type="button"
                  onMouseEnter={() => openMenu("account")}
                  onMouseLeave={scheduleClose}
                  onClick={() =>
                    setOpenPanel((prev) =>
                      prev === "account" ? null : "account"
                    )
                  }
                  aria-expanded={openPanel === "account"}
                  className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: "var(--gk-surface)",
                    color: "var(--gk-text-body)",
                    border: `1px solid ${
                      openPanel === "account"
                        ? "var(--gk-red)"
                        : "var(--gk-border)"
                    }`,
                  }}
                >
                  <span className="w-6 h-6 rounded-full gk-btn-red flex items-center justify-center text-[11px] font-bold">
                    {initials}
                  </span>
                  <span>{user.username || tp("portal")}</span>
                  <span
                    className={`transition-transform duration-200 ${
                      openPanel === "account" ? "rotate-180" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>
              )}

              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold cursor-pointer"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  color: "var(--gk-text-body)",
                  border: "1px solid var(--gk-border)",
                }}
              >
                {mobileOpen ? "×" : "☰"}
              </button>
            </div>
          </div>
        </div>

        {/* DESKTOP BACKDROP */}
        {openPanel && (
          <div
            aria-hidden="true"
            onClick={() => setOpenPanel(null)}
            className="hidden md:block fixed inset-x-0 top-[70px] bottom-0 z-30"
            style={{
              backgroundColor: isDark
                ? "rgba(0, 0, 0, 0.72)"
                : "rgba(15, 23, 42, 0.45)",
            }}
          />
        )}

        {/* DESKTOP MEGA PANEL */}
        {openPanel && (
          <div
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            className="hidden md:block absolute top-full left-0 right-0 border-t shadow-xl z-40"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            {renderMegaPanel()}
          </div>
        )}

        {/* MOBILE PANEL */}
        {mobileOpen && (
          <div
            className="md:hidden absolute top-full left-0 right-0 border-t shadow-xl max-h-[calc(100vh-64px)] overflow-y-auto z-40"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <div className="max-w-6xl mx-auto px-6 py-3 space-y-1">
              <MobileAccordion
                label={`${publicLang === "sw" ? "Lugha" : "Language"} · ${
                  LANGUAGES.find((l) => l.code === publicLang)?.label ||
                  "English"
                }`}
                open={mobileSection === "language"}
                onToggle={() => toggleMobileSection("language")}
              >
                {LANGUAGES.map((lang) => {
                  const selected = publicLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setPublicLang(lang.code);
                        setMobileSection(null);
                      }}
                      className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm font-semibold cursor-pointer border-0 text-left"
                      style={{
                        backgroundColor: selected
                          ? "var(--gk-red-soft)"
                          : "transparent",
                        color: selected
                          ? "var(--gk-red)"
                          : "var(--gk-text-body)",
                      }}
                    >
                      <span>{lang.label}</span>
                      {selected && <span>✓</span>}
                    </button>
                  );
                })}
              </MobileAccordion>

              {mobileMenuColumns.map((col) => (
                <MobileAccordion
                  key={col.heading}
                  label={col.heading}
                  open={mobileSection === col.heading}
                  onToggle={() => toggleMobileSection(col.heading)}
                >
                  {col.items.map((item) => (
                    <button
                      key={`${col.heading}-${item.page}`}
                      type="button"
                      onClick={() => navigateTo(item.page)}
                      className="flex items-center w-full px-3 py-2.5 rounded-lg text-sm font-semibold cursor-pointer border-0 text-left"
                      style={{
                        backgroundColor:
                          activePage === item.page
                            ? "var(--gk-red-soft)"
                            : "transparent",
                        color:
                          activePage === item.page
                            ? "var(--gk-red)"
                            : "var(--gk-text-body)",
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </MobileAccordion>
              ))}

              {user && (
                <div className="pt-3 pb-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenPortal();
                    }}
                    className="gk-btn gk-btn-red w-full"
                  >
                    {tp("portal")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="gk-btn gk-btn-white w-full"
                  >
                    {tp("signOut")}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function MobileAccordion({ label, open, onToggle, children }) {
  return (
    <div className="border-b" style={{ borderColor: "var(--gk-border)" }}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between py-3.5 text-sm font-bold uppercase tracking-wider bg-transparent border-0 cursor-pointer"
        style={{ color: "var(--gk-text-body)" }}
      >
        <span>{label}</span>
        <span
          className={`text-xs transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          style={{ color: open ? "var(--gk-red)" : "var(--gk-text-muted)" }}
        >
          ▾
        </span>
      </button>
      {open && <div className="pb-3 space-y-1">{children}</div>}
    </div>
  );
}