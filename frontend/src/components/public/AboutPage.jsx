const PILLARS = [
  {
    title: "Freshly Prepared in Kenya",
    detail:
      "Every dish is cooked with care using quality ingredients and scheduled around your event timeline in Africa/Nairobi time.",
  },
  {
    title: "Clear KES Quoting",
    detail:
      "Transparent event estimates in KES with an agreed upfront deposit to lock your date and remaining balance ahead of service.",
  },
  {
    title: "Dependable Crew & Setup",
    detail:
      "Punctual kitchen and serving teams focused on neat chafing stations, smooth service, and organized event wrap-up.",
  },
];

export default function AboutPage({ onNavigate }) {
  return (
    <div className="gk-page space-y-10 py-4">
      <section className="gk-surface-card p-8 md:p-12 space-y-4">
        <span className="gk-badge-red">About GistyKitchen</span>
        <h1 className="text-3xl md:text-5xl max-w-3xl">
          Crafted Catering for Gatherings That Bring People Together
        </h1>
        <p className="text-base max-w-3xl leading-relaxed">
          GistyKitchen serves weddings, corporate meetings, graduations, and family celebrations with hearty menus, reliable logistics, and flexible agreed deposit milestones in KES.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate("services")}
            className="gk-btn gk-btn-red"
          >
            View Our Services
          </button>
          <button
            type="button"
            onClick={() => onNavigate("contact")}
            className="gk-btn gk-btn-black"
          >
            Talk to Our Team
          </button>
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <span className="gk-badge-black">How We Work</span>
          <h2 className="text-2xl md:text-3xl mt-2">What Sets GistyKitchen Apart</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PILLARS.map((pillar) => (
            <article key={pillar.title} className="gk-card p-6 space-y-2">
              <h3 className="text-xl">{pillar.title}</h3>
              <p className="text-sm leading-relaxed">{pillar.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="gk-surface-card p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-2xl md:text-3xl">Planning an Upcoming Event?</h2>
          <p className="text-sm leading-relaxed">
            Share your target date, venue, and guest estimate so we can map out a tailored menu and payment plan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("contact")}
          className="gk-btn gk-btn-red"
        >
          Request a Quote
        </button>
      </section>
    </div>
  );
}