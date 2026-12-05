import { useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes } from "../../utils/formatters";

const EVENT_TYPES = [
  { value: "weddings-receptions", label: "Weddings & Receptions" },
  { value: "corporate-conferences", label: "Corporate & Conferences" },
  {
    value: "graduations-family-gatherings",
    label: "Graduations & Family Gatherings",
  },
  {
    value: "private-parties-milestones",
    label: "Private Parties & Milestones",
  },
  { value: "tea-breaks-refreshments", label: "Tea Breaks & Refreshments" },
  { value: "buffet-live-stations", label: "Buffet & Live Stations" },
  { value: "custom-dietary-menus", label: "Custom Dietary Menus" },
  { value: "onsite-crew-cleanup", label: "Onsite Crew & Cleanup" },
];

const GUEST_PRESETS = ["50", "100", "150", "200", "300", "500"];

const INSTALLMENT_OPTIONS = ["1", "2", "3", "4"];

const AGREEMENT_TYPES = [
  "Signed Catering Contract",
  "Written Quote & Terms Approved",
  "Corporate Service Order (LPO)",
];

const INITIAL_STATE = {
  event_name: "",
  event_type: "weddings-receptions",
  service_slug: "weddings-receptions",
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
    setForm((prev) => {
      if (field === "event_type") {
        return { ...prev, event_type: value, service_slug: value };
      }
      return { ...prev, [field]: value };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback("");
    setError("");

    if (!form.agreement_signed) {
      setError("Confirm a client agreement before creating an event booking.");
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
        event_name: form.event_name.trim(),
        event_type: form.event_type,
        service_slug: form.service_slug || form.event_type,
        client_name: form.client_name.trim(),
        client_phone: form.client_phone.trim(),
        customer_name: form.client_name.trim(),
        customer_phone: form.client_phone.trim(),
        event_date: form.event_date,
        guest_count: Number(form.guest_count || 0),
        total_quote: form.total_quote,
        deposit_amount: form.deposit_amount || "0",
        installment_count: Number(form.installment_count || 2),
        agreement_confirmed: true,
        agreement_signed: true,
        agreement_type: form.agreement_type,
        notes: form.notes.trim(),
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
          <p className="text-xs opacity-75">
            Requires a confirmed agreement to create; food, assets, staff &amp;
            budget unlock once initial payment is recorded.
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
          <span className="text-xs font-bold">Service / Occasion</span>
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
            placeholder="Jane Kamau"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Client Phone</span>
          <input
            type="tel"
            required
            value={form.client_phone}
            onChange={(e) => updateField("client_phone", e.target.value)}
            placeholder="0712345678"
            className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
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
            {GUEST_PRESETS.map((count) => (
              <option key={count} value={count}>
                {count} guests
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Total Quote (KES)</span>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={form.total_quote}
            onChange={(e) => updateField("total_quote", e.target.value)}
            placeholder="150000"
            className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Initial Deposit (KES)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.deposit_amount}
            onChange={(e) => updateField("deposit_amount", e.target.value)}
            placeholder="50000"
            className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
            style={inputStyle}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold">Installments</span>
          <select
            value={form.installment_count}
            onChange={(e) => updateField("installment_count", e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm font-semibold tabular-nums"
            style={inputStyle}
          >
            {INSTALLMENT_OPTIONS.map((num) => (
              <option key={num} value={num}>
                {num} {num === "1" ? "installment" : "installments"}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div
        className="rounded-xl border p-4 space-y-3"
        style={{
          backgroundColor: "var(--gk-surface)",
          borderColor: "var(--gk-border)",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <label className="flex items-start gap-2.5 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={form.agreement_signed}
              onChange={(e) => updateField("agreement_signed", e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0"
            />
            <span>
              Client agreement confirmed (pricing, dates, and deposit schedule
              verified).
            </span>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold">Agreement Basis</span>
            <select
              value={form.agreement_type}
              disabled={!form.agreement_signed}
              onChange={(e) => updateField("agreement_type", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-xs font-semibold"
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

        <p className="text-xs opacity-75">
          Fulfillment status:{" "}
          <strong>
            {allocationReady
              ? "Ready for food, asset, staff & budget allocation once initial payment is recorded."
              : form.agreement_signed
              ? "Agreement confirmed — record initial payment to unlock fulfillment allocation."
              : "Confirm agreement first to create booking."}
          </strong>
        </p>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-bold">Event Notes</span>
        <textarea
          rows={2}
          value={form.notes}
          onChange={(e) => updateField("notes", e.target.value)}
          placeholder="Venue access times, dietary notes, or setup instructions"
          className="w-full rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting || !form.agreement_signed}
          className="gk-btn gk-btn-red text-xs py-2.5 px-5"
        >
          {submitting ? "Creating..." : "Create Event Booking"}
        </button>
      </div>
    </form>
  );
}