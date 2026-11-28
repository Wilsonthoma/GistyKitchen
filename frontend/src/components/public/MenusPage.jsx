import { useState } from "react";

const MENU_ITEMS = [
  {
    id: "m1",
    name: "Slow-Roasted Beef & Gravy",
    category: "Mains",
    description: "Tender cuts simmered in rich savory seasoning for buffet or plated service.",
  },
  {
    id: "m2",
    name: "Crispy Herb Chicken",
    category: "Mains",
    description: "Golden-seared chicken portions seasoned with classic kitchen herbs.",
  },
  {
    id: "m3",
    name: "Pilau & Steamed Basmati",
    category: "Accompaniments",
    description: "Aromatic rice dishes prepared fresh to pair with meats, stews, and greens.",
  },
  {
    id: "m4",
    name: "Garden Kachumbari & Greens",
    category: "Accompaniments",
    description: "Crisp seasonal salads and fresh accompaniments to balance hearty plates.",
  },
  {
    id: "m5",
    name: "Tropical Juice & Spiced Tea",
    category: "Beverages",
    description: "Chilled fruit blends and hot tea/coffee service for guests and meetings.",
  },
];

export default function MenusPage({ onBookInquiry }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", "Mains", "Accompaniments", "Beverages"];

  const visibleItems =
    selectedCategory === "All"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <div className="gk-page space-y-8 py-4">
      <section className="gk-surface-card p-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="gk-badge-red">Sample Spreads</span>
          <h1 className="text-3xl md:text-4xl">Event Menus</h1>
          <p className="text-sm max-w-2xl leading-relaxed">
            Mix and match dishes for weddings, corporate sessions, and family events. Final menus are confirmed with your quote in KES.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`gk-btn ${
                selectedCategory === cat ? "gk-btn-red" : "gk-btn-black"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleItems.map((item) => (
          <article
            key={item.id}
            className="gk-card p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <span className="gk-badge-black">{item.category}</span>
              <h2 className="text-xl pt-1">{item.name}</h2>
              <p className="text-sm leading-relaxed">{item.description}</p>
            </div>
            <button
              type="button"
              onClick={() => onBookInquiry(`Menu: ${item.name}`)}
              className="gk-btn gk-btn-white w-full"
            >
              Include in Quote
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}