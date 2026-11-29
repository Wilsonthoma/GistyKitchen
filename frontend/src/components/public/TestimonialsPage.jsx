const TESTIMONIALS = [
  {
    id: "t1",
    client: "Grace Wanjiku",
    event: "Wedding Reception",
    quote:
      "Every dish arrived hot and well-presented, and agreeing on a deposit and remaining balance in KES made budgeting effortless.",
  },
  {
    id: "t2",
    client: "David Kamau",
    event: "Corporate Workshop",
    quote:
      "Tea break and lunch arrived right on schedule so our program never lost momentum.",
  },
  {
    id: "t3",
    client: "Faith Njeri",
    event: "Graduation Celebration",
    quote:
      "Guests kept asking who catered the event. Smooth communication from initial quote to final wrap-up.",
  },
];

export default function TestimonialsPage({ onNavigate }) {
  return (
    <div className="gk-page space-y-10 py-4">
      <section className="gk-surface-card p-8 md:p-12 space-y-3">
        <span className="gk-badge-red">Client Stories</span>
        <h1 className="text-3xl md:text-5xl max-w-3xl">
          Trusted by Hosts &amp; Event Organizers
        </h1>
        <p className="text-base max-w-2xl leading-relaxed">
          Feedback from families, celebrations, and corporate gatherings catered by GistyKitchen.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TESTIMONIALS.map((item) => (
          <article
            key={item.id}
            className="gk-card p-6 flex flex-col justify-between space-y-4"
          >
            <p className="text-sm leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
            <div className="pt-2 border-t" style={{ borderColor: "var(--gk-border)" }}>
              <p className="text-sm font-bold">{item.client}</p>
              <span className="gk-badge-black mt-1">{item.event}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="gk-surface-card p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-bold">Planning a gathering of your own?</p>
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