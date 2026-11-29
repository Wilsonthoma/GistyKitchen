export default function HeroSection({ onNavigate }) {
  return (
    <section className="gk-surface-card p-8 md:p-12">
      <span className="gk-badge-red">GistyKitchen &bull; Kenya</span>
      <h1 className="text-3xl md:text-5xl mt-4 max-w-2xl">
        Bold Flavors &amp; Reliable Event Catering Across Kenya
      </h1>
      <p className="mt-4 text-base max-w-2xl leading-relaxed">
        We plan, cook, and serve memorable spreads in KES with a flexible agreed deposit and remaining balance schedule tailored to your event.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate("contact")}
          className="gk-btn gk-btn-red"
        >
          Book Your Event
        </button>
        <button
          type="button"
          onClick={() => onNavigate("services")}
          className="gk-btn gk-btn-black"
        >
          Explore Services
        </button>
      </div>
    </section>
  );
}