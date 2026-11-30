import { useState } from "react";
import { cateringApi } from "../../api/client";

function formatKes(value) {
  const num = Number(value || 0);
  return `KES ${num.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CreateEventForm({ onCreated }) {
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState("wedding");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [totalQuote, setTotalQuote] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const numericTotal = Number(totalQuote || 0);
  const numericDeposit = Number(depositAmount || 0);
  const remainingBalance = Math.max(0, numericTotal - numericDeposit);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback("");
    setError("");

    if (numericTotal <= 0) {
      setError("Total quote must be greater than KES 0.");
      setSubmitting(false);
      return;
    }

    if (numericDeposit <= 0 || numericDeposit > numericTotal) {
      setError("Agreed deposit must be greater than KES 0 and not exceed the total quote.");
      setSubmitting(false);
      return;
    }

    try {
      await cateringApi.createEvent({
        event_name: eventName.trim(),
        event_type: eventType,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        event_date: eventDate,
        total_quote: totalQuote,
        deposit_amount: depositAmount,
        notes: notes.trim(),
      });
      setFeedback(
        `Event created with ${formatKes(numericDeposit)} agreed deposit and ${formatKes(
          remainingBalance
        )} remaining balance.`
      );
      setEventName("");
      setEventType("wedding");
      setCustomerName("");
      setCustomerPhone("");
      setEventDate("");
      setTotalQuote("");
      setDepositAmount("");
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
          <h2 className="text-2xl pt-1">Create Catering Event (Agreed Deposit Plan)</h2>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <label className="block space-y-1">
          <span className="text-sm font-bold">Event Name</span>
          <input
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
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
          <span className="text-sm font-bold">Event Type</span>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm font-bold"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          >
            <option value="wedding">Wedding</option>
            <option value="corporate">Corporate</option>
            <option value="graduation">Graduation</option>
            <option value="birthday">Birthday</option>
            <option value="funeral">Funeral</option>
            <option value="other">Other</option>
          </select>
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
            value={totalQuote}
            onChange={(e) => setTotalQuote(e.target.value)}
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
          <span className="text-sm font-bold">Agreed Deposit (KES)</span>
          <input
            type="number"
            min="1"
            step="0.01"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            placeholder="60000"
            required
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>

        <div className="gk-surface-card px-4 py-2.5 text-xs flex flex-col justify-center">
          <span className="font-bold uppercase block">Calculated Balance</span>
          <span className="text-sm font-bold" style={{ color: "var(--gk-red)" }}>
            {formatKes(remainingBalance)}
          </span>
        </div>
      </div>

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