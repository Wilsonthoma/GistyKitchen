const PACKAGES = [
  {
    name: "Classic Buffet Spread",
    summary: "Generous mains, sides, accompaniments, and full serving station setup.",
    badge: "Popular",
  },
  {
    name: "Executive Day Catering",
    summary: "Morning refreshments, hearty midday meals, and clean service for teams.",
    badge: "Corporate",
  },
  {
    name: "Custom Event Menu",
    summary: "Tailored dishes and guest counts built around your venue and schedule.",
    badge: "Flexible",
  },
];

export default function FeaturedPackagesSection({ onNavigate }) {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="gk-badge-red">Featured Options</span>
          <h2 className="text-2xl md:text-3xl mt-2">Catering Packages</h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("services")}
          className="gk-btn gk-btn-black"
        >
          See All Packages
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PACKAGES.map((pkg) => (
          <article key={pkg.name} className="gk-card p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="gk-badge-black">{pkg.badge}</span>
              <h3 className="text-xl pt-1">{pkg.name}</h3>
              <p className="text-sm leading-relaxed">{pkg.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("contact")}
              className="gk-btn gk-btn-red w-full"
            >
              Request Quote
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}