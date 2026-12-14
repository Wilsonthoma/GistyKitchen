import { useEffect, useRef, useState } from "react";
import { cateringApi } from "../../api/client";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { formatKes } from "../../utils/formatters";

const STK_WINDOW_SECONDS = 300; // 5 minutes

const TRANSLATIONS = {
  en: {
    payment: "Payment",
    phone: "Phone",
    amount: "Amount",
    plan: "Plan",
    method: "Method",
    full: "Full",
    installment: "Installment",
    mpesa: "M-Pesa",
    cash: "Cash",
    waiting: "Waiting for M-Pesa confirmation...",
    expired: "Payment window expired",
    paid: "Paid",
    failed: "Payment request failed",
    sending: "Sending...",
    saving: "Saving...",
    done: "Done",
    later: "Later",
  },
  sw: {
    payment: "Malipo",
    phone: "Simu",
    amount: "Kiasi",
    plan: "Mpango",
    method: "Njia",
    full: "Kamili",
    installment: "Awamu",
    mpesa: "M-Pesa",
    cash: "Taslimu",
    waiting: "Inasubiri uthibitisho wa M-Pesa...",
    expired: "Muda wa malipo umeisha",
    paid: "Imelipwa",
    failed: "Ombi la malipo limeshindwa",
    sending: "Inatuma...",
    saving: "Inahifadhi...",
    done: "Imekamilika",
    later: "Baadaye",
  },
};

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
  const { language } = usePublicLanguage();
  const dict = TRANSLATIONS[language === "sw" ? "sw" : "en"];

  function t(key) {
    if (key == null || key === "") return "";
    return dict[key] ?? TRANSLATIONS.en[key] ?? String(key);
  }

  const [phone, setPhone] = useState(payment?.phone || "");
  const [cashAmount, setCashAmount] = useState(
    payment?.amount != null ? String(payment.amount) : ""
  );
  const [modeFilter, setModeFilter] = useState(payment?.mode || "installment");
  const [channelFilter, setChannelFilter] = useState(payment?.method || "stk");
  const [paymentBusy, setPaymentBusy] = useState("");
  const [stkState, setStkState] = useState("idle");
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
    const initialMode = payment?.mode === "full" ? "full" : "installment";
    const initialMethod = payment?.method === "cash" ? "cash" : "stk";
    const resolvedAmount =
      initialMode === "full"
        ? payment?.fullAmount ?? payment?.amount
        : payment?.installmentAmount ?? payment?.amount;

    setPhone(initialPhone);
    setCashAmount(resolvedAmount != null ? String(resolvedAmount) : "");
    setModeFilter(initialMode);
    setChannelFilter(initialMethod);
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

    const expiresAt = Date.now() + STK_WINDOW_SECONDS * 1000;
    setSecondsLeft(STK_WINDOW_SECONDS);

    countdownIntervalRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearStkTimers();
        setStkState("released");
        setStatusMessage(t("expired"));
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
            matched.mpesa_receipt
              ? `${t("paid")} (${matched.mpesa_receipt})`
              : t("paid")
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stkState, payment]);

  if (!payment) return null;

  function applyMode(nextMode) {
    setModeFilter(nextMode);
    const nextAmount =
      nextMode === "full"
        ? payment?.fullAmount ?? payment?.amount
        : payment?.installmentAmount ?? payment?.amount;
    if (nextAmount != null) {
      setCashAmount(String(nextAmount));
    }
  }

  const activeAmount =
    modeFilter === "full"
      ? Number(payment?.fullAmount ?? payment?.amount ?? cashAmount ?? 0)
      : Number(
          payment?.installmentAmount ?? payment?.amount ?? cashAmount ?? 0
        );

  const targetPhone = phone.trim();
  const parsedCashAmount = Number(cashAmount || 0);
  const showStk = channelFilter === "stk";
  const showCash = channelFilter === "cash";

  async function handleSendStk(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (!targetPhone) {
      setErrorMessage(t("phone"));
      return;
    }

    setPaymentBusy("stk");
    try {
      if (payment.installmentId != null) {
        await cateringApi.requestStkPush(
          payment.installmentId,
          targetPhone,
          activeAmount
        );
      }
      setStkState("waiting");
      setSecondsLeft(STK_WINDOW_SECONDS);
      setStatusMessage(t("waiting"));
    } catch (err) {
      setErrorMessage(getErrorMessage(err, t("failed")));
    } finally {
      setPaymentBusy("");
    }
  }

  async function handleRecordCash(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (!Number.isFinite(parsedCashAmount) || parsedCashAmount <= 0) {
      setErrorMessage(t("amount"));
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
      setStatusMessage(t("paid"));
      if (onPaymentConfirmedRef.current) {
        await onPaymentConfirmedRef.current();
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, t("failed")));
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
      aria-label={t("payment")}
      className="gk-card w-full max-w-full min-w-0 p-2.5 sm:p-5 space-y-2.5 sm:space-y-3"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between min-w-0">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-xs sm:text-base font-extrabold break-words leading-tight">
            {payment.eventName}
          </h3>
          <p className="text-[10px] sm:text-xs opacity-75 tabular-nums break-words">
            {payment.clientName} &bull; {formatKes(activeAmount)}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
          {stkState === "waiting" && (
            <span className="gk-badge-red tabular-nums col-span-2 sm:col-span-1 text-center">
              {formatCountdown(secondsLeft)}
            </span>
          )}
          {stkState === "released" && (
            <span className="gk-badge-red col-span-2 sm:col-span-1 text-center">
              {t("expired")}
            </span>
          )}
          {stkState === "paid" && (
            <span className="gk-badge-black col-span-2 sm:col-span-1 text-center">
              {t("paid")}
            </span>
          )}

          {stkState !== "paid" && (
            <>
              <select
                aria-label={t("plan")}
                value={modeFilter}
                onChange={(e) => applyMode(e.target.value)}
                className="rounded-lg border px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold outline-none min-w-0 w-full sm:w-auto"
                style={inputStyle}
              >
                <option value="full">{t("full")}</option>
                <option value="installment">{t("installment")}</option>
              </select>

              <select
                aria-label={t("method")}
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="rounded-lg border px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold outline-none min-w-0 w-full sm:w-auto"
                style={inputStyle}
              >
                <option value="stk">{t("mpesa")}</option>
                <option value="cash">{t("cash")}</option>
              </select>
            </>
          )}
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold break-words"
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
          className="rounded-lg border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold break-words"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          {errorMessage}
        </div>
      )}

      {stkState !== "paid" && (
        <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
          {showStk && (
            <form
              onSubmit={handleSendStk}
              className="rounded-xl border p-2.5 sm:p-3 space-y-2 sm:space-y-2.5 min-w-0"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border)",
              }}
            >
              <label className="block space-y-1 min-w-0">
                <span className="block text-[10px] sm:text-xs font-bold">
                  {t("phone")}
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={stkState === "waiting" || paymentBusy === "stk"}
                  className="w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-sm font-medium tabular-nums outline-none"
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
                className="gk-btn gk-btn-red w-full text-[11px] sm:text-xs py-1.5 sm:py-2 px-2.5 sm:px-3"
              >
                {paymentBusy === "stk"
                  ? t("sending")
                  : stkState === "waiting"
                  ? formatCountdown(secondsLeft)
                  : t("mpesa")}
              </button>
            </form>
          )}

          {showCash && (
            <form
              onSubmit={handleRecordCash}
              className="rounded-xl border p-2.5 sm:p-3 space-y-2 sm:space-y-2.5 min-w-0"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border)",
              }}
            >
              <label className="block space-y-1 min-w-0">
                <span className="block text-[10px] sm:text-xs font-bold">
                  {t("amount")}
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  disabled={paymentBusy === "cash" || paymentBusy === "stk"}
                  className="w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-sm font-medium tabular-nums outline-none"
                  style={inputStyle}
                />
              </label>
              <button
                type="submit"
                disabled={paymentBusy === "cash" || paymentBusy === "stk"}
                className="gk-btn gk-btn-black w-full text-[11px] sm:text-xs py-1.5 sm:py-2 px-2.5 sm:px-3"
              >
                {paymentBusy === "cash" ? t("saving") : t("cash")}
              </button>
            </form>
          )}
        </div>
      )}

      <div className="flex justify-end pt-0.5">
        <button
          type="button"
          onClick={handleClose}
          className="gk-btn gk-btn-white text-[11px] sm:text-xs py-1.5 px-2.5 sm:px-3"
        >
          {stkState === "paid" ? t("done") : t("later")}
        </button>
      </div>
    </section>
  );
}