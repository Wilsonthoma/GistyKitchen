export default function Navbar({
  activePage,
  onSelectPage,
  user,
  onOpenLogin,
  onOpenPortal,
  onLogout,
}) {
  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "services", label: "Services" },
    { id: "menus", label: "Menus" },
    { id: "gallery", label: "Gallery" },
    { id: "pricing", label: "Pricing" },
    { id: "faq", label: "FAQ" },
    { id: "blog", label: "Blog" },
    { id: "testimonials", label: "Testimonials" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <header
      className="gk-page sticky top-0 z-20 border-b"
      style={{
        backgroundColor: "var(--gk-white)",
        borderColor: "var(--gk-border)",
        minHeight: "auto",
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectPage("home")}
          className="text-left cursor-pointer"
        >
          <span className="gk-badge-red">GistyKitchen &bull; KES</span>
          <span
            className="block text-2xl mt-1"
            style={{
              fontFamily: "var(--gk-font-heading)",
              color: "var(--gk-black)",
            }}
          >
            GistyKitchen Catering
          </span>
        </button>

        <nav aria-label="Primary Navigation" className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPage(item.id)}
                className="px-3 py-1.5 text-sm font-bold rounded-lg transition cursor-pointer"
                style={{
                  fontFamily: "var(--gk-font-body)",
                  backgroundColor: isActive ? "var(--gk-red)" : "transparent",
                  color: isActive ? "var(--gk-white)" : "var(--gk-black)",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={onOpenPortal}
                className="gk-btn gk-btn-red"
              >
                Portal
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="gk-btn gk-btn-black"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="gk-btn gk-btn-black"
            >
              Staff Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}