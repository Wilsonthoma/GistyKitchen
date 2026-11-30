import { useState } from "react";
import { cateringApi } from "../../api/client";

function formatKes(value) {
  const num = Number(value || 0);
  return `KES ${num.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function InquiriesView({
  inquiries,
  canManageEvents,
  onInquiriesChanged,
}) {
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
      setError("Agreed deposit must be greater than KES 0 and not exceed total quote.");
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

  return (
    <div className="space-y-6">
      <section className="gk-surface-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="gk-badge-red">Website Leads</span>
          <h2 className="text-3xl pt-1">Customer Catering Inquiries</h2>
          <p className="text-sm mt-1">
            Follow up on public inquiries in KES (Africa/Nairobi) and convert confirmed bookings into events with agreed deposits.
          </p>
        </div>
        <span className="gk-badge-black">{inquiries.length} Inquiry(ies)</span>
      </section>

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

      {convertingInquiry && canManageEvents && (
        <form onSubmit={handleConvertSubmit} className="gk-card p-6 space-y-4 border-2" style={{ borderColor: "var(--gk-red)" }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="gk-badge-red">Convert Lead #{convertingInquiry.id}</span>
              <h3 className="text-2xl pt-1">
                Create Event for {convertingInquiry.name} ({convertingInquiry.phone})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setConvertingInquiry(null)}
              className="gk-btn gk-btn-black text-xs"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1">
              <span className="text-sm font-bold">Event Name</span>
              <input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                required
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm font-bold">Event Type</span>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm font-bold"
                style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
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
              <span className="text-sm font-bold">Total Quote (KES)</span>
              <input
                type="number"
                min="1"
                step="0.01"
                value={totalQuote}
                onChange={(e) => setTotalQuote(e.target.value)}
                placeholder="120000"
                required
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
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
                placeholder="50000"
                required
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <label className="sm:col-span-2 block space-y-1">
              <span className="text-sm font-bold">Event Notes</span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={{ borderColor: "var(--gk-border)", backgroundColor: "var(--gk-white)" }}
              />
            </label>

            <div className="gk-surface-card px-4 py-2.5 text-xs">
              <span className="font-bold uppercase block">Remaining Balance</span>
              <span className="text-sm font-bold" style={{ color: "var(--gk-red)" }}>
                {formatKes(remainingBalance)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={busyId === convertingInquiry.id}
            className="gk-btn gk-btn-red"
          >
            {busyId === convertingInquiry.id
              ? "Converting..."
              : "Confirm & Create Event"}
          </button>
        </form>
      )}

      <section className="gk-card p-6">
        {inquiries.length === 0 ? (
          <p className="text-sm">No website inquiries submitted yet.</p>
        ) : (
          <div
            className="overflow-x-auto rounded-lg border"
            style={{ borderColor: "var(--gk-border)" }}
          >
            <table className="w-full text-sm text-left">
              <thead
                style={{
                  backgroundColor: "var(--gk-black)",
                  color: "var(--gk-white)",
                }}
              >
                <tr className="text-xs uppercase">
                  <th className="py-2.5 px-3">Client</th>
                  <th className="py-2.5 px-3">Event Date</th>
                  <th className="py-2.5 px-3">Package</th>
                  <th className="py-2.5 px-3">Details</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className="border-t align-top"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
                    <td className="py-2.5 px-3">
                      <p className="font-bold">{inq.name}</p>
                      <span className="text-xs">{inq.phone}</span>
                    </td>
                    <td className="py-2.5 px-3 font-bold">{inq.event_date}</td>
                    <td className="py-2.5 px-3">{inq.package_topic}</td>
                    <td className="py-2.5 px-3 max-w-xs">
                      <p className="text-xs leading-relaxed">
                        {inq.message || "—"}
                      </p>
                      {inq.converted_event_name && (
                        <span className="gk-badge-black mt-1">
                          Event: {inq.converted_event_name}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={
                          inq.status === "new" ? "gk-badge-red" : "gk-badge-black"
                        }
                      >
                        {inq.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Status for inquiry ${inq.id}`}
                          value={inq.status}
                          disabled={busyId === inq.id || inq.status === "converted"}
                          onChange={(e) => handleStatusChange(inq, e.target.value)}
                          className="rounded-lg border px-2 py-1 text-xs font-bold disabled:opacity-60"
                          style={{
                            borderColor: "var(--gk-border)",
                            backgroundColor: "var(--gk-white)",
                          }}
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
                            className="gk-btn gk-btn-red text-xs py-1 px-2.5"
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