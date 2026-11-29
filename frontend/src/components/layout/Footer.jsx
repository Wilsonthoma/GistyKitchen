import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function Footer({ onSelectPage }) {
  const { tp } = usePublicLanguage();
  const year = new Date().getFullYear();

  const handleNav = (page) => {
    if (typeof onSelectPage === "function") {
      onSelectPage(page);
    }
  };

  return (
    <footer
      className="border-t mt-12"
      style={{
        backgroundColor: "var(--gk-surface)",
        color: "var(--gk-text-body)",
        borderColor: "var(--gk-border)",
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-2 md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg gk-btn-red flex items-center justify-center text-xs font-extrabold">
              GK
            </span>
            <h3
              className="text-xl font-bold"
              style={{ fontFamily: "var(--gk-font-heading)" }}
            >
              {tp("brandName")}
            </h3>
          </div>
          <p className="text-sm leading-relaxed max-w-md gk-muted-text">
            {tp("footerTagline")}
          </p>
          <div className="pt-1">
            <span className="gk-badge-red">{tp("regionBadge")}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <h4
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--gk-red)" }}
          >
            {tp("footerExplore")}
          </h4>
          <ul className="space-y-1.5 text-sm list-none p-0 m-0">
            <li>
              <button
                type="button"
                onClick={() => handleNav("home")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navHome")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("services")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navServices")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("menus")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navMenus")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("pricing")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navPricing")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("gallery")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navGallery")}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--gk-red)" }}
          >
            {tp("footerMore")}
          </h4>
          <ul className="space-y-1.5 text-sm list-none p-0 m-0">
            <li>
              <button
                type="button"
                onClick={() => handleNav("about")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navAbout")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("faq")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navFaq")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("blog")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navBlog")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("testimonials")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navTestimonials")}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNav("contact")}
                className="bg-transparent border-0 p-0 text-sm font-medium cursor-pointer hover:underline"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("navContact")}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="border-t px-6 py-4 text-xs"
        style={{ borderColor: "var(--gk-border)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 gk-muted-text">
          <span>
            &copy; {year} {tp("brandName")}. {tp("footerRights")}
          </span>
          <span>KES &bull; Africa/Nairobi</span>
        </div>
      </div>
    </footer>
  );
}