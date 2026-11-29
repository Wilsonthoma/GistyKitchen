import { useState } from "react";

const POSTS = [
  {
    id: "guest-portions",
    title: "How to Estimate Guest Portions Without Over-Ordering",
    category: "Planning",
    readTime: "4 min read",
    excerpt:
      "Balance mains, starches, and accompaniments across weddings and family events in Kenya.",
    body: "Start with confirmed guests plus a modest buffer for late arrivals. Pairing hearty mains with complementary sides and salads keeps variety high without excess waste.",
  },
  {
    id: "agreed-deposit-schedule",
    title: "Why Locking Your Event Date Early Matters",
    category: "Bookings",
    readTime: "3 min read",
    excerpt:
      "Peak dates fill fast. Paying an agreed upfront deposit reserves your date while keeping the remaining balance clear.",
    body: "Paying your agreed deposit reserves your event date and starts menu planning, while settling the remaining balance ahead of event day keeps final logistics smooth.",
  },
  {
    id: "corporate-menus",
    title: "Keeping Full-Day Meetings Energized With Smart Menus",
    category: "Corporate",
    readTime: "4 min read",
    excerpt:
      "Balanced morning refreshments and midday meals help teams stay focused.",
    body: "Pair fresh fruit and light bites in the morning with well-portioned midday dishes and steady hydration through afternoon sessions.",
  },
];

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activePost, setActivePost] = useState(POSTS[0]);

  const categories = ["All", "Planning", "Bookings", "Corporate"];
  const visiblePosts =
    selectedCategory === "All"
      ? POSTS
      : POSTS.filter((post) => post.category === selectedCategory);

  return (
    <div className="gk-page space-y-8 py-4">
      <section className="gk-surface-card p-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="gk-badge-red">GistyKitchen Journal</span>
          <h1 className="text-3xl md:text-4xl">Event Hosting &amp; Catering Guides</h1>
          <p className="text-sm leading-relaxed">
            Practical tips on menu planning, event timelines, and KES booking schedules.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`gk-btn ${
                selectedCategory === category ? "gk-btn-red" : "gk-btn-black"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {visiblePosts.map((post) => (
            <article key={post.id} className="gk-card p-6 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span style={{ color: "var(--gk-red)" }}>{post.category}</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="text-2xl">{post.title}</h2>
              <p className="text-sm leading-relaxed">{post.excerpt}</p>
              <button
                type="button"
                onClick={() => setActivePost(post)}
                className="gk-btn gk-btn-black mt-2"
              >
                Read Article
              </button>
            </article>
          ))}
        </div>

        <aside className="gk-card p-6 space-y-3 h-fit">
          <span className="gk-badge-red">
            {activePost.category} &bull; {activePost.readTime}
          </span>
          <h3 className="text-2xl pt-1">{activePost.title}</h3>
          <p className="text-sm leading-relaxed">{activePost.body}</p>
        </aside>
      </div>
    </div>
  );
}