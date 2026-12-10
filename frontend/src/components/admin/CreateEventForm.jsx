import { useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes } from "../../utils/formatters";

const SERVICE_OPTIONS = [
  {
    service_slug: "weddings-receptions",
    event_type: "wedding",
    label: "Weddings & Receptions",
  },
  {
    service_slug: "corporate-conferences",
    event_type: "corporate",
    label: "Corporate & Conferences",
  },
  {
    service_slug: "graduations-family-gatherings",
    event_type: "graduation",
    label: "Graduations & Family Gatherings",
  },
  {
    service_slug: "private-parties-milestones",
    event_type: "other",
    label: "Private Parties & Milestones",
  },
  {
    service_slug: "tea-breaks-refreshments",
    event_type: "corporate",
    label: "Tea Breaks & Refreshments",
  },
  {
    service_slug: "buffet-live-stations",
    event_type: "other",
    label: "Buffet & Live Stations",
  },
  {
    service_slug: "custom-dietary-menus",
    event_type: "other",
    label: "Custom Dietary Menus",
  },
  {
    service_slug: "onsite-crew-cleanup",
    event_type: "other",
    label: "Onsite Crew & Cleanup",
  },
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
  service_slug: SERVICE_OPTIONS[0].service_slug,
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

const labelClass = "block space-y-1.5 min-w-0";
const labelTextClass =
  "block text-[11px] font-semibold tracking-wide opacity-65";
const fieldClass =
  "w-full min-w-0 rounded-lg border px-3 py-2 text-sm font-medium outline-none transition-colors";

function extractFirstInstallment(createdEvent, allEventsRows) {
  if (
    Array.isArray(createdEvent?.installments) &&
    createdEvent.installments.length > 0
  ) {
    return createdEvent.installments[0];
  }

  const rows = Array.isArray(allEventsRows) ? allEventsRows : [];
  const matched =
    (createdEvent?.id != null &&
      rows.find((row) => String(row.id) === String(createdEvent.id))) ||
    rows.find(
      (row) =>
        row.event_name === createdEvent?.event_name &&
        (row.client_phone === createdEvent?.client_phone ||
          row.customer_phone === createdEvent?.client_phone)
    ) ||
    rows[0];

  if (Array.isArray(matched?.installments) && matched.installments.length > 0) {
    return matched.installments[0];
  }

  return null;
}

export default function CreateEventForm({ onCreated, onGoToInstallments }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [createdBookingInfo, setCreatedBookingInfo] = useState(null);
  const [error, setError] = useState("");

  const totalQuoteNum = Number(form.total_quote || 0);
  const depositNum = Number(form.deposit_amount || 0);
  const balanceNum = Math.max(0, totalQuoteNum - depositNum);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setCreatedBookingInfo(null);
    setError("");

    if (!form.agreement_signed) {
      setError("Confirm the client agreement before creating a booking.");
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

    const selectedService =
      SERVICE_OPTIONS.find((item) => item.service_slug === form.service_slug) ||
      SERVICE_OPTIONS[0];

    const eventName = form.event_name.trim();
    const clientName = form.client_name.trim();
    const clientPhone = form.client_phone.trim();
    const installmentCount = Number(form.installment_count || 1);

    const initialAmount =
      depositNum > 0
        ? depositNum
        : Math.max(1, Math.round(totalQuoteNum / Math.max(1, installmentCount)));

    setSubmitting(true);
    try {
      const created = await cateringApi.createEvent({
        event_name: eventName,
        event_type: selectedService.event_type,
        service_slug: selectedService.service_slug,
        client_name: clientName,
        client_phone: clientPhone,
        customer_name: clientName,
        customer_phone: clientPhone,
        event_date: form.event_date,
        guest_count: Number(form.guest_count || 0),
        total_quote: form.total_quote,
        deposit_amount: form.deposit_amount || "0",
        installment_count: installmentCount,
        agreement_confirmed: true,
        agreement_signed: true,
        agreement_type: form.agreement_type,
        notes: form.notes.trim(),
      });

      let firstInst = extractFirstInstallment(created, null);
      if (!firstInst) {
        try {
          const eventsRes = await cateringApi.listEvents();
          const eventsRows = Array.isArray(eventsRes)
            ? eventsRes
            : eventsRes?.results || [];
          firstInst = extractFirstInstallment(created, eventsRows);
        } catch {
          firstInst = null;
        }
      }

      const instAmount = Number(
        firstInst?.balance_due ?? firstInst?.amount ?? initialAmount
      );

      const initialPaymentPayload = {
        eventId: created?.id ?? firstInst?.event ?? null,
        eventName,
        clientName,
        phone: clientPhone,
        installmentId: firstInst?.id ?? null,
        amount: instAmount > 0 ? instAmount : initialAmount,
        installmentCount,
      };

      setCreatedBookingInfo({
        eventName,
        clientName,
        paymentPayload: initialPaymentPayload,
      });
      setForm(INITIAL_STATE);
      if (onCreated) await onCreated(initialPaymentPayload);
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
    <form
      onSubmit={handleSubmit}
      className="gk-card w-full max-w-full min-w-0 p-4 sm:p-6 space-y-4 sm:space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <h3 className="text-base sm:text-xl font-extrabold min-w-0">
          New Event Booking
        </h3>

        <div className="flex items-baseline justify-between sm:justify-end gap-2 text-xs tabular-nums shrink-0">
          <span className="opacity-60 font-medium">Balance Due</span>
          <strong
            className="text-sm font-bold"
            style={{ color: "var(--gk-red)" }}
          >
            {formatKes(balanceNum)}
          </strong>
        </div>
      </div>

      {createdBookingInfo && (
        <div
          role="status"
          className="rounded-lg border px-3.5 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-black)",
          }}
        >
          <span className="font-semibold break-words">
            Booking saved for <strong>{createdBookingInfo.eventName}</strong> (
            {createdBookingInfo.clientName}). Open{" "}
            <strong>Events &amp; Installments</strong> to manage payments and
            schedules.
          </span>
          {onGoToInstallments && (
            <button
              type="button"
              onClick={() =>
                onGoToInstallments(createdBookingInfo.paymentPayload)
              }
              className="gk-btn gk-btn-black text-xs py-1.5 px-3.5 shrink-0 cursor-pointer"
            >
              Go to Events &amp; Installments
            </button>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border px-3.5 py-2.5 text-xs font-semibold break-words"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 min-w-0">
        <label className={labelClass}>
          <span className={labelTextClass}>Event</span>
          <input
            type="text"
            required
            value={form.event_name}
            onChange={(e) => updateField("event_name", e.target.value)}
            className={fieldClass}
            style={inputStyle}
          />
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Category</span>
          <select
            value={form.service_slug}
            onChange={(e) => updateField("service_slug", e.target.value)}
            className={fieldClass}
            style={inputStyle}
          >
            {SERVICE_OPTIONS.map((item) => (
              <option key={item.service_slug} value={item.service_slug}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Date</span>
          <input
            type="date"
            required
            value={form.event_date}
            onChange={(e) => updateField("event_date", e.target.value)}
            className={fieldClass}
            style={inputStyle}
          />
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Client</span>
          <input
            type="text"
            required
            value={form.client_name}
            onChange={(e) => updateField("client_name", e.target.value)}
            className={fieldClass}
            style={inputStyle}
          />
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Phone</span>
          <input
            type="tel"
            required
            value={form.client_phone}
            onChange={(e) => updateField("client_phone", e.target.value)}
            className={`${fieldClass} tabular-nums`}
            style={inputStyle}
          />
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Guests</span>
          <select
            value={form.guest_count}
            onChange={(e) => updateField("guest_count", e.target.value)}
            className={`${fieldClass} tabular-nums`}
            style={inputStyle}
          >
            {GUEST_PRESETS.map((count) => (
              <option key={count} value={count}>
                {count} guests
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Quote (KES)</span>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={form.total_quote}
            onChange={(e) => updateField("total_quote", e.target.value)}
            className={`${fieldClass} tabular-nums`}
            style={inputStyle}
          />
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>Deposit (KES)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.deposit_amount}
            onChange={(e) => updateField("deposit_amount", e.target.value)}
            className={`${fieldClass} tabular-nums`}
            style={inputStyle}
          />
        </label>

        <label className={`${labelClass} sm:col-span-2 lg:col-span-1`}>
          <span className={labelTextClass}>Installments</span>
          <select
            value={form.installment_count}
            onChange={(e) => updateField("installment_count", e.target.value)}
            className={`${fieldClass} tabular-nums`}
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
        className="rounded-xl border p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 items-center min-w-0"
        style={{
          backgroundColor: "var(--gk-surface)",
          borderColor: "var(--gk-border)",
        }}
      >
        <label className="flex items-center gap-2.5 text-xs font-medium opacity-80 cursor-pointer min-w-0">
          <input
            type="checkbox"
            checked={form.agreement_signed}
            onChange={(e) => updateField("agreement_signed", e.target.checked)}
            className="h-4 w-4 shrink-0"
          />
          <span className="leading-snug">Client agreement signed</span>
        </label>

        <select
          aria-label="Agreement document type"
          value={form.agreement_type}
          disabled={!form.agreement_signed}
          onChange={(e) => updateField("agreement_type", e.target.value)}
          className={`${fieldClass} text-xs`}
          style={inputStyle}
        >
          {AGREEMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <label className={labelClass}>
        <span className={labelTextClass}>Notes</span>
        <textarea
          rows={2}
          value={form.notes}
          onChange={(e) => updateField("notes", e.target.value)}
          className={fieldClass}
          style={inputStyle}
        />
      </label>

      <div className="flex justify-stretch sm:justify-end">
        <button
          type="submit"
          disabled={submitting || !form.agreement_signed}
          className="gk-btn gk-btn-red w-full sm:w-auto text-xs py-2.5 px-5"
        >
          {submitting ? "Creating..." : "Create Booking"}
        </button>
      </div>
    </form>
  );
}