import { useEffect, useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes, formatShortDate } from "../../utils/formatters";

const STORAGE_KEY = "gk_last_partial_booking_summary";

const SERVICE_OPTIONS = [
  { service_slug: "weddings-receptions", event_type: "wedding" },
  { service_slug: "corporate-conferences", event_type: "corporate" },
  { service_slug: "graduations-family-gatherings", event_type: "graduation" },
  { service_slug: "private-parties-milestones", event_type: "other" },
  { service_slug: "tea-breaks-refreshments", event_type: "corporate" },
  { service_slug: "buffet-live-stations", event_type: "other" },
  { service_slug: "custom-dietary-menus", event_type: "other" },
  { service_slug: "onsite-crew-cleanup", event_type: "other" },
];

const GUEST_PRESETS = ["50", "100", "150", "200", "300", "500"];
const INSTALLMENT_OPTIONS = ["2", "3", "4"];
const AGREEMENT_TYPES = [
  "Signed Catering Contract",
  "Written Quote & Terms Approved",
  "Corporate Service Order (LPO)",
];

const LABELS = {
  // Booking
  booking: "Booking",
  balance: "Balance",
  summary: "Summary",
  event: "Event",
  category: "Category",
  date: "Date",
  client: "Client",
  guests: "Guests",
  quote: "Quote",
  plan: "Plan",
  method: "Method",
  deposit: "Deposit",
  agreement: "Agreement",
  notes: "Notes",
  create: "Create",
  dismiss: "Dismiss",
  payment: "Payment",
  // Plans / methods
  full: "Full",
  installment: "Installment",
  installments: "Installments",
  mpesa: "Mpesa",
  cash: "Cash",
  phone: "Phone",
  saving: "Saving",
  failed: "Failed",
  // Service slugs
  "weddings-receptions": "Weddings & Receptions",
  "corporate-conferences": "Corporate Conferences",
  "graduations-family-gatherings": "Graduations & Family Gatherings",
  "private-parties-milestones": "Private Parties & Milestones",
  "tea-breaks-refreshments": "Tea Breaks & Refreshments",
  "buffet-live-stations": "Buffet & Live Stations",
  "custom-dietary-menus": "Custom Dietary Menus",
  "onsite-crew-cleanup": "Onsite Crew & Cleanup",
  // Agreements
  "Signed Catering Contract": "Signed Catering Contract",
  "Written Quote & Terms Approved": "Written Quote & Terms Approved",
  "Corporate Service Order (LPO)": "Corporate Service Order (LPO)",
};

function t(key) {
  if (key == null || key === "") return "";
  return LABELS[key] ?? String(key);
}

const INITIAL_STATE = {
  event_name: "",
  service_slug: SERVICE_OPTIONS[0].service_slug,
  client_name: "",
  client_phone: "",
  event_date: "",
  guest_count: "150",
  total_quote: "",
  deposit_amount: "",
  payment_plan: "installment",
  payment_method: "stk",
  installment_count: "2",
  agreement_signed: false,
  agreement_type: AGREEMENT_TYPES[0],
  notes: "",
};

const labelClass = "block space-y-1 sm:space-y-1.5 min-w-0";
const labelTextClass =
  "block text-[10px] sm:text-[11px] font-semibold tracking-wide opacity-65";
const fieldClass =
  "w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium outline-none transition-colors tabular-nums";

function readSavedSummary() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSavedSummary(summary) {
  try {
    if (summary) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(summary));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota/access errors
  }
}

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
  const [submittedSummary, setSubmittedSummary] = useState(() =>
    readSavedSummary()
  );
  const [error, setError] = useState("");

  useEffect(() => {
    writeSavedSummary(submittedSummary);
  }, [submittedSummary]);

  const totalQuoteNum = Number(form.total_quote || 0);
  const depositNum = Number(form.deposit_amount || 0);
  const isFullPlan = form.payment_plan === "full";
  const balanceNum = isFullPlan
    ? totalQuoteNum
    : Math.max(0, totalQuoteNum - depositNum);

  function updateField(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "payment_plan" && value === "full") {
        next.installment_count = "1";
        next.deposit_amount = prev.total_quote || "";
      } else if (
        field === "payment_plan" &&
        value === "installment" &&
        prev.installment_count === "1"
      ) {
        next.installment_count = "2";
      }
      return next;
    });
  }

  function handleDismissSummary() {
    setSubmittedSummary(null);
    writeSavedSummary(null);
  }

  function handleProceedClick() {
    if (!submittedSummary || !onGoToInstallments) return;
    const payload = submittedSummary.paymentPayload;
    writeSavedSummary(null);
    onGoToInstallments(payload);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    e.stopPropagation();
    setError("");

    if (!form.agreement_signed) {
      setError(t("agreement"));
      return;
    }
    if (totalQuoteNum <= 0) {
      setError(t("quote"));
      return;
    }
    if (!isFullPlan && (depositNum < 0 || depositNum > totalQuoteNum)) {
      setError(t("deposit"));
      return;
    }

    const selectedService =
      SERVICE_OPTIONS.find((item) => item.service_slug === form.service_slug) ||
      SERVICE_OPTIONS[0];

    const eventName = form.event_name.trim();
    const clientName = form.client_name.trim();
    const clientPhone = form.client_phone.trim();
    const installmentCount = isFullPlan
      ? 1
      : Math.max(2, Number(form.installment_count || 2));
    const notesTrimmed = form.notes.trim();
    const backendMethod =
      form.payment_method === "cash" ? "manual_cash" : "mpesa_stk";

    const initialInstallmentAmount =
      depositNum > 0
        ? depositNum
        : Math.max(1, Math.round(totalQuoteNum / installmentCount));

    const targetPaymentAmount = isFullPlan
      ? totalQuoteNum
      : initialInstallmentAmount;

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
        deposit_amount: isFullPlan
          ? String(totalQuoteNum)
          : form.deposit_amount || "0",
        payment_plan: form.payment_plan,
        payment_method: backendMethod,
        installment_count: installmentCount,
        agreement_confirmed: true,
        agreement_signed: true,
        agreement_type: form.agreement_type,
        notes: notesTrimmed,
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
        firstInst?.balance_due ?? firstInst?.amount ?? initialInstallmentAmount
      );
      const resolvedInstallmentAmount =
        instAmount > 0 ? instAmount : initialInstallmentAmount;
      const resolvedPaymentAmount = isFullPlan
        ? totalQuoteNum
        : resolvedInstallmentAmount;

      const initialPaymentPayload = {
        eventId: created?.id ?? firstInst?.event ?? null,
        eventName,
        clientName,
        phone: clientPhone,
        installmentId: firstInst?.id ?? null,
        amount: resolvedPaymentAmount || targetPaymentAmount,
        fullAmount: totalQuoteNum,
        installmentAmount: resolvedInstallmentAmount,
        mode: form.payment_plan,
        method: form.payment_method,
        installmentCount,
      };

      const nextSummary = {
        eventName,
        serviceSlug: selectedService.service_slug,
        eventDate: form.event_date,
        clientName,
        clientPhone,
        guestCount: Number(form.guest_count || 0),
        totalQuote: totalQuoteNum,
        depositAmount: isFullPlan ? totalQuoteNum : depositNum,
        balanceDue: isFullPlan ? totalQuoteNum : balanceNum,
        initialInstallmentAmount: resolvedInstallmentAmount,
        installmentCount,
        paymentPlan: form.payment_plan,
        paymentMethod: form.payment_method,
        agreementType: form.agreement_type,
        notes: notesTrimmed,
        paymentPayload: initialPaymentPayload,
      };

      writeSavedSummary(nextSummary);
      setSubmittedSummary(nextSummary);
      setForm(INITIAL_STATE);

      if (onCreated) {
        await onCreated(initialPaymentPayload);
      }
    } catch (err) {
      setError(err?.message || t("failed"));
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
      className="gk-card w-full max-w-full min-w-0 p-3 sm:p-6 space-y-3 sm:space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 min-w-0">
        <h3 className="text-sm sm:text-xl font-extrabold min-w-0 break-words">
          {t("booking")}
        </h3>

        <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs tabular-nums shrink-0">
          <div className="flex items-baseline gap-1.5">
            <span className="opacity-60 font-medium">{t("balance")}</span>
            <strong
              className="text-xs sm:text-sm font-bold break-words"
              style={{ color: "var(--gk-red)" }}
            >
              {formatKes(balanceNum)}
            </strong>
          </div>
        </div>
      </div>

      {submittedSummary && (
        <section
          role="status"
          aria-label={t("summary")}
          className="rounded-xl border p-2.5 sm:p-4 space-y-2.5 sm:space-y-3 min-w-0"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-red)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
            <div className="space-y-0.5 min-w-0 tabular-nums">
              <p
                className="text-[11px] sm:text-xs font-extrabold break-words"
                style={{ color: "var(--gk-red)" }}
              >
                {submittedSummary.paymentPlan === "full"
                  ? t("full")
                  : t("installment")}{" "}
                &bull;{" "}
                {submittedSummary.paymentMethod === "cash"
                  ? t("cash")
                  : t("mpesa")}
              </p>
              <p className="text-[11px] sm:text-xs opacity-75 break-words">
                <strong>
                  {formatKes(submittedSummary.paymentPayload.amount)}
                </strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDismissSummary}
                className="gk-btn gk-btn-white text-[11px] sm:text-xs py-1.5 px-2.5 sm:px-3 cursor-pointer min-w-0 break-words"
              >
                {t("dismiss")}
              </button>
              <button
                type="button"
                onClick={handleProceedClick}
                className="gk-btn gk-btn-red text-[11px] sm:text-xs py-1.5 px-2.5 sm:px-3.5 cursor-pointer min-w-0 break-words"
              >
                {t("payment")}
              </button>
            </div>
          </div>

          <div
            className="rounded-lg border p-2 sm:p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5 text-[10px] sm:text-xs tabular-nums min-w-0"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("event")}
              </span>
              <strong className="block font-extrabold break-words leading-tight">
                {submittedSummary.eventName}
              </strong>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("category")}
              </span>
              <span className="block font-bold break-words leading-tight">
                {t(submittedSummary.serviceSlug)}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("date")}
              </span>
              <span className="block font-bold break-words leading-tight">
                {formatShortDate(submittedSummary.eventDate)}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("guests")}
              </span>
              <span className="block font-bold break-words leading-tight">
                {submittedSummary.guestCount}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("client")}
              </span>
              <span className="block font-bold break-words leading-tight">
                {submittedSummary.clientName}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("phone")}
              </span>
              <span className="block font-bold break-words leading-tight">
                {submittedSummary.clientPhone}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("quote")}
              </span>
              <strong className="block font-extrabold break-words leading-tight">
                {formatKes(submittedSummary.totalQuote)}
              </strong>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase opacity-60">
                {t("plan")}
              </span>
              <span className="block font-bold break-words leading-tight">
                {submittedSummary.paymentPlan === "full"
                  ? t("full")
                  : `${submittedSummary.installmentCount}x`}
              </span>
            </div>
          </div>
        </section>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border px-3 sm:px-3.5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold break-words"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 lg:gap-4 min-w-0">
        <label className={labelClass}>
          <span className={labelTextClass}>{t("event")}</span>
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
          <span className={labelTextClass}>{t("category")}</span>
          <select
            value={form.service_slug}
            onChange={(e) => updateField("service_slug", e.target.value)}
            className={fieldClass}
            style={inputStyle}
          >
            {SERVICE_OPTIONS.map((item) => (
              <option key={item.service_slug} value={item.service_slug}>
                {t(item.service_slug)}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>{t("date")}</span>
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
          <span className={labelTextClass}>{t("client")}</span>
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
          <span className={labelTextClass}>{t("phone")}</span>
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
          <span className={labelTextClass}>{t("guests")}</span>
          <select
            value={form.guest_count}
            onChange={(e) => updateField("guest_count", e.target.value)}
            className={`${fieldClass} tabular-nums`}
            style={inputStyle}
          >
            {GUEST_PRESETS.map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>{t("quote")}</span>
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
          <span className={labelTextClass}>{t("plan")}</span>
          <select
            value={form.payment_plan}
            onChange={(e) => updateField("payment_plan", e.target.value)}
            className={fieldClass}
            style={inputStyle}
          >
            <option value="full">{t("full")}</option>
            <option value="installment">{t("installment")}</option>
          </select>
        </label>

        <label className={labelClass}>
          <span className={labelTextClass}>{t("method")}</span>
          <select
            value={form.payment_method}
            onChange={(e) => updateField("payment_method", e.target.value)}
            className={fieldClass}
            style={inputStyle}
          >
            <option value="stk">{t("mpesa")}</option>
            <option value="cash">{t("cash")}</option>
          </select>
        </label>

        {!isFullPlan && (
          <>
            <label className={labelClass}>
              <span className={labelTextClass}>{t("deposit")}</span>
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

            <label className={labelClass}>
              <span className={labelTextClass}>{t("installments")}</span>
              <select
                value={form.installment_count}
                onChange={(e) =>
                  updateField("installment_count", e.target.value)
                }
                className={`${fieldClass} tabular-nums`}
                style={inputStyle}
              >
                {INSTALLMENT_OPTIONS.map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>

      <div
        className="rounded-xl border p-2.5 sm:p-4 grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4 items-center min-w-0"
        style={{
          backgroundColor: "var(--gk-surface)",
          borderColor: "var(--gk-border)",
        }}
      >
        <label className="flex items-center gap-1.5 sm:gap-2.5 text-[10px] sm:text-xs font-medium opacity-80 cursor-pointer min-w-0">
          <input
            type="checkbox"
            checked={form.agreement_signed}
            onChange={(e) => updateField("agreement_signed", e.target.checked)}
            className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
          />
          <span className="leading-snug break-words">{t("agreement")}</span>
        </label>

        <select
          aria-label={t("agreement")}
          value={form.agreement_type}
          disabled={!form.agreement_signed}
          onChange={(e) => updateField("agreement_type", e.target.value)}
          className={`${fieldClass} text-[10px] sm:text-xs`}
          style={inputStyle}
        >
          {AGREEMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(type)}
            </option>
          ))}
        </select>
      </div>

      <label className={labelClass}>
        <span className={labelTextClass}>{t("notes")}</span>
        <textarea
          rows={2}
          value={form.notes}
          onChange={(e) => updateField("notes", e.target.value)}
          className={`${fieldClass} col-span-2`}
          style={inputStyle}
        />
      </label>

      <div className="flex justify-stretch sm:justify-end">
        <button
          type="submit"
          disabled={submitting || !form.agreement_signed}
          className="gk-btn gk-btn-red w-full sm:w-auto text-[11px] sm:text-xs py-2 sm:py-2.5 px-4 sm:px-5"
        >
          {submitting ? t("saving") : t("create")}
        </button>
      </div>
    </form>
  );
}