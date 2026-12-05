import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

const DARK_CARD_GRADIENT =
  "linear-gradient(145deg, rgba(24, 24, 27, 0.98) 0%, rgba(15, 15, 18, 0.98) 100%)";

const SLOGAN = "Thinking food, think Gisty.";

const EXPLORE_LINKS = [
  { page: "home", labelKey: "navHome" },
  { page: "weddings-receptions", labelKey: "navServices" },
  { page: "menus", labelKey: "navMenus" },
  { page: "pricing", labelKey: "navPricing" },
  { page: "gallery", labelKey: "navGallery" },
];

const MORE_LINKS = [
  { page: "about", labelKey: "navAbout" },
  { page: "faq", labelKey: "navFaq" },
  { page: "blog", labelKey: "navBlog" },
  { page: "testimonials", labelKey: "navTestimonials" },
  { page: "contact", labelKey: "navContact" },
];

const LINK_CLASS =
  "block w-full text-left bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded transition-colors duration-200";

export default function Footer({ onSelectPage }) {
  const { tp } = usePublicLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const year = new Date().getFullYear();

  // EXACT same surface logic as the Navbar
  const surfaceBackground = isDark ? DARK_CARD_GRADIENT : "var(--gk-white)";

  const handleNav = (page) => {
    if (typeof onSelectPage === "function") {
      onSelectPage(page);
    }
  };

  const renderLinks = (links, headingKey) => (
    <div className="space-y-3 min-w-0">
      <h4
        className="text-xs font-bold uppercase tracking-wider"
        style={{ color: "var(--gk-red)" }}
      >
        {tp(headingKey)}
      </h4>
      <ul className="space-y-2 text-sm list-none p-0 m-0">
        {links.map(({ page, labelKey }) => (
          <li key={page}>
            <button
              type="button"
              onClick={() => handleNav(page)}
              className={LINK_CLASS}
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp(labelKey)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer
      className="border-t mt-12 transition-colors duration-300"
      style={{
        background: surfaceBackground,
        color: "var(--gk-text-body)",
        borderColor: "var(--gk-border)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12 items-start">
          {/* Brand block — logo has NO background, sits on the same
              surface as the Navbar logo, so it flips with the theme */}
          <div className="flex flex-col items-center text-center md:items-start md:text-left lg:col-span-1">
            <button
              type="button"
              onClick={() => handleNav("home")}
              aria-label="Home"
              className="flex items-center bg-transparent border-0 p-0 cursor-pointer shrink-0"
            >
              <img
                src={logo}
                alt="GistyKitchen logo"
                loading="eager"
                decoding="async"
                className="h-10 md:h-11 w-auto object-contain rounded-lg"
                style={{ backgroundColor: "transparent" }}
              />
            </button>
            <p
              className="mt-3 text-base sm:text-lg font-semibold italic gk-muted-text max-w-xs leading-snug"
              style={{ fontFamily: "var(--gk-font-heading)" }}
            >
              {SLOGAN}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-10 md:col-span-1 lg:col-span-2">
            {renderLinks(EXPLORE_LINKS, "footerExplore")}
            {renderLinks(MORE_LINKS, "footerMore")}
          </div>
        </div>
      </div>

      <div
        className="border-t px-4 sm:px-6 py-4 text-xs transition-colors duration-300"
        style={{ borderColor: "var(--gk-border)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 text-center sm:text-left gk-muted-text">
          <span>
            &copy; {year} {tp("footerRights")}
          </span>
        </div>
      </div>
    </footer>
  );
}



