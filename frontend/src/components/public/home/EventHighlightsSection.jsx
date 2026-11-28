const HIGHLIGHTS = [
  {
    title: "Weddings & Celebrations",
    description:
      "Full buffet setups, warm serving stations, and attentive crew for joyful gatherings.",
  },
  {
    title: "Corporate & Conferences",
    description:
      "On-time tea breaks, business lunches, and team meals tailored to busy schedules.",
  },
  {
    title: "Private & Family Milestones",
    description:
      "Freshly prepared dishes and smooth service for birthdays, graduations, and home events.",
  },
];

export default function EventHighlightsSection() {
  return (
    <section className="space-y-5">
      <div>
        <span className="gk-badge-black">What We Cater</span>
        <h2 className="text-2xl md:text-3xl mt-2">Events We Serve</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {HIGHLIGHTS.map((item) => (
          <article key={item.title} className="gk-card p-6 space-y-2">
            <h3 className="text-xl">{item.title}</h3>
            <p className="text-sm leading-relaxed">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}