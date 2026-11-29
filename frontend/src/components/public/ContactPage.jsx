import { useEffect, useState } from "react";
import { cateringApi } from "../../api/client";

export default function ContactPage({ preselectedPackage = "" }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [pkg, setPkg] = useState(preselectedPackage || "Celebration Buffet");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (preselectedPackage) {
      setPkg(preselectedPackage);
    }
  }, [preselectedPackage]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedRef("");
    setError("");

    try {
      const created = await cateringApi.submitInquiry({
        name: name.trim(),
        phone: phone.trim(),
        event_date: eventDate,
        package_topic: pkg.trim() || "Celebration Buffet",
        message: message.trim(),
      });
      setSubmittedRef(
        `Thank you, ${created.name}! Your inquiry (#${created.id}) for "${created.package_topic}" on ${created.event_date} has been received.`
      );
      setName("");
      setPhone("");
      setEventDate("");
      setMessage("");
    } catch (err) {
      setError(err.message || "Could not submit your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="gk-page grid grid-cols-1 lg:grid-cols-3 gap-6 py-4">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 gk-card p-6 md:p-8 space-y-4"
      >
        <div className="space-y-1">
          <span className="gk-badge-red">Get in Touch</span>
          <h1 className="text-3xl pt-1">Send an Event Inquiry</h1>
          <p className="text-sm leading-relaxed">
            Share your event date, guest estimate, and preferred package in KES.
          </p>
        </div>

        {submittedRef && (
          <div
            className="rounded-lg p-4 text-sm font-bold border"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-black)",
              color: "var(--gk-black)",
            }}
          >
            {submittedRef}
          </div>
        )}

        {error && (
          <div
            className="rounded-lg p-4 text-sm font-bold border"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              borderColor: "var(--gk-red)",
              color: "var(--gk-black)",
            }}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-sm font-bold">Your Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Grace Wanjiku"
              required
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-bold">Phone / WhatsApp</span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0712345678 or 254712345678"
              required
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-bold">Target Event Date</span>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-bold">Package / Topic</span>
            <input
              type="text"
              value={pkg}
              onChange={(e) => setPkg(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-bold">Event Details &amp; Guest Estimate</span>
          <textarea
            rows="4"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Estimated guests, venue location, and menu preferences..."
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
          />
        </label>

        <button type="submit" disabled={submitting} className="gk-btn gk-btn-red">
          {submitting ? "Sending Inquiry..." : "Submit Inquiry"}
        </button>
      </form>

      <aside className="gk-surface-card p-6 space-y-4 h-fit">
        <span className="gk-badge-black">Direct Contact</span>
        <h2 className="text-2xl pt-1">GistyKitchen Desk</h2>
        <div className="space-y-2.5 text-sm">
          <p>
            <strong>Phone / WhatsApp:</strong> +254 712 345 678
          </p>
          <p>
            <strong>Email:</strong> bookings@gistykitchen.co.ke
          </p>
          <p>
            <strong>Currency &amp; Timezone:</strong> KES &bull; Africa/Nairobi
          </p>
          <p>
            <strong>Payment Plan:</strong> Agreed Deposit + Remaining Balance
          </p>
        </div>
      </aside>
    </div>
  );
}