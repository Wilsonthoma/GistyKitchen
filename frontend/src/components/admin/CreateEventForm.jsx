import { useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes } from "../../utils/formatters";

const INITIAL_STATE = {
  event_name: "",
  event_type: "wedding",
  client_name: "",
  client_phone: "",
  event_date: "",
  guest_count: "",
  total_quote: "",
  deposit_amount: "",
  installment_count: "2",
  notes: "",
};

export default function CreateEventForm({ onCreated }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const totalQuoteNum = Number(form.total_quote || 0);
  const depositNum = Number(form.deposit_amount || 0);
  const balanceNum = Math.max(0, totalQuoteNum - depositNum);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback("");
    setError("");

    if (totalQuoteNum <= 0) {
      setError("Total quote must be greater than KES 0.");
      return;
    }
    if (depositNum < 0 || depositNum > totalQuoteNum) {
      setError("Deposit cannot exceed total quote.");
      return;
    }

    setSubmitting(true);
    try {
      await cateringApi.createEvent({
        ...form,
        guest_count: Number(form.guest_count || 0),
        installment_count: Number(form.installment_count || 1),
      });
      setFeedback(`Created "${form.event_name.trim()}".`);
      setForm(INITIAL_STATE);
      if (onCreated) await onCreated();
    } catch (err) {
      setError(err?.message || "Could not create event.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  return (
    <form onSubmit={handleSubmit} className="gk-card p-6 space-y-5">
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
        style={{ borderColor: "var(--gk-border)" }}
      >
        <h3 className="text-lg sm:text-xl font-extrabold">New Event</h3>
        <span className="text-xs font-bold tabular-nums opacity-75">
          Balance:{" "}
          <strong style={{ color: "var(--gk-red)" }}>
            {formatKes(balanceNum)}
          </strong>
        </span>
      </div>

      {feedback && (
        <div
          className="rounded-lg border px-4 py-2.5 text-xs font-bold"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-black)",
          }}
        >
          {feedback}
        </div>
      )}

      {error && (
        <div
          className="rounded-lg border px-4 py-2.5 text-xs font-bold"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <label className="block space-y-1">
          <span className="text-xs font-bold">Event Name</span>
          <input
            type="text"
            required
            value={form.event_name}
            onChange={(e) => updateField("event_name", e.target.value)}
            placeholder="Kamau Wedding Reception"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Category</span>
          <select
            value={form.event_type}
            onChange={(e) => updateField("event_type", e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm font-semibold"
            style={inputStyle}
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
          <span className="text-xs font-bold">Event Date</span>
          <input
            type="date"
            required
            value={form.event_date}
            onChange={(e) => updateField("event_date", e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Client Name</span>
          <input
            type="text"
            required
            value={form.client_name}
            onChange={(e) => updateField("client_name", e.target.value)}
            placeholder="Full name"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Phone</span>
          <input
            type="tel"
            required
            value={form.client_phone}
            onChange={(e) => updateField("client_phone", e.target.value)}
            placeholder="0712 345 678"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Guests</span>
          <input
            type="number"
            min="1"
            value={form.guest_count}
            onChange={(e) => updateField("guest_count", e.target.value)}
            placeholder="150"
            className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Total Quote (KES)</span>
          <input
            type="number"
            min="1"
            step="0.01"
            required
            value={form.total_quote}
            onChange={(e) => updateField("total_quote", e.target.value)}
            placeholder="150000"
            className="w-full rounded-lg border px-3 py-2 text-sm font-bold tabular-nums"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Initial Deposit (KES)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.deposit_amount}
            onChange={(e) => updateField("deposit_amount", e.target.value)}
            placeholder="50000"
            className="w-full rounded-lg border px-3 py-2 text-sm font-bold tabular-nums"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Installments</span>
          <select
            value={form.installment_count}
            onChange={(e) => updateField("installment_count", e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm font-semibold"
            style={inputStyle}
          >
            <option value="1">1 Payment</option>
            <option value="2">2 Installments</option>
            <option value="3">3 Installments</option>
            <option value="4">4 Installments</option>
          </select>
        </label>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <label className="flex-1 block space-y-1">
          <span className="text-xs font-bold">Notes</span>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            placeholder="Menu preferences, venue access, setup timing"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="gk-btn gk-btn-red px-5 py-2.5 text-xs font-extrabold shrink-0"
        >
          {submitting ? "Saving..." : "Create Event"}
        </button>
      </div>
    </form>
  );
}