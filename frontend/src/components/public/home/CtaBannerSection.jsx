export default function CtaBannerSection({ onNavigate }) {
  return (
    <section
      className="rounded-2xl p-8 md:p-10 flex flex-wrap items-center justify-between gap-6"
      style={{ backgroundColor: "var(--gk-red)", color: "var(--gk-white)" }}
    >
      <div className="space-y-1 max-w-xl">
        <h2
          className="text-2xl md:text-3xl"
          style={{ color: "var(--gk-white)", fontFamily: "var(--gk-font-heading)" }}
        >
          Ready to Plan Your Next Event?
        </h2>
        <p className="text-sm" style={{ color: "var(--gk-white)" }}>
          Send your event date and guest count to get started with GistyKitchen.
        </p>
      </div>

      <button
        type="button"
        onClick={() => onNavigate("contact")}
        className="gk-btn gk-btn-black"
      >
        Contact GistyKitchen
      </button>
    </section>
  );
}