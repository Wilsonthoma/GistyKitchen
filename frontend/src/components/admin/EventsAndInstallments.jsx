import { useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes, formatShortDate } from "../../utils/formatters";

export default function EventsAndInstallments({
  events,
  canManageEvents,
  onActionComplete,
}) {
  const safeEvents = Array.isArray(events) ? events : [];
  const [expandedId, setExpandedId] = useState(null);
  const [busyKey, setBusyKey] = useState("");
  const [manualAmounts, setManualAmounts] = useState({});
  const [manualRefs, setManualRefs] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleStkPush(inst, eventObj) {
    const key = `stk-${inst.id}`;
    setBusyKey(key);
    setMessage("");
    setError("");
    try {
      await cateringApi.requestStkPush(inst.id, eventObj.client_phone);
      setMessage(`STK prompt sent to ${eventObj.client_phone}.`);
      if (onActionComplete) await onActionComplete();
    } catch (err) {
      setError(err?.message || "Failed to send STK push.");
    } finally {
      setBusyKey("");
    }
  }

  async function handleManualRecord(e, inst) {
    e.preventDefault();
    const amount = Number(manualAmounts[inst.id] ?? inst.balance_due ?? inst.amount ?? 0);
    const reference = (manualRefs[inst.id] || "").trim();

    if (amount <= 0) {
      setError("Enter a valid payment amount in KES.");
      return;
    }

    const key = `manual-${inst.id}`;
    setBusyKey(key);
    setMessage("");
    setError("");
    try {
      await cateringApi.recordManualPayment(inst.id, {
        amount,
        reference: reference || `MANUAL-${inst.id}`,
      });
      setMessage(`Recorded ${formatKes(amount)} for installment #${inst.id}.`);
      if (onActionComplete) await onActionComplete();
    } catch (err) {
      setError(err?.message || "Could not record payment.");
    } finally {
      setBusyKey("");
    }
  }

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  return (
    <section className="gk-card p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg sm:text-xl font-extrabold">Events &amp; Installments</h3>
        <span className="text-xs font-bold tabular-nums opacity-70">
          {safeEvents.length} {safeEvents.length === 1 ? "event" : "events"}
        </span>
      </div>

      {message && (
        <div
          className="rounded-lg border px-4 py-2.5 text-xs font-bold"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-black)",
          }}
        >
          {message}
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

      {safeEvents.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-8 text-center text-sm opacity-75"
          style={{ borderColor: "var(--gk-border)" }}
        >
          No events recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {safeEvents.map((ev) => {
            const quoted = Number(ev.total_quote || 0);
            const paid = Number(ev.amount_paid ?? ev.total_paid ?? 0);
            const balance = Math.max(0, Number(ev.balance_due ?? quoted - paid));
            const installments = Array.isArray(ev.installments)
              ? ev.installments
              : [];
            const isOpen = expandedId === ev.id;

            return (
              <div
                key={ev.id}
                className="rounded-xl border p-4 space-y-3"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-white)",
                }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-base truncate">
                        {ev.event_name}
                      </span>
                      <span className="gk-badge-black capitalize">
                        {ev.event_type || "event"}
                      </span>
                    </div>
                    <p className="text-xs opacity-75">
                      {ev.client_name} &bull; {ev.client_phone} &bull;{" "}
                      {formatShortDate(ev.event_date)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                    <div>
                      <span className="opacity-65 block">Quote</span>
                      <strong>{formatKes(quoted)}</strong>
                    </div>
                    <div>
                      <span className="opacity-65 block">Paid</span>
                      <strong>{formatKes(paid)}</strong>
                    </div>
                    <div>
                      <span className="opacity-65 block">Balance</span>
                      <strong style={{ color: balance > 0 ? "var(--gk-red)" : "inherit" }}>
                        {formatKes(balance)}
                      </strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : ev.id)}
                      className="gk-btn gk-btn-black text-xs py-1.5 px-3"
                    >
                      {isOpen
                        ? "Hide Schedule"
                        : `Schedule (${installments.length})`}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div
                    className="pt-3 border-t space-y-2.5"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
                    {installments.length === 0 ? (
                      <p className="text-xs opacity-70">No installments listed.</p>
                    ) : (
                      installments.map((inst, idx) => {
                        const isPaid =
                          inst.status === "paid" ||
                          Number(inst.balance_due ?? inst.amount) <= 0;

                        return (
                          <div
                            key={inst.id || idx}
                            className="rounded-lg border p-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3 text-xs"
                            style={{
                              backgroundColor: "var(--gk-surface)",
                              borderColor: "var(--gk-border)",
                            }}
                          >
                            <div className="space-y-0.5 tabular-nums">
                              <div className="flex items-center gap-2">
                                <strong>#{idx + 1}</strong>
                                <span>Due {formatShortDate(inst.due_date)}</span>
                                <span
                                  className={
                                    isPaid ? "gk-badge-black" : "gk-badge-red"
                                  }
                                >
                                  {inst.status || (isPaid ? "paid" : "pending")}
                                </span>
                              </div>
                              <p className="opacity-80">
                                Amount: <strong>{formatKes(inst.amount)}</strong> &bull;
                                Due Balance:{" "}
                                <strong>
                                  {formatKes(inst.balance_due ?? inst.amount)}
                                </strong>
                              </p>
                            </div>

                            {!isPaid && canManageEvents && (
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busyKey === `stk-${inst.id}`}
                                  onClick={() => handleStkPush(inst, ev)}
                                  className="gk-btn gk-btn-red text-xs py-1.5 px-3"
                                >
                                  {busyKey === `stk-${inst.id}`
                                    ? "Sending..."
                                    : "STK Push"}
                                </button>

                                <form
                                  onSubmit={(e) => handleManualRecord(e, inst)}
                                  className="flex flex-wrap items-center gap-1.5"
                                >
                                  <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    aria-label="Payment amount"
                                    placeholder="Amount"
                                    value={
                                      manualAmounts[inst.id] ??
                                      (inst.balance_due ?? inst.amount ?? "")
                                    }
                                    onChange={(e) =>
                                      setManualAmounts((prev) => ({
                                        ...prev,
                                        [inst.id]: e.target.value,
                                      }))
                                    }
                                    className="w-24 rounded-lg border px-2 py-1 text-xs tabular-nums"
                                    style={inputStyle}
                                  />
                                  <input
                                    type="text"
                                    aria-label="Receipt reference"
                                    placeholder="Ref code"
                                    value={manualRefs[inst.id] || ""}
                                    onChange={(e) =>
                                      setManualRefs((prev) => ({
                                        ...prev,
                                        [inst.id]: e.target.value,
                                      }))
                                    }
                                    className="w-28 rounded-lg border px-2 py-1 text-xs"
                                    style={inputStyle}
                                  />
                                  <button
                                    type="submit"
                                    disabled={busyKey === `manual-${inst.id}`}
                                    className="gk-btn gk-btn-black text-xs py-1.5 px-3"
                                  >
                                    Record
                                  </button>
                                </form>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}