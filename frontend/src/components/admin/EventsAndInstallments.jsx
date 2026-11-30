import { useState } from "react";
import { cateringApi } from "../../api/client";

function formatKes(value) {
  const num = Number(value || 0);
  return `KES ${num.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function EventsAndInstallments({
  events,
  canManageEvents,
  onActionComplete,
}) {
  const [busyKey, setBusyKey] = useState("");
  const [phoneOverrides, setPhoneOverrides] = useState({});
  const [receiptInputs, setReceiptInputs] = useState({});
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function handleStkPush(installment) {
    setBusyKey(`stk-${installment.id}`);
    setFeedback("");
    setError("");
    try {
      const overridePhone = (phoneOverrides[installment.id] || "").trim();
      const res = await cateringApi.requestStkPush(installment.id, overridePhone);
      setFeedback(
        res?.detail ||
          res?.CustomerMessage ||
          `STK Push sent for installment #${installment.id}.`
      );
      await onActionComplete();
    } catch (err) {
      setError(err.message || "STK Push request failed.");
    } finally {
      setBusyKey("");
    }
  }

  async function handleManualPayment(installment) {
    setBusyKey(`manual-${installment.id}`);
    setFeedback("");
    setError("");
    try {
      const reference = (receiptInputs[installment.id] || "").trim();
      await cateringApi.recordManualPayment(installment.id, {
        amount: installment.amount,
        mpesa_receipt_number: reference || undefined,
        reference: reference || undefined,
      });
      setFeedback(`Recorded manual payment for installment #${installment.id}.`);
      setReceiptInputs((prev) => ({ ...prev, [installment.id]: "" }));
      await onActionComplete();
    } catch (err) {
      setError(err.message || "Manual payment recording failed.");
    } finally {
      setBusyKey("");
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="gk-badge-black">Schedules &amp; Collections</span>
          <h2 className="text-2xl pt-1">Catering Events &amp; Installments</h2>
        </div>
        <span className="gk-badge-red">{events.length} event(s)</span>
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

      {events.length === 0 ? (
        <div className="gk-surface-card p-6 text-sm">
          No catering events recorded yet.
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => {
            const installments = Array.isArray(event.installments)
              ? event.installments
              : [];

            return (
              <article key={event.id} className="gk-card p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-2xl">{event.title}</h3>
                      <span className="gk-badge-black">
                        {event.status || "Scheduled"}
                      </span>
                    </div>
                    <p className="text-sm">
                      <strong>Customer:</strong> {event.customer_name} &bull;{" "}
                      <strong>Phone:</strong> {event.customer_phone} &bull;{" "}
                      <strong>Date:</strong> {event.event_date}
                    </p>
                    {event.notes && <p className="text-xs">{event.notes}</p>}
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold uppercase block">
                      Total Quote
                    </span>
                    <span
                      className="text-lg font-bold"
                      style={{ color: "var(--gk-red)" }}
                    >
                      {formatKes(event.total_amount)}
                    </span>
                  </div>
                </div>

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
                        <th className="py-2.5 px-3">Installment</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Due Date</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {installments.map((inst) => {
                        const isPaid =
                          String(inst.status || "").toUpperCase() === "PAID";

                        return (
                          <tr
                            key={inst.id}
                            className="border-t"
                            style={{ borderColor: "var(--gk-border)" }}
                          >
                            <td className="py-3 px-3 font-bold">
                              {inst.label || inst.installment_type || `#${inst.id}`}
                            </td>
                            <td className="py-3 px-3 font-bold">
                              {formatKes(inst.amount)}
                            </td>
                            <td className="py-3 px-3">{inst.due_date || "—"}</td>
                            <td className="py-3 px-3">
                              <span
                                className={
                                  isPaid ? "gk-badge-black" : "gk-badge-red"
                                }
                              >
                                {inst.status}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              {isPaid ? (
                                <span className="text-xs font-bold">
                                  {inst.mpesa_receipt_number || "Settled"}
                                </span>
                              ) : (
                                <div className="flex flex-wrap items-center gap-2">
                                  {canManageEvents && (
                                    <>
                                      <input
                                        type="text"
                                        aria-label={`STK Phone for installment ${inst.id}`}
                                        placeholder={event.customer_phone || "2547..."}
                                        value={phoneOverrides[inst.id] || ""}
                                        onChange={(e) =>
                                          setPhoneOverrides((prev) => ({
                                            ...prev,
                                            [inst.id]: e.target.value,
                                          }))
                                        }
                                        className="rounded-lg border px-2.5 py-1 text-xs w-32"
                                        style={{
                                          borderColor: "var(--gk-border)",
                                          backgroundColor: "var(--gk-white)",
                                        }}
                                      />
                                      <button
                                        type="button"
                                        disabled={busyKey === `stk-${inst.id}`}
                                        onClick={() => handleStkPush(inst)}
                                        className="gk-btn gk-btn-red text-xs py-1 px-2.5"
                                      >
                                        {busyKey === `stk-${inst.id}`
                                          ? "Sending..."
                                          : "STK Push"}
                                      </button>
                                    </>
                                  )}

                                  <input
                                    type="text"
                                    aria-label={`Manual receipt for installment ${inst.id}`}
                                    placeholder="Receipt / Ref"
                                    value={receiptInputs[inst.id] || ""}
                                    onChange={(e) =>
                                      setReceiptInputs((prev) => ({
                                        ...prev,
                                        [inst.id]: e.target.value,
                                      }))
                                    }
                                    className="rounded-lg border px-2.5 py-1 text-xs w-28"
                                    style={{
                                      borderColor: "var(--gk-border)",
                                      backgroundColor: "var(--gk-white)",
                                    }}
                                  />
                                  <button
                                    type="button"
                                    disabled={busyKey === `manual-${inst.id}`}
                                    onClick={() => handleManualPayment(inst)}
                                    className="gk-btn gk-btn-black text-xs py-1 px-2.5"
                                  >
                                    {busyKey === `manual-${inst.id}`
                                      ? "Saving..."
                                      : "Record Manual"}
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}