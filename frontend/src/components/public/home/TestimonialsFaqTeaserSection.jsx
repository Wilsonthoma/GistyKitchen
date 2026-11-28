export default function TestimonialsFaqTeaserSection({ onNavigate }) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="gk-card p-6 space-y-3">
        <span className="gk-badge-red">Client Feedback</span>
        <h2 className="text-2xl">What Hosts Say</h2>
        <p className="text-sm leading-relaxed">
          &ldquo;Food arrived hot, guests loved every dish, and tracking our deposit and balance in KES kept everything clear.&rdquo;
        </p>
        <p className="text-xs font-bold">
          &mdash; Event Host, Nakuru County
        </p>
        <button
          type="button"
          onClick={() => onNavigate("blog")}
          className="gk-btn gk-btn-white"
        >
          Read Catering Tips
        </button>
      </div>

      <div className="gk-card p-6 space-y-3">
        <span className="gk-badge-black">Quick Answers</span>
        <h2 className="text-2xl">Booking &amp; Payment FAQ</h2>
        <p className="text-sm leading-relaxed">
          Bookings run on a 50% deposit to lock your date and 50% balance before the event, with M-Pesa payments tracked in KES under Africa/Nairobi time.
        </p>
        <button
          type="button"
          onClick={() => onNavigate("contact")}
          className="gk-btn gk-btn-black"
        >
          Ask a Question
        </button>
      </div>
    </section>
  );
}