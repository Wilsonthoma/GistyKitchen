import { useState } from "react";
import { cateringApi } from "../api/client";

const EVENT_TYPES = [
  { value: "wedding", label: "Wedding" },
  { value: "corporate", label: "Corporate" },
  { value: "birthday", label: "Birthday" },
  { value: "graduation", label: "Graduation" },
  { value: "funeral", label: "Funeral" },
  { value: "other", label: "Other" },
];

export default function CreateEventForm({ onCreated }) {
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState("wedding");
  const [eventDate, setEventDate] = useState("");
  const [totalQuote, setTotalQuote] = useState("");
  const [depositPercent, setDepositPercent] = useState("50.00");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await cateringApi.createEvent({
        event_name: eventName,
        event_type: eventType,
        event_date: eventDate,
        total_quote: totalQuote,
        deposit_percent: depositPercent,
        customer_name: customerName,
        customer_phone: customerPhone,
      });
      setEventName("");
      setEventDate("");
      setTotalQuote("");
      setCustomerName("");
      setCustomerPhone("");
      await onCreated();
    } catch (err) {
      setError(err.message || "Failed to create event.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4"
    >
      <h2 className="text-lg font-semibold text-stone-900">
        New Catering Event (Auto 50/50 Plan)
      </h2>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-stone-700">Event Name</span>
          <input
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            placeholder="Njoro Garden Reception"
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-stone-700">Event Type</span>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-stone-700">Event Date</span>
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-stone-700">Total Quote (KES)</span>
          <input
            type="number"
            step="0.01"
            min="1"
            value={totalQuote}
            onChange={(e) => setTotalQuote(e.target.value)}
            placeholder="100000.00"
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-stone-700">Deposit %</span>
          <input
            type="number"
            step="0.01"
            min="1"
            max="100"
            value={depositPercent}
            onChange={(e) => setDepositPercent(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-stone-700">Customer Name</span>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Grace Wanjiku"
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-stone-700">Customer Phone</span>
          <input
            type="text"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="0712345678"
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 transition cursor-pointer disabled:cursor-not-allowed"
      >
        {saving ? "Creating Event..." : "Create Event & Generate Plan"}
      </button>
    </form>
  );
}