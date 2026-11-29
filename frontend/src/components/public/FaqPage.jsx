import { useState } from "react";

const FAQS = [
  {
    q: "How does the deposit and balance payment plan work?",
    a: "Once your event quote in KES is confirmed, you pay the deposit amount agreed upon with GistyKitchen to reserve your date, and the remaining balance is settled ahead of the event.",
  },
  {
    q: "Can we pay via M-Pesa?",
    a: "Yes. Payments are tracked in KES under Africa/Nairobi time, supporting M-Pesa STK Push prompts as well as manual payment recording by authorized staff.",
  },
  {
    q: "How far in advance should we book catering?",
    a: "Booking as early as possible is recommended—especially for weekend weddings and peak seasons—so menu preparation and crew allocation are secured.",
  },
  {
    q: "Can we adjust guest counts or menu items after initial inquiry?",
    a: "Yes. Final guest counts and menu selections are confirmed prior to locking in your final event schedule and remaining balance.",
  },
];

export default function FaqPage({ onNavigate }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="gk-page space-y-8 py-4">
      <section className="gk-surface-card p-8 space-y-2">
        <span className="gk-badge-red">Common Questions</span>
        <h1 className="text-3xl md:text-4xl">Frequently Asked Questions</h1>
        <p className="text-sm max-w-2xl leading-relaxed">
          Clear answers on KES billing, agreed deposits, M-Pesa payments, and catering bookings.
        </p>
      </section>

      <section className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="gk-card p-5 space-y-2">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full text-left flex items-center justify-between gap-4 font-bold text-sm cursor-pointer"
              >
                <span>{item.q}</span>
                <span className="gk-badge-black">{isOpen ? "Hide" : "Show"}</span>
              </button>
              {isOpen && (
                <p className="text-sm leading-relaxed pt-2 border-t" style={{ borderColor: "var(--gk-border)" }}>
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </section>

      <section className="gk-surface-card p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-bold">Still have questions about your event?</p>
        <button
          type="button"
          onClick={() => onNavigate("contact")}
          className="gk-btn gk-btn-red"
        >
          Contact Us
        </button>
      </section>
    </div>
  );
}