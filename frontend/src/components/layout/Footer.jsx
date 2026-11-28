export default function Footer({ onSelectPage, onOpenLogin }) {
  return (
    <footer
      className="gk-page mt-16 border-t"
      style={{
        backgroundColor: "var(--gk-black)",
        color: "var(--gk-white)",
        borderColor: "var(--gk-black)",
        minHeight: "auto",
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <h2
            className="text-2xl"
            style={{
              fontFamily: "var(--gk-font-heading)",
              color: "var(--gk-white)",
            }}
          >
            GistyKitchen
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--gk-white)" }}>
            Event catering across Kenya with clear quoting in KES, 50/50 deposit &amp; balance plans, and M-Pesa payment support.
          </p>
        </div>

        <div className="space-y-2">
          <h3
            className="text-xl"
            style={{
              fontFamily: "var(--gk-font-heading)",
              color: "var(--gk-white)",
            }}
          >
            Pages
          </h3>
          <ul className="space-y-1.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("home")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("about")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                About
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("services")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Services
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("menus")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Menus
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("gallery")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Gallery
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("pricing")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Pricing
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("faq")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                FAQ
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("blog")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Blog
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("testimonials")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Testimonials
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectPage("contact")}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: "var(--gk-white)" }}
              >
                Contact
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2 text-sm">
          <h3
            className="text-xl"
            style={{
              fontFamily: "var(--gk-font-heading)",
              color: "var(--gk-white)",
            }}
          >
            Contact &amp; Operations
          </h3>
          <p style={{ color: "var(--gk-white)" }}>Currency: KES &bull; Timezone: Africa/Nairobi</p>
          <p style={{ color: "var(--gk-white)" }}>Phone / WhatsApp: +254 712 345 678</p>
          <p style={{ color: "var(--gk-white)" }}>Email: bookings@gistykitchen.co.ke</p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="gk-btn gk-btn-red mt-2"
          >
            Team Portal Sign In
          </button>
        </div>
      </div>

      <div
        className="border-t px-6 py-4 text-center text-xs"
        style={{
          borderColor: "var(--gk-black-soft)",
          color: "var(--gk-white)",
        }}
      >
        &copy; {new Date().getFullYear()} GistyKitchen. All rights reserved.
      </div>
    </footer>
  );
}j