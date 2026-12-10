import { useState } from "react";
import { cateringApi } from "../../api/client";
import {
  EVENT_CATEGORY_OPTIONS,
  INQUIRY_STATUS_FILTERS,
  WORKSPACE_DEFAULTS,
} from "../../config/adminWorkspaceConfig";
import { formatKes, formatShortDate } from "../../utils/formatters";

const SERVICE_SLUG_TO_EVENT_TYPE = {
  "weddings-receptions": "wedding",
  "corporate-conferences": "corporate",
  "graduations-family-gatherings": "graduation",
  "private-parties-milestones": "birthday",
  "tea-breaks-refreshments": "corporate",
  "buffet-live-stations": "other",
  "custom-dietary-menus": "other",
  "onsite-crew-cleanup": "other",
};

function inferEventTypeFromInquiry(inq, fallback) {
  const haystack = `${inq?.package_interest || ""} ${
    inq?.package_topic || ""
  } ${inq?.message || ""}`.toLowerCase();

  for (const [slug, mappedType] of Object.entries(SERVICE_SLUG_TO_EVENT_TYPE)) {
    if (haystack.includes(slug)) return mappedType;
    const tokens = slug.split("-").filter((t) => t.length > 3);
    if (tokens.some((tok) => haystack.includes(tok))) return mappedType;
  }
  return fallback;
}

export default function InquiriesView({
  inquiries,
  canManageEvents,
  onInquiriesChanged,
  statusFilters = INQUIRY_STATUS_FILTERS,
  eventCategoryOptions = EVENT_CATEGORY_OPTIONS,
  defaultEventCategory = WORKSPACE_DEFAULTS.defaultEventCategory,
}) {
  const safeInquiries = Array.isArray(inquiries) ? inquiries : [];

  const [statusFilter, setStatusFilter] = useState(statusFilters[0] || "all");
  const [busyId, setBusyId] = useState(null);
  const [convertingInquiry, setConvertingInquiry] = useState(null);
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState(defaultEventCategory);
  const [totalQuote, setTotalQuote] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const numericTotal = Number(totalQuote || 0);
  const numericDeposit = Number(depositAmount || 0);
  const remainingBalance = Math.max(0, numericTotal - numericDeposit);
  const depositPct =
    numericTotal > 0
      ? Math.min(100, Math.round((numericDeposit / numericTotal) * 100))
      : 0;

  const newCount = safeInquiries.filter((inq) => inq.status === "new").length;
  const convertedCount = safeInquiries.filter(
    (inq) => inq.status === "converted"
  ).length;

  const filteredInquiries =
    statusFilter === "all"
      ? safeInquiries
      : safeInquiries.filter((inq) => inq.status === statusFilter);

  function openConvertModal(inq) {
    const labelName = inq.full_name || inq.name || "";
    const interest = inq.package_interest || inq.package_topic || "";
    const parts = [labelName, interest].filter(Boolean);
    setConvertingInquiry(inq);
    setEventName(parts.join(WORKSPACE_DEFAULTS.inquiryTitleSeparator));
    setEventType(inferEventTypeFromInquiry(inq, defaultEventCategory));
    setTotalQuote("");
    setDepositAmount("");
    setNotes(inq.message || "");
    setFeedback("");
    setError("");
  }

  async function handleStatusChange(inq, nextStatus) {
    setBusyId(inq.id);
    setFeedback("");
    setError("");
    try {
      await cateringApi.updateInquiryStatus(inq.id, nextStatus);
      const displayName = inq.full_name || inq.name || `#${inq.id}`;
      setFeedback(
        `Updated inquiry #${inq.id} (${displayName}) to ${nextStatus}.`
      );
      await onInquiriesChanged();
    } catch (err) {
      setError(err.message || "Could not update inquiry status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConvertSubmit(e) {
    e.preventDefault();
    if (!convertingInquiry) return;

    if (numericTotal <= 0) {
      setError("Total quote must be greater than KES 0.");
      return;
    }
    if (numericDeposit <= 0 || numericDeposit > numericTotal) {
      setError(
        "Agreed deposit must be greater than KES 0 and not exceed total quote."
      );
      return;
    }

    setBusyId(convertingInquiry.id);
    setFeedback("");
    setError("");
    try {
      const res = await cateringApi.convertInquiry(convertingInquiry.id, {
        event_name: eventName.trim(),
        event_type: eventType,
        total_quote: totalQuote,
        deposit_amount: depositAmount,
        notes: notes.trim(),
      });
      setFeedback(
        `Converted inquiry #${convertingInquiry.id} into event "${
          res?.event?.event_name || eventName.trim()
        }" with ${formatKes(numericDeposit)} agreed deposit.`
      );
      setConvertingInquiry(null);
      await onInquiriesChanged();
    } catch (err) {
      setError(err.message || "Could not convert inquiry into an event.");
    } finally {
      setBusyId(null);
    }
  }

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <header className="gk-surface-card p-3 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-4 min-w-0">
        <div className="space-y-1 min-w-0">
          <h2 className="text-base sm:text-3xl font-extrabold tracking-tight break-words">
            Customer Catering Inquiries &amp; Consultations
          </h2>
          <p className="text-[11px] sm:text-sm opacity-80 max-w-2xl break-words leading-snug">
            Review event inquiries and custom menu consultations, update
            follow-up status, and convert confirmed leads into events with agreed
            deposits.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
          <span className="gk-badge-red text-[10px] sm:text-xs text-center break-words">
            {newCount} New
          </span>
          <span className="gk-badge-black text-[10px] sm:text-xs text-center break-words">
            {convertedCount} Converted
          </span>
          <span className="gk-badge-black col-span-2 sm:col-span-1 text-[10px] sm:text-xs text-center break-words">
            {safeInquiries.length} Total
          </span>
        </div>
      </header>

      {feedback && (
        <div
          className="rounded-lg p-2.5 sm:p-3.5 text-[11px] sm:text-sm font-bold border break-words"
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
          className="rounded-lg p-2.5 sm:p-3.5 text-[11px] sm:text-sm font-bold border break-words"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
            color: "var(--gk-black)",
          }}
        >
          {error}
        </div>
      )}

      {convertingInquiry && canManageEvents && (
        <form
          onSubmit={handleConvertSubmit}
          className="gk-card p-3 sm:p-6 space-y-3 sm:space-y-5 border-2 min-w-0"
          style={{ borderColor: "var(--gk-red)" }}
        >
          <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-3 pb-2 sm:pb-3 min-w-0">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-extrabold break-words">
                Convert Inquiry #{convertingInquiry.id} to Event
              </h3>
              <p className="text-[10px] sm:text-xs opacity-75 break-words tabular-nums">
                {convertingInquiry.full_name || convertingInquiry.name} &bull;{" "}
                {convertingInquiry.phone} &bull;{" "}
                {formatShortDate(convertingInquiry.event_date)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConvertingInquiry(null)}
              className="gk-btn gk-btn-black text-[11px] sm:text-xs py-1.5 px-2.5 sm:px-3 shrink-0"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 min-w-0">
            <label className="block space-y-1 col-span-2 min-w-0">
              <span className="text-[10px] sm:text-xs font-bold">
                Event Name
              </span>
              <input
                type="text"
                required
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm"
                style={inputStyle}
              />
            </label>

            <label className="block space-y-1 min-w-0">
              <span className="text-[10px] sm:text-xs font-bold">
                Event Category
              </span>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full min-w-0 rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm font-semibold"
                style={inputStyle}
              >
                {eventCategoryOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 min-w-0">
              <span className="text-[10px] sm:text-xs font-bold">
                Total Quote (KES)
              </span>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={totalQuote}
                onChange={(e) => setTotalQuote(e.target.value)}
                className="w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm tabular-nums"
                style={inputStyle}
              />
            </label>

            <label className="block space-y-1 min-w-0">
              <span className="text-[10px] sm:text-xs font-bold">
                Agreed Deposit (KES)
              </span>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm tabular-nums"
                style={inputStyle}
              />
            </label>

            <div
              className="rounded-lg border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-xs tabular-nums flex flex-col justify-center col-span-2 lg:col-span-3 min-w-0 break-words"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border)",
              }}
            >
              <span>
                Deposit Share: <strong>{depositPct}%</strong> &bull; Remaining
                Balance: <strong>{formatKes(remainingBalance)}</strong>
              </span>
            </div>
          </div>

          <label className="block space-y-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-bold">
              Event Notes
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm"
              style={inputStyle}
            />
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busyId === convertingInquiry.id}
              className="gk-btn gk-btn-red w-full sm:w-auto text-[11px] sm:text-xs py-2 sm:py-2.5 px-3 sm:px-5"
            >
              {busyId === convertingInquiry.id
                ? "Converting..."
                : "Create Event from Inquiry"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 min-w-0">
        {statusFilters.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={
                active
                  ? "gk-btn gk-btn-red text-[11px] sm:text-xs py-1.5 sm:py-2 px-2 sm:px-4 capitalize min-w-0 break-words"
                  : "gk-btn gk-btn-black text-[11px] sm:text-xs py-1.5 sm:py-2 px-2 sm:px-4 capitalize opacity-80 hover:opacity-100 min-w-0 break-words"
              }
            >
              {st}
            </button>
          );
        })}
      </div>

      {filteredInquiries.length === 0 ? (
        <div
          className="gk-card p-4 sm:p-8 text-center text-[11px] sm:text-sm opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          No inquiries in this filter.
        </div>
      ) : (
        <div className="space-y-2.5 sm:space-y-3 min-w-0">
          {filteredInquiries.map((inq) => {
            const clientName = inq.full_name || inq.name || "Client";
            const interestLabel = inq.package_interest || inq.package_topic;
            const guestCount = inq.estimated_guests ?? inq.guest_count;
            const isCustomConsultation = Boolean(
              inq.custom_menu_requested ||
                String(inq.message || "").includes("[CUSTOM MENU CONSULTATION]")
            );

            return (
              <article
                key={inq.id}
                className="gk-card p-2.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4 min-w-0"
              >
                <div className="space-y-1 sm:space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1 sm:gap-2 min-w-0">
                    <h3 className="font-extrabold text-xs sm:text-base break-words">
                      {clientName}
                    </h3>
                    <span
                      className={`text-[10px] sm:text-xs ${
                        inq.status === "converted"
                          ? "gk-badge-black"
                          : "gk-badge-red"
                      }`}
                    >
                      {inq.status || "new"}
                    </span>
                    {isCustomConsultation && (
                      <span className="gk-badge-red text-[10px] sm:text-xs">
                        Custom Consultation
                      </span>
                    )}
                    {interestLabel && (
                      <span className="gk-badge-black text-[10px] sm:text-xs max-w-full truncate">
                        {interestLabel}
                      </span>
                    )}
                  </div>

                  <p className="text-[10px] sm:text-xs opacity-75 tabular-nums break-words">
                    {inq.phone}
                    {inq.email ? ` • ${inq.email}` : ""}
                    {inq.event_date
                      ? ` • Date: ${formatShortDate(inq.event_date)}`
                      : ""}
                    {guestCount ? ` • ${guestCount} guests` : ""}
                  </p>

                  {inq.message && (
                    <p className="text-[10px] sm:text-xs opacity-85 whitespace-pre-line break-words leading-snug">
                      {inq.message}
                    </p>
                  )}
                </div>

                {canManageEvents && (
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
                    {inq.status !== "converted" && (
                      <button
                        type="button"
                        disabled={busyId === inq.id}
                        onClick={() => openConvertModal(inq)}
                        className="gk-btn gk-btn-red text-[10px] sm:text-xs py-1.5 px-2 sm:px-3.5 min-w-0 break-words"
                      >
                        Convert to Event
                      </button>
                    )}

                    {["new", "contacted", "closed"].map((nextSt) =>
                      inq.status === nextSt ? null : (
                        <button
                          key={nextSt}
                          type="button"
                          disabled={busyId === inq.id}
                          onClick={() => handleStatusChange(inq, nextSt)}
                          className="gk-btn gk-btn-black text-[10px] sm:text-xs py-1.5 px-2 sm:px-3 capitalize min-w-0 break-words"
                        >
                          Mark {nextSt}
                        </button>
                      )
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}