import { useState } from "react";
import { cateringApi } from "../api/client";

export default function CreateEventForm({ onCreated }) {
  const [title, setTitle] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback("");
    setError("");
    try {
      await cateringApi.createEvent({
        title: title.trim(),
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        event_date: eventDate,
        total_amount: totalAmount,
        notes: notes.trim(),
      });
      setFeedback("Event created with 50% deposit and 50% balance installments.");
      setTitle("");
      setCustomerName("");
      setCustomerPhone("");
      setEventDate("");
      setTotalAmount("");
      setNotes("");
      await onCreated();
    } catch (err) {
      setError(err.message || "Could not create catering event.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="gk-card p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="gk-badge-red">New Booking</span>
          <h2 className="text-2xl pt-1">Create Catering Event (50/50 Plan)</h2>
        </div>
        <span className="gk-badge-black">KES &bull; Africa/Nairobi</span>
      </div>

      {feedback && (
        <div
          className="rounded-lg p-3.5 text-sm font-bold border"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-black)",
            color: "var(--gk-black)",
          }}
        >
          {feedback}
        </div>
      )}

      {error && (
        <div
          className="rounded-lg p-3.5 text-sm font-bold border"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
            color: "var(--gk-black)",
          }}
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <label className="block space-y-1">
          <span className="text-sm font-bold">Event Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Wanjiku Wedding Reception"
            required
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-bold">Customer Name</span>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Grace Wanjiku"
            required
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-bold">M-Pesa Phone</span>
          <input
            type="text"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="254712345678"
            required
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-bold">Event Date</span>
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            required
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-bold">Total Quote (KES)</span>
          <input
            type="number"
            min="1"
            step="0.01"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            placeholder="150000"
            required
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-bold">Notes / Venue</span>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Nakuru Garden Venue, 150 guests"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="gk-btn gk-btn-red"
      >
        {submitting ? "Creating Event..." : "Create Event & Installments"}
      </button>
    </form>
  );
}