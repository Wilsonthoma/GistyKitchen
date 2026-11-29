const SERVICES = [
  {
    name: "Weddings & Receptions",
    badge: "Full Service",
    description:
      "Multi-course buffets, warm chafing stations, uniformed servers, and full table/station cleanup.",
    paymentNote: "Agreed deposit to lock date + remaining balance before event day (KES).",
  },
  {
    name: "Corporate & Conferences",
    badge: "On Schedule",
    description:
      "Morning tea/coffee breaks, executive lunches, and conference catering timed to your agenda.",
    paymentNote: "Agreed deposit + remaining balance tracked in KES (Africa/Nairobi).",
  },
  {
    name: "Private & Milestone Events",
    badge: "Flexible",
    description:
      "Birthdays, graduations, family reunions, and memorials scaled smoothly to your guest count.",
    paymentNote: "Clear itemized quote in KES with M-Pesa payment support.",
  },
];

export default function ServicesPage({ onBookInquiry }) {
  return (
    <div className="gk-page space-y-10 py-4">
      <section className="gk-surface-card p-8 md:p-12 space-y-3">
        <span className="gk-badge-red">Catering Services</span>
        <h1 className="text-3xl md:text-5xl max-w-3xl">
          Tailored Event Catering Across Kenya
        </h1>
        <p className="text-base max-w-2xl leading-relaxed">
          Every event booking runs on an agreed deposit and remaining balance plan in KES, backed by M-Pesa STK Push and payment tracking.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SERVICES.map((service) => (
          <article
            key={service.name}
            className="gk-card p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-2.5">
              <span className="gk-badge-black">{service.badge}</span>
              <h2 className="text-2xl pt-1">{service.name}</h2>
              <p className="text-sm leading-relaxed">{service.description}</p>
              <p className="text-xs font-bold pt-1">{service.paymentNote}</p>
            </div>

            <button
              type="button"
              onClick={() => onBookInquiry(service.name)}
              className="gk-btn gk-btn-red w-full"
            >
              Inquire About Service
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}