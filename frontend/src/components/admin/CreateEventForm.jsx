import { useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes } from "../../utils/formatters";

const EVENT_TYPES = [
  { value: "wedding", label: "Wedding" },
  { value: "corporate", label: "Corporate" },
  { value: "graduation", label: "Graduation" },
  { value: "birthday", label: "Birthday" },
  { value: "funeral", label: "Funeral" },
  { value: "other", label: "Other" },
];

const GUEST_PRESETS = ["50", "100", "150", "200", "300", "500"];

const AGREEMENT_TYPES = [
  "Signed Catering Contract",
  "Written Quote & Terms Approved",
  "Corporate Service Order (LPO)",
];

const INITIAL_STATE = {
  event_name: "",
  event_type: "wedding",
  client_name: "",
  client_phone: "",
  event_date: "",
  guest_count: "150",
  total_quote: "",
  deposit_amount: "",
  installment_count: "2",
  agreement_signed: false,
  agreement_type: AGREEMENT_TYPES[0],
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
  const allocationReady = form.agreement_signed && depositNum > 0;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback("");
    setError("");

    if (!form.agreement_signed) {
      setError("A proper client agreement must be confirmed before creating an event.");
      return;
    }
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
        resource_allocation_unlocked: allocationReady,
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
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold">New Event Booking</h3>
          <p className="text-xs opacity-70">
            Requires a confirmed agreement to create; food, assets, staff &amp; budget unlock once initial payment is recorded.
          </p>
        </div>

        <div className="text-right text-xs tabular-nums">
          <span className="opacity-70 block">Remaining Balance</span>
          <strong className="text-sm" style={{ color: "var(--gk-red)" }}>
            {formatKes(balanceNum)}
          </strong>
        </div>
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
          <span className="text-xs font-bold">Occasion</span>
          <select
            value={form.event_type}
            onChange={(e) => updateField("event_type", e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm font-semibold"
            style={inputStyle}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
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
          <span className="text-xs font-bold">Estimated Guests</span>
          <select
            value={form.guest_count}
            onChange={(e) => updateField("guest_count", e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm font-semibold tabular-nums"
            style={inputStyle}
          >
            {GUEST_PRESETS.map((g) => (
              <option key={g} value={g}>
                {g} guests
              </option>
            ))}
          </select>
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
          <span className="text-xs font-bold">Installment Plan</span>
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

      <div
        className="rounded-xl border p-3.5 grid grid-cols-1 sm:grid-cols-2 items-center gap-3"
        style={{
          borderColor: "var(--gk-border)",
          backgroundColor: "var(--gk-surface)",
        }}
      >
        <label className="inline-flex items-center gap-2.5 text-xs font-extrabold cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.agreement_signed}
            onChange={(e) => updateField("agreement_signed", e.target.checked)}
          />
          Proper agreement confirmed (required)
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Agreement Basis</span>
          <select
            disabled={!form.agreement_signed}
            value={form.agreement_type}
            onChange={(e) => updateField("agreement_type", e.target.value)}
            className="w-full rounded-lg border px-3 py-1.5 text-xs font-semibold"
            style={inputStyle}
          >
            {AGREEMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <label className="flex-1 block space-y-1">
          <span className="text-xs font-bold">Booking Notes</span>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            placeholder="Venue location, preferred menu style, setup time"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <button
          type="submit"
          disabled={submitting || !form.agreement_signed}
          className="gk-btn gk-btn-red px-5 py-2.5 text-xs font-extrabold shrink-0 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Save Booking"}
        </button>
      </div>
    </form>
  );
}