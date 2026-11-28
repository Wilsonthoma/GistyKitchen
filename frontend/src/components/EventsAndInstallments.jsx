import { useState } from "react";
import { cateringApi } from "../api/client";

const STATUS_STYLES = {
  paid: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  overdue: "bg-red-100 text-red-800",
  failed: "bg-red-100 text-red-800",
};

export default function EventsAndInstallments({ events, canManageEvents, onActionComplete }) {
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function handleStkPush(installment) {
    setBusyId(`stk-${installment.id}`);
    setFeedback("");
    setError("");
    try {
      const res = await cateringApi.requestStkPush(installment.id, installment.customer_phone);
      setFeedback(`${res.message} CheckoutRequestID: ${res.checkout_request_id}`);
      await onActionComplete();
    } catch (err) {
      setError(err.message || "STK Push failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleManualPayment(installment, method) {
    const receipt = window.prompt(
      `Enter M-Pesa code or reference for ${installment.label} (KES ${installment.amount}) — or leave blank for auto reference:`,
      ""
    );
    if (receipt === null) return;

    setBusyId(`man-${installment.id}`);
    setFeedback("");
    setError("");
    try {
      const res = await cateringApi.recordManualPayment(installment.id, {
        method,
        amount: installment.amount,
        mpesa_receipt_number: receipt.trim() || undefined,
      });
      setFeedback(`${res.message} Receipt: ${res.receipt}`);
      await onActionComplete();
    } catch (err) {
      setError(err.message || "Could not record manual payment.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
      <h2 className="text-lg font-semibold text-stone-900">
        Events &amp; Installment Schedule
      </h2>

      {feedback && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-800">
          {error}
        </div>
      )}

      {events.length === 0 ? (
        <p className="text-sm text-stone-500">No catering events created yet.</p>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => (
            <article
              key={ev.id}
              className="border border-stone-200 rounded-xl p-4 space-y-3 bg-stone-50/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-stone-900">
                    {ev.event_name}
                  </h3>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {ev.customer?.name} ({ev.customer?.phone}) &bull; Date: {ev.event_date} &bull; Type:{" "}
                    <span className="capitalize">{ev.event_type}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-stone-700">
                  <span>
                    Quote: <strong className="text-stone-900">KES {ev.total_quote}</strong>
                  </span>
                  <span>
                    Paid: <strong className="text-emerald-800">KES {ev.paid_total}</strong>
                  </span>
                  <span>
                    Due: <strong className="text-stone-900">KES {ev.balance_due}</strong>
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto bg-white border border-stone-200 rounded-lg">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-100 text-stone-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Installment</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Due Date</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Receipt / Ref</th>
                      <th className="py-2.5 px-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {(ev.installments || []).map((inst) => {
                      const instWithMeta = {
                        ...inst,
                        customer_phone: ev.customer?.phone,
                      };
                      const isPaid = inst.status === "paid";

                      return (
                        <tr key={inst.id} className="hover:bg-stone-50/70">
                          <td className="py-2.5 px-3 font-medium text-stone-900">
                            {inst.label}
                          </td>
                          <td className="py-2.5 px-3">KES {inst.amount}</td>
                          <td className="py-2.5 px-3">{inst.due_date}</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                                STATUS_STYLES[inst.status] || "bg-stone-100 text-stone-700"
                              }`}
                            >
                              {inst.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-xs text-stone-600">
                            {inst.mpesa_receipt || inst.checkout_request_id || "—"}
                          </td>
                          <td className="py-2.5 px-3">
                            {!isPaid ? (
                              <div className="flex flex-wrap gap-1.5">
                                {canManageEvents && (
                                  <button
                                    type="button"
                                    disabled={busyId === `stk-${inst.id}`}
                                    onClick={() => handleStkPush(instWithMeta)}
                                    className="rounded-md bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs font-medium px-2.5 py-1.5 transition cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    {busyId === `stk-${inst.id}` ? "Sending..." : "STK Push"}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={busyId === `man-${inst.id}`}
                                  onClick={() => handleManualPayment(instWithMeta, "manual_cash")}
                                  className="rounded-md bg-stone-200 hover:bg-stone-300 disabled:opacity-60 text-stone-800 text-xs font-medium px-2.5 py-1.5 transition cursor-pointer disabled:cursor-not-allowed"
                                >
                                  Cash Paid
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === `man-${inst.id}`}
                                  onClick={() => handleManualPayment(instWithMeta, "manual_mpesa")}
                                  className="rounded-md bg-stone-200 hover:bg-stone-300 disabled:opacity-60 text-stone-800 text-xs font-medium px-2.5 py-1.5 transition cursor-pointer disabled:cursor-not-allowed"
                                >
                                  Manual M-Pesa
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-stone-400">Settled</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}