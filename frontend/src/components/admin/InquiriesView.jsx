import { useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes, formatShortDate } from "../../utils/formatters";

const STATUS_FILTERS = ["all", "new", "contacted", "converted", "closed"];

export default function InquiriesView({
  inquiries,
  canManageEvents,
  onInquiriesChanged,
}) {
  const safeInquiries = Array.isArray(inquiries) ? inquiries : [];

  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [convertingInquiry, setConvertingInquiry] = useState(null);
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState("wedding");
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
    setConvertingInquiry(inq);
    setEventName(`${inq.name} - ${inq.package_topic}`);
    setEventType("wedding");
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
      setFeedback(`Updated inquiry #${inq.id} (${inq.name}) to ${nextStatus}.`);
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
        `Converted inquiry #${convertingInquiry.id} into event "${res.event.event_name}" with ${formatKes(
          numericDeposit
        )} agreed deposit.`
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
    <div className="space-y-6">
      {/* Header & Lead Counts */}
      <header className="gk-surface-card p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="gk-badge-red">Website Leads</span>
            <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
              KES &bull; Africa/Nairobi
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Customer Catering Inquiries
          </h2>
          <p className="text-sm opacity-80 max-w-2xl">
            Review incoming website requests, update follow-up status, and
            convert confirmed leads into catering events with agreed deposits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="gk-badge-red">{newCount} New</span>
          <span className="gk-badge-black">{convertedCount} Converted</span>
          <span className="gk-badge-black">{safeInquiries.length} Total</span>
        </div>
      </header>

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

      {/* Conversion Drawer / Panel */}
      {convertingInquiry && canManageEvents && (
        <form
          onSubmit={handleConvertSubmit}
          className="gk-card p-6 space-y-5 border-2"
          style={{ borderColor: "var(--gk-red)" }}
        >
          <div
            className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b"
            style={{ borderColor: "var(--gk-border)" }}
          >
            <div className="space-y-1">
              <span className="gk-badge-red">
                Convert Lead #{convertingInquiry.id}
              </span>
              <h3 className="text-xl font-extrabold pt-1">
                Create Event for {convertingInquiry.name}
              </h3>
              <p className="text-xs opacity-75">
                Phone: <strong>{convertingInquiry.phone}</strong> &bull;
                Requested Date:{" "}
                <strong>{formatShortDate(convertingInquiry.event_date)}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setConvertingInquiry(null)}
              className="gk-btn gk-btn-black text-xs py-1.5 px-3"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase">Event Name *</span>
              <input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                required
                className="w-full rounded-lg border px-3.5 py-2 text-sm"
                style={inputStyle}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase">Event Category *</span>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full rounded-lg border px-3.5 py-2 text-sm font-semibold"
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

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase">
                Total Quote (KES) *
              </span>
              <input
                type="number"
                min="1"
                step="0.01"
                value={totalQuote}
                onChange={(e) => setTotalQuote(e.target.value)}
                placeholder="120000"
                required
                className="w-full rounded-lg border px-3.5 py-2 text-sm font-bold tabular-nums"
                style={inputStyle}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase">
                Agreed Deposit (KES) *
              </span>
              <input
                type="number"
                min="1"
                step="0.01"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="50000"
                required
                className="w-full rounded-lg border px-3.5 py-2 text-sm font-bold tabular-nums"
                style={inputStyle}
              />
            </label>
          </div>

          <div
            className="rounded-xl p-4 border grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border)",
            }}
          >
            <label className="lg:col-span-8 block space-y-1.5">
              <span className="text-xs font-bold uppercase">
                Event Notes &amp; Venue Details
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border px-3.5 py-2 text-sm"
                style={inputStyle}
              />
            </label>

            <div
              className="lg:col-span-4 rounded-lg px-4 py-2.5 border"
              style={{
                backgroundColor: "var(--gk-white)",
                borderColor: "var(--gk-border)",
              }}
            >
              <div className="flex items-center justify-between text-[11px] font-bold uppercase opacity-70">
                <span>Remaining Balance</span>
                {numericTotal > 0 && <span>{100 - depositPct}% Due</span>}
              </div>
              <span
                className="text-lg font-extrabold tabular-nums"
                style={{ color: "var(--gk-red)" }}
              >
                {formatKes(remainingBalance)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={busyId === convertingInquiry.id}
              className="gk-btn gk-btn-red px-6 py-2.5 text-sm font-bold"
            >
              {busyId === convertingInquiry.id
                ? "Converting..."
                : "Confirm & Create Event"}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar & Inquiries Table */}
      <section className="gk-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={
                    active
                      ? "gk-btn gk-btn-red text-xs py-1.5 px-3 capitalize"
                      : "gk-btn gk-btn-black text-xs py-1.5 px-3 opacity-75 hover:opacity-100 capitalize"
                  }
                >
                  {status}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-bold opacity-70 tabular-nums">
            Showing {filteredInquiries.length} of {safeInquiries.length}
          </span>
        </div>

        {filteredInquiries.length === 0 ? (
          <div
            className="rounded-xl p-8 text-center text-sm border border-dashed"
            style={{ borderColor: "var(--gk-border)" }}
          >
            No inquiries match the selected filter.
          </div>
        ) : (
          <div
            className="overflow-x-auto rounded-xl border"
            style={{ borderColor: "var(--gk-border)" }}
          >
            <table className="w-full text-sm text-left">
              <thead
                style={{
                  backgroundColor: "var(--gk-black)",
                  color: "var(--gk-white)",
                }}
              >
                <tr className="text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Event Date</th>
                  <th className="py-3 px-4">Package / Topic</th>
                  <th className="py-3 px-4">Inquiry Notes</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className="border-t align-top"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-extrabold">{inq.name}</p>
                      <span className="text-xs opacity-75">{inq.phone}</span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-xs whitespace-nowrap">
                      {formatShortDate(inq.event_date)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      {inq.package_topic}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-xs leading-relaxed opacity-85">
                        {inq.message || "—"}
                      </p>
                      {inq.converted_event_name && (
                        <div className="mt-1.5">
                          <span className="gk-badge-black">
                            Event: {inq.converted_event_name}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={
                          inq.status === "new" ? "gk-badge-red" : "gk-badge-black"
                        }
                      >
                        {inq.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Status for inquiry ${inq.id}`}
                          value={inq.status}
                          disabled={
                            busyId === inq.id || inq.status === "converted"
                          }
                          onChange={(e) =>
                            handleStatusChange(inq, e.target.value)
                          }
                          className="rounded-lg border px-2.5 py-1.5 text-xs font-bold disabled:opacity-60"
                          style={inputStyle}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="converted" disabled>
                            Converted
                          </option>
                          <option value="closed">Closed</option>
                        </select>

                        {canManageEvents && inq.status !== "converted" && (
                          <button
                            type="button"
                            disabled={busyId === inq.id}
                            onClick={() => openConvertModal(inq)}
                            className="gk-btn gk-btn-red text-xs py-1.5 px-3"
                          >
                            Convert to Event
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}