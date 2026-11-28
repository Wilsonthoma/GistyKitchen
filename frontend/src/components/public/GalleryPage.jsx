import { useState } from "react";

const GALLERY_ITEMS = [
  {
    id: "g1",
    title: "Grand Buffet Setup",
    category: "Buffets",
    caption: "Chafing dishes, clean linen, and organized guest flow for large celebrations.",
  },
  {
    id: "g2",
    title: "Executive Lunch Spread",
    category: "Corporate",
    caption: "Timely hot mains, sides, and refreshments prepared for full-day sessions.",
  },
  {
    id: "g3",
    title: "Serving Crew in Action",
    category: "Service",
    caption: "Attentive plating and table replenishment from start to finish.",
  },
  {
    id: "g4",
    title: "Garden Celebration Table",
    category: "Buffets",
    caption: "Vibrant presentations tailored for outdoor receptions and milestones.",
  },
];

export default function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Buffets", "Corporate", "Service"];

  const items =
    filter === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  return (
    <div className="gk-page space-y-8 py-4">
      <section className="gk-surface-card p-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="gk-badge-red">Event Showcase</span>
          <h1 className="text-3xl md:text-4xl">Catering Gallery</h1>
          <p className="text-sm max-w-2xl leading-relaxed">
            Snapshots of buffet stations, corporate spreads, and event service setups.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`gk-btn ${filter === cat ? "gk-btn-red" : "gk-btn-black"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((item) => (
          <article key={item.id} className="gk-card overflow-hidden">
            <div
              className="h-48 flex items-center justify-center p-6 text-center"
              style={{
                backgroundColor:
                  item.category === "Buffets" ? "var(--gk-red)" : "var(--gk-black)",
                color: "var(--gk-white)",
              }}
            >
              <span
                className="text-2xl"
                style={{
                  fontFamily: "var(--gk-font-heading)",
                  color: "var(--gk-white)",
                }}
              >
                {item.title}
              </span>
            </div>
            <div className="p-6 space-y-2">
              <span className="gk-badge-black">{item.category}</span>
              <h2 className="text-xl pt-1">{item.title}</h2>
              <p className="text-sm leading-relaxed">{item.caption}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}