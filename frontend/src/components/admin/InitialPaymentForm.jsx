import { useEffect, useRef, useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes } from "../../utils/formatters";

const STK_WINDOW_SECONDS = 300; // 5 minutes

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getErrorMessage(err, fallback) {
  return (
    err?.data?.errorMessage ||
    err?.response?.data?.errorMessage ||
    err?.data?.detail ||
    err?.response?.data?.detail ||
    err?.message ||
    fallback
  );
}

export default function InitialPaymentForm({
  payment,
  onDismiss,
  onPaymentConfirmed,
}) {
  const [phone, setPhone] = useState(payment?.phone || "");
  const [stkTargetPhone, setStkTargetPhone] = useState(payment?.phone || "");
  const [cashAmount, setCashAmount] = useState(
    payment?.amount != null ? String(payment.amount) : ""
  );
  const [paymentBusy, setPaymentBusy] = useState("");
  const [stkState, setStkState] = useState("idle"); // "idle" | "waiting" | "paid" | "released"
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const pollIntervalRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const onPaymentConfirmedRef = useRef(onPaymentConfirmed);

  useEffect(() => {
    onPaymentConfirmedRef.current = onPaymentConfirmed;
  }, [onPaymentConfirmed]);

  function clearStkTimers() {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }

  useEffect(() => {
    clearStkTimers();
    const initialPhone = payment?.phone || "";
    setPhone(initialPhone);
    setStkTargetPhone(initialPhone);
    setCashAmount(payment?.amount != null ? String(payment.amount) : "");
    setPaymentBusy("");
    setStkState("idle");
    setSecondsLeft(0);
    setStatusMessage("");
    setErrorMessage("");
  }, [payment]);

  useEffect(() => {
    return () => clearStkTimers();
  }, []);

  useEffect(() => {
    if (stkState !== "waiting" || !payment) {
      return undefined;
    }

    const activePhone = stkTargetPhone || payment.phone || "";
    const expiresAt = Date.now() + STK_WINDOW_SECONDS * 1000;
    setSecondsLeft(STK_WINDOW_SECONDS);

    countdownIntervalRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearStkTimers();
        setStkState("released");
        setStatusMessage(
          `5-minute STK window expired for ${activePhone}. Prompt released—resend STK Push or record Instalment Paid on Cash.`
        );
      }
    }, 1000);

    async function checkPaymentStatus() {
      try {
        const list = await cateringApi.listInstallments();
        const rows = Array.isArray(list) ? list : list?.results || [];
        const matched =
          payment.installmentId != null
            ? rows.find(
                (item) => String(item.id) === String(payment.installmentId)
              )
            : null;

        const isPaid =
          matched &&
          (matched.status === "paid" || Number(matched.balance_due ?? 1) <= 0);

        if (isPaid) {
          clearStkTimers();
          setSecondsLeft(0);
          setStkState("paid");
          setStatusMessage(
            `M-Pesa payment confirmed for "${payment.eventName}"${
              matched.mpesa_receipt ? ` (${matched.mpesa_receipt})` : ""
            }. Remaining installments await their scheduled due dates.`
          );
          if (onPaymentConfirmedRef.current) {
            await onPaymentConfirmedRef.current();
          }
        }
      } catch {
        // Keep polling until timer expires or payment confirms
      }
    }

    pollIntervalRef.current = setInterval(checkPaymentStatus, 4000);

    return () => clearStkTimers();
  }, [stkState, payment, stkTargetPhone]);

  if (!payment) return null;

  const targetPhone = phone.trim();
  const parsedCashAmount = Number(cashAmount || 0);

  async function handleSendStk(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (!targetPhone) {
      setErrorMessage("Enter a customer phone number before sending STK Push.");
      return;
    }

    setPaymentBusy("stk");
    try {
      if (payment.installmentId != null) {
        await cateringApi.requestStkPush(payment.installmentId, targetPhone);
      }
      setStkTargetPhone(targetPhone);
      setStkState("waiting");
      setSecondsLeft(STK_WINDOW_SECONDS);
      setStatusMessage(
        `STK prompt sent to ${targetPhone} for ${formatKes(
          payment.amount
        )}. Active for 5 minutes—waiting for customer payment...`
      );
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Failed to send M-Pesa STK push."));
    } finally {
      setPaymentBusy("");
    }
  }

  async function handleRecordCash(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (!Number.isFinite(parsedCashAmount) || parsedCashAmount <= 0) {
      setErrorMessage("Enter a valid cash amount greater than KES 0.");
      return;
    }

    clearStkTimers();
    setPaymentBusy("cash");
    try {
      if (payment.installmentId != null) {
        await cateringApi.recordManualPayment(payment.installmentId, {
          amount: parsedCashAmount,
          method: "manual_cash",
        });
      }
      setStkState("paid");
      setSecondsLeft(0);
      setStatusMessage(
        `Instalment paid on cash (${formatKes(
          parsedCashAmount
        )}) recorded for "${
          payment.eventName
        }". Remaining installments stay scheduled per agreement.`
      );
      if (onPaymentConfirmedRef.current) {
        await onPaymentConfirmedRef.current();
      }
    } catch (err) {
      setErrorMessage(
        getErrorMessage(err, "Could not record cash installment.")
      );
    } finally {
      setPaymentBusy("");
    }
  }

  function handleClose() {
    clearStkTimers();
    if (onDismiss) onDismiss();
  }

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  return (
    <section
      aria-label="Initial Payment Form"
      className="gk-card w-full max-w-full min-w-0 p-3.5 sm:p-6 space-y-3.5 sm:space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-sm sm:text-lg font-extrabold break-words">
            Initial Payment &bull; {payment.eventName}
          </h3>
          <p className="text-xs opacity-75 tabular-nums break-words">
            Client: <strong>{payment.clientName}</strong> &bull; Initial
            Installment Due: <strong>{formatKes(payment.amount)}</strong>
          </p>
        </div>

        {stkState === "waiting" && (
          <span className="gk-badge-red tabular-nums shrink-0">
            STK Active: {formatCountdown(secondsLeft)}
          </span>
        )}
        {stkState === "released" && (
          <span className="gk-badge-red shrink-0">STK Released</span>
        )}
        {stkState === "paid" && (
          <span className="gk-badge-black shrink-0">Initial Instalment Paid</span>
        )}
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border px-3 py-2 text-xs font-semibold break-words"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-black)",
          }}
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border px-3 py-2 text-xs font-semibold break-words"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          {errorMessage}
        </div>
      )}

      {stkState !== "paid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <form
            onSubmit={handleSendStk}
            className="rounded-xl border p-3 sm:p-4 space-y-2.5 sm:space-y-3 min-w-0"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border)",
            }}
          >
            <p className="text-xs font-extrabold uppercase tracking-wider">
              M-Pesa STK Push (5-Min Window)
            </p>
            <label className="block space-y-1.5 min-w-0">
              <span className="block text-[11px] font-semibold tracking-wide opacity-65">
                M-Pesa Phone
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={stkState === "waiting" || paymentBusy === "stk"}
                className="w-full min-w-0 rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium tabular-nums outline-none"
                style={inputStyle}
              />
            </label>
            <button
              type="submit"
              disabled={
                paymentBusy === "stk" ||
                paymentBusy === "cash" ||
                stkState === "waiting" ||
                !targetPhone
              }
              className="gk-btn gk-btn-red w-full text-xs py-2 px-3.5"
            >
              {paymentBusy === "stk"
                ? "Sending STK..."
                : stkState === "waiting"
                ? `STK Sent (${formatCountdown(secondsLeft)})`
                : stkState === "released"
                ? "Resend M-Pesa STK Push"
                : "Send M-Pesa STK Push"}
            </button>
          </form>

          <form
            onSubmit={handleRecordCash}
            className="rounded-xl border p-3 sm:p-4 space-y-2.5 sm:space-y-3 min-w-0"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border)",
            }}
          >
            <p className="text-xs font-extrabold uppercase tracking-wider">
              Instalment Paid on Cash
            </p>
            <label className="block space-y-1.5 min-w-0">
              <span className="block text-[11px] font-semibold tracking-wide opacity-65">
                Cash Received (KES)
              </span>
              <input
                type="number"
                min="1"
                step="1"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
                disabled={paymentBusy === "cash" || paymentBusy === "stk"}
                className="w-full min-w-0 rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium tabular-nums outline-none"
                style={inputStyle}
              />
            </label>
            <button
              type="submit"
              disabled={paymentBusy === "cash" || paymentBusy === "stk"}
              className="gk-btn gk-btn-black w-full text-xs py-2 px-3.5"
            >
              {paymentBusy === "cash"
                ? "Recording Cash..."
                : "Instalment Paid on Cash"}
            </button>
          </form>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs opacity-75 break-words">
          Remaining installments stay scheduled per agreement.
        </span>
        <button
          type="button"
          onClick={handleClose}
          className="gk-btn gk-btn-white text-xs py-1.5 px-3 shrink-0"
        >
          {stkState === "paid" ? "Done" : "Pay Later"}
        </button>
      </div>
    </section>
  );
}