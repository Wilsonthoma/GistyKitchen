const PARTNERS = [
  "Rift Valley Venues",
  "Nakuru Event Planners",
  "Savanna Sound & Tent",
  "Kenya Fresh Produce Co.",
];

export default function PartnersSection() {
  return (
    <section className="gk-surface-card p-8 space-y-5">
      <div>
        <span className="gk-badge-black">Trusted Network</span>
        <h2 className="text-2xl md:text-3xl mt-2">Our Event Partners</h2>
        <p className="text-sm mt-1">
          Working alongside local venues, suppliers, and event coordinators across Kenya.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {PARTNERS.map((partner) => (
          <div key={partner} className="gk-card p-4 text-center">
            <p className="text-sm font-bold">{partner}</p>
          </div>
        ))}
      </div>
    </section>
  );
}