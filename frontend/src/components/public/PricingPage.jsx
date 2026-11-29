const TIERS = [
  {
    name: "Intimate & Private",
    range: "From KES 850 / guest",
    deposit: "Agreed Deposit to Book",
    balance: "Remaining Balance Before Event",
    features: [
      "1 main protein + 2 sides + salad",
      "Chafing dish setup & serving spoons",
      "M-Pesa payment tracking in KES",
    ],
  },
  {
    name: "Celebration Buffet",
    range: "From KES 1,350 / guest",
    deposit: "Agreed Deposit to Book",
    balance: "Remaining Balance Before Event",
    features: [
      "2 main dishes + pilau/rice + sides & greens",
      "Serving team & beverage station",
      "Flexible deposit & balance schedule in KES",
    ],
  },
  {
    name: "Executive & Gala",
    range: "Custom KES Quote",
    deposit: "Agreed Deposit to Book",
    balance: "Remaining Balance Before Event",
    features: [
      "Custom multi-dish menu & refreshments",
      "Dedicated event service crew",
      "Tailored guest count & venue logistics",
    ],
  },
];

export default function PricingPage({ onBookInquiry }) {
  return (
    <div className="gk-page space-y-10 py-4">
      <section className="gk-surface-card p-8 md:p-12 space-y-3">
        <span className="gk-badge-red">KES Pricing &amp; Installments</span>
        <h1 className="text-3xl md:text-5xl max-w-3xl">
          Transparent Packages &amp; Flexible Deposit Plan
        </h1>
        <p className="text-base max-w-2xl leading-relaxed">
          All quotes are issued in KES (Africa/Nairobi). Confirm your booking with the deposit amount agreed upon with our team and settle the remaining balance ahead of the event.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TIERS.map((tier) => (
          <article
            key={tier.name}
            className="gk-card p-6 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-3">
              <span className="gk-badge-black">{tier.deposit}</span>
              <h2 className="text-2xl pt-1">{tier.name}</h2>
              <p className="text-lg font-bold" style={{ color: "var(--gk-red)" }}>
                {tier.range}
              </p>
              <p className="text-xs font-bold">{tier.balance}</p>
              <ul className="space-y-1.5 text-sm pt-2">
                {tier.features.map((feat) => (
                  <li key={feat}>&bull; {feat}</li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onBookInquiry(tier.name)}
              className="gk-btn gk-btn-red w-full"
            >
              Start Booking
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}