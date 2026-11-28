const STEPS = [
  {
    step: "Step 1",
    title: "Confirm Menu & Quote",
    detail: "Choose your event date, guest estimate, and menu package priced in KES.",
  },
  {
    step: "Step 2",
    title: "Pay 50% Deposit",
    detail: "Secure your booking slot with a 50% deposit via M-Pesa STK Push or manual recording.",
  },
  {
    step: "Step 3",
    title: "Settle 50% Balance",
    detail: "Complete the remaining 50% balance ahead of event day for full service dispatch.",
  },
];

export default function HowItWorksSection() {
  return (
    <section className="gk-surface-card p-8 space-y-6">
      <div>
        <span className="gk-badge-red">Simple Payment Plan</span>
        <h2 className="text-2xl md:text-3xl mt-2">How 50/50 Booking Works</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {STEPS.map((item) => (
          <div key={item.step} className="gk-card p-5 space-y-2">
            <span className="gk-badge-black">{item.step}</span>
            <h3 className="text-xl pt-1">{item.title}</h3>
            <p className="text-sm leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}