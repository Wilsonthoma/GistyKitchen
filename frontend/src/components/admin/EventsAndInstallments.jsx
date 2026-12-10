import { useEffect, useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes, formatShortDate } from "../../utils/formatters";

const SERVICE_EVENT_OPTIONS = [
  { value: "weddings-receptions", label: "Weddings & Receptions" },
  { value: "corporate-conferences", label: "Corporate & Conferences" },
  {
    value: "graduations-family-gatherings",
    label: "Graduations & Family Gatherings",
  },
  {
    value: "private-parties-milestones",
    label: "Private Parties & Milestones",
  },
  { value: "tea-breaks-refreshments", label: "Tea Breaks & Refreshments" },
  { value: "buffet-live-stations", label: "Buffet & Live Stations" },
  { value: "custom-dietary-menus", label: "Custom Dietary Menus" },
  { value: "onsite-crew-cleanup", label: "Onsite Crew & Cleanup" },
];

const SERVICE_EVENT_LABELS = new Map(
  SERVICE_EVENT_OPTIONS.map((option) => [option.value, option.label])
);

const MENU_CATEGORY_LABELS = {
  main: "Main Dish",
  side: "Side & Accompaniment",
  drink: "Drink & Beverage",
  dessert: "Dessert",
};

function formatUnknownLabel(value) {
  return String(value || "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const ASSET_PRESETS = [
  "Standard Buffet Set (Chafing Dishes, Serving Spoons & Trays)",
  "Full Event Setup (Chafing Dishes, Tents, Tables & Utensils)",
  "Compact Drop-Off & Serving Trays",
];

const STAFF_COUNT_OPTIONS = ["2", "4", "6", "8", "10", "12", "16"];
const BUDGET_SHARE_OPTIONS = ["45", "50", "55", "60", "65", "70"];

const allocLabelClass = "block space-y-1.5 min-w-0";
const allocLabelTextClass = "block text-[11px] font-semibold opacity-65";
const allocFieldClass =
  "w-full min-w-0 rounded-lg border px-2.5 py-2 text-xs font-medium outline-none";

function hasConfirmedAgreement(ev) {
  return Boolean(
    ev?.agreement_confirmed ??
      ev?.has_agreement ??
      ev?.agreement_signed ??
      ev?.contract_confirmed
  );
}

function hasInitialPayment(ev, paidAmount, installments) {
  if (paidAmount > 0) return true;
  if (
    ev?.initial_payment_received ||
    ev?.has_initial_payment ||
    ev?.deposit_paid
  ) {
    return true;
  }
  return Array.isArray(installments)
    ? installments.some(
        (inst) =>
          inst?.status === "paid" ||
          Number(inst?.amount_paid ?? 0) > 0 ||
          (inst?.balance_due != null &&
            Number(inst.amount ?? 0) > 0 &&
            Number(inst.balance_due) < Number(inst.amount))
      )
    : false;
}

export default function EventsAndInstallments({
  events,
  canManageEvents,
  onActionComplete,
}) {
  const safeEvents = Array.isArray(events) ? events : [];
  const [expandedId, setExpandedId] = useState(null);
  const [busyKey, setBusyKey] = useState("");
  const [stkPhones, setStkPhones] = useState({});
  const [watchingStkId, setWatchingStkId] = useState(null);
  const [manualAmounts, setManualAmounts] = useState({});
  const [manualMethods, setManualMethods] = useState({});
  const [manualRefs, setManualRefs] = useState({});
  const [allocations, setAllocations] = useState({});
  const [catalogMenus, setCatalogMenus] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await cateringApi.listMenuItems();
        if (!active) return;
        const rows = Array.isArray(res) ? res : res?.results || [];
        setCatalogMenus(rows);
      } catch {
        if (active) setCatalogMenus([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!watchingStkId) return undefined;

    let attempts = 0;
    const maxAttempts = 75; // 5 minutes at 4-second intervals

    const timer = setInterval(async () => {
      attempts += 1;
      try {
        const list = await cateringApi.listInstallments();
        const rows = Array.isArray(list) ? list : list?.results || [];
        const matched = rows.find((item) => item.id === watchingStkId);

        if (
          matched &&
          (matched.status === "paid" || Number(matched.balance_due ?? 1) <= 0)
        ) {
          setWatchingStkId(null);
          setMessage(
            `M-Pesa payment confirmed for installment #${watchingStkId}${
              matched.mpesa_receipt ? ` (${matched.mpesa_receipt})` : ""
            }.`
          );
          if (onActionComplete) await onActionComplete();
          clearInterval(timer);
          return;
        }
      } catch {
        // Ignore transient polling errors
      }

      if (attempts >= maxAttempts) {
        setWatchingStkId(null);
        clearInterval(timer);
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [watchingStkId, onActionComplete]);

  const menuChoices = catalogMenus.map((item) => {
    const categoryKey = item.service_slug || item.category || "";
    const categoryLabel =
      SERVICE_EVENT_LABELS.get(categoryKey) ||
      MENU_CATEGORY_LABELS[categoryKey] ||
      formatUnknownLabel(categoryKey);
    return categoryLabel ? `${item.name} (${categoryLabel})` : item.name;
  });

  function getAllocationDraft(ev) {
    const existing = allocations[ev.id] || {};
    const quoted = Number(ev.total_quote || 0);
    const defaultShare = Number(ev.internal_budget_share || 60);
    const computedBudget =
      ev.internal_budget != null
        ? Number(ev.internal_budget)
        : Math.round((quoted * defaultShare) / 100);

    return {
      foodMenu: existing.foodMenu ?? ev.food_menu ?? menuChoices[0] ?? "",
      assetKit: existing.assetKit ?? ev.asset_kit ?? ASSET_PRESETS[0],
      staffCount:
        existing.staffCount ??
        String(ev.staff_count || STAFF_COUNT_OPTIONS[1]),
      budgetShare: existing.budgetShare ?? String(defaultShare),
      budgetAmount:
        existing.budgetAmount ??
        (computedBudget > 0 ? String(computedBudget) : ""),
    };
  }

  function updateAllocationField(eventId, field, value, quoted = 0) {
    setAllocations((prev) => {
      const current = prev[eventId] || {};
      const next = { ...current, [field]: value };
      if (field === "budgetShare" && quoted > 0) {
        next.budgetAmount = String(
          Math.round((quoted * Number(value || 0)) / 100)
        );
      }
      return { ...prev, [eventId]: next };
    });
  }

  async function handleStkPush(inst, eventObj) {
    const defaultPhone =
      eventObj.client_phone || eventObj.customer?.phone || "";
    const phone = (stkPhones[inst.id] ?? defaultPhone).trim();

    if (!phone) {
      setError("Enter a Safaricom phone number before sending STK push.");
      return;
    }

    const key = `stk-${inst.id}`;
    setBusyKey(key);
    setMessage("");
    setError("");
    try {
      await cateringApi.requestStkPush(inst.id, phone);
      setWatchingStkId(inst.id);
      setMessage(
        `STK prompt sent to ${phone}. Awaiting customer PIN confirmation...`
      );
      if (onActionComplete) await onActionComplete();
    } catch (err) {
      setError(err?.message || "Failed to send STK push.");
    } finally {
      setBusyKey("");
    }
  }

  async function handleManualRecord(e, inst) {
    e.preventDefault();
    const amount = Number(
      manualAmounts[inst.id] ?? inst.balance_due ?? inst.amount ?? 0
    );
    const method = manualMethods[inst.id] || "manual_mpesa";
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
        method,
        ...(reference ? { mpesa_receipt_number: reference } : {}),
      });
      setManualRefs((prev) => ({ ...prev, [inst.id]: "" }));
      setMessage(`Recorded ${formatKes(amount)} for installment #${inst.id}.`);
      if (onActionComplete) await onActionComplete();
    } catch (err) {
      setError(err?.message || "Could not record payment.");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSaveAllocation(e, ev, unlocked) {
    e.preventDefault();
    if (!unlocked) {
      setError(
        "Confirm client agreement and record an initial payment before allocating resources."
      );
      return;
    }

    const draft = getAllocationDraft(ev);
    const staffCount = Number(draft.staffCount || 0);
    const budgetAmount = Number(draft.budgetAmount || 0);

    if (!draft.foodMenu.trim()) {
      setError("Select or enter a published menu/package for this event.");
      return;
    }
    if (staffCount <= 0 || budgetAmount <= 0) {
      setError("Select staff count and a valid internal budget amount in KES.");
      return;
    }

    const key = `alloc-${ev.id}`;
    setBusyKey(key);
    setMessage("");
    setError("");

    try {
      const payload = {
        food_menu: draft.foodMenu.trim(),
        asset_kit: draft.assetKit,
        staff_count: staffCount,
        internal_budget: budgetAmount,
      };
      if (typeof cateringApi.updateEventAllocation === "function") {
        await cateringApi.updateEventAllocation(ev.id, payload);
      } else if (typeof cateringApi.updateEvent === "function") {
        await cateringApi.updateEvent(ev.id, payload);
      }
      setMessage(`Saved fulfillment allocation for "${ev.event_name}".`);
      if (onActionComplete) await onActionComplete();
    } catch (err) {
      setError(err?.message || "Could not save fulfillment allocation.");
    } finally {
      setBusyKey("");
    }
  }

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  return (
    <section className="gk-card w-full max-w-full min-w-0 p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base sm:text-xl font-extrabold min-w-0">
          Events &amp; Installments
        </h3>
        <span className="text-xs font-medium tabular-nums opacity-65 shrink-0">
          {safeEvents.length} {safeEvents.length === 1 ? "event" : "events"}
        </span>
      </div>

      {message && (
        <div
          className="rounded-lg border px-3.5 py-2.5 text-xs font-semibold break-words"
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
          className="rounded-lg border px-3.5 py-2.5 text-xs font-semibold break-words"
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
          className="rounded-xl border border-dashed p-6 sm:p-8 text-center text-sm opacity-70"
          style={{ borderColor: "var(--gk-border)" }}
        >
          No events recorded yet.
        </div>
      ) : (
        <div className="space-y-3 min-w-0">
          {safeEvents.map((ev) => {
            const quoted = Number(ev.total_quote || 0);
            const paid = Number(
              ev.amount_paid ?? ev.paid_total ?? ev.total_paid ?? 0
            );
            const balance = Math.max(
              0,
              Number(ev.balance_due ?? quoted - paid)
            );
            const installments = Array.isArray(ev.installments)
              ? ev.installments
              : [];
            const isOpen = expandedId === ev.id;

            const clientName = ev.client_name || ev.customer?.name || "";
            const clientPhone = ev.client_phone || ev.customer?.phone || "";
            const rawServiceKey = ev.service_slug || ev.event_type || "";
            const serviceLabel =
              SERVICE_EVENT_OPTIONS.find((opt) => opt.value === rawServiceKey)
                ?.label ||
              formatUnknownLabel(rawServiceKey) ||
              "event";
            const agreementReady = hasConfirmedAgreement(ev);
            const initialPaymentReady = hasInitialPayment(
              ev,
              paid,
              installments
            );
            const fulfillmentUnlocked = agreementReady && initialPaymentReady;
            const draft = getAllocationDraft(ev);

            return (
              <div
                key={ev.id}
                className="w-full max-w-full min-w-0 rounded-xl border p-3.5 sm:p-4 space-y-3"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-white)",
                }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 min-w-0">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                      <span className="font-extrabold text-sm sm:text-base break-words">
                        {ev.event_name}
                      </span>
                      <span className="gk-badge-black max-w-full truncate">
                        {serviceLabel}
                      </span>
                      <span
                        className={
                          agreementReady ? "gk-badge-black" : "gk-badge-red"
                        }
                      >
                        {agreementReady
                          ? "Agreement Confirmed"
                          : "Agreement Pending"}
                      </span>
                      <span
                        className={
                          initialPaymentReady
                            ? "gk-badge-black"
                            : "gk-badge-red"
                        }
                      >
                        {initialPaymentReady
                          ? "Initial Payment Received"
                          : "Awaiting Initial Payment"}
                      </span>
                    </div>
                    <p className="text-xs opacity-70 break-words">
                      {clientName} &bull; {clientPhone} &bull;{" "}
                      {formatShortDate(ev.event_date)}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-4 text-xs tabular-nums pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-100">
                    <div className="min-w-0">
                      <span className="opacity-60 block text-[11px]">Quote</span>
                      <strong className="break-words">{formatKes(quoted)}</strong>
                    </div>
                    <div className="min-w-0">
                      <span className="opacity-60 block text-[11px]">Paid</span>
                      <strong className="break-words">{formatKes(paid)}</strong>
                    </div>
                    <div className="min-w-0">
                      <span className="opacity-60 block text-[11px]">Balance</span>
                      <strong
                        className="break-words"
                        style={{
                          color: balance > 0 ? "var(--gk-red)" : "inherit",
                        }}
                      >
                        {formatKes(balance)}
                      </strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : ev.id)}
                      className="gk-btn gk-btn-black col-span-3 sm:col-span-1 w-full sm:w-auto text-xs py-2 sm:py-1.5 px-3"
                    >
                      {isOpen
                        ? "Hide Schedule"
                        : `Schedule (${installments.length})`}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="pt-2 space-y-3 sm:space-y-4 min-w-0">
                    <div className="space-y-2.5 min-w-0">
                      {installments.length === 0 ? (
                        <p className="text-xs opacity-65">
                          No installments listed.
                        </p>
                      ) : (
                        installments.map((inst, idx) => {
                          const isPaid =
                            inst.status === "paid" ||
                            Number(inst.balance_due ?? inst.amount) <= 0;
                          const isWatching = watchingStkId === inst.id;

                          return (
                            <div
                              key={inst.id || idx}
                              className="w-full max-w-full min-w-0 rounded-lg border p-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3 text-xs"
                              style={{
                                backgroundColor: "var(--gk-surface)",
                                borderColor: "var(--gk-border)",
                              }}
                            >
                              <div className="space-y-1 tabular-nums min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <strong>#{idx + 1}</strong>
                                  <span className="opacity-75">
                                    Due {formatShortDate(inst.due_date)}
                                  </span>
                                  <span
                                    className={
                                      isPaid ? "gk-badge-black" : "gk-badge-red"
                                    }
                                  >
                                    {inst.status ||
                                      (isPaid ? "paid" : "pending")}
                                  </span>
                                  {isWatching && (
                                    <span className="font-semibold opacity-70">
                                      Waiting for callback...
                                    </span>
                                  )}
                                </div>
                                <p className="opacity-75 break-words">
                                  Amount:{" "}
                                  <strong>{formatKes(inst.amount)}</strong>{" "}
                                  &bull; Due Balance:{" "}
                                  <strong>
                                    {formatKes(inst.balance_due ?? inst.amount)}
                                  </strong>
                                </p>
                              </div>

                              {!isPaid && canManageEvents && (
                                <div className="flex flex-col gap-2 min-w-0 w-full xl:w-auto">
                                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 min-w-0">
                                    <input
                                      type="tel"
                                      aria-label="M-Pesa phone number"
                                      value={stkPhones[inst.id] ?? clientPhone}
                                      onChange={(e) =>
                                        setStkPhones((prev) => ({
                                          ...prev,
                                          [inst.id]: e.target.value,
                                        }))
                                      }
                                      className="w-full sm:w-36 min-w-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium tabular-nums"
                                      style={inputStyle}
                                    />
                                    <button
                                      type="button"
                                      disabled={busyKey === `stk-${inst.id}`}
                                      onClick={() => handleStkPush(inst, ev)}
                                      className="gk-btn gk-btn-red w-full sm:w-auto shrink-0 text-xs py-1.5 px-3"
                                    >
                                      {busyKey === `stk-${inst.id}`
                                        ? "Sending..."
                                        : "STK Push"}
                                    </button>
                                  </div>

                                  <form
                                    onSubmit={(e) => handleManualRecord(e, inst)}
                                    className="grid grid-cols-1 sm:grid-cols-[auto_1fr_1fr_auto] items-stretch sm:items-center gap-1.5 min-w-0"
                                  >
                                    <select
                                      aria-label="Payment method"
                                      value={
                                        manualMethods[inst.id] || "manual_mpesa"
                                      }
                                      onChange={(e) =>
                                        setManualMethods((prev) => ({
                                          ...prev,
                                          [inst.id]: e.target.value,
                                        }))
                                      }
                                      className="w-full sm:w-auto min-w-0 rounded-lg border px-2 py-1.5 text-xs font-medium"
                                      style={inputStyle}
                                    >
                                      <option value="manual_mpesa">
                                        Manual M-Pesa
                                      </option>
                                      <option value="manual_cash">
                                        Manual Cash
                                      </option>
                                      <option value="bank_transfer">
                                        Bank Transfer
                                      </option>
                                    </select>
                                    <input
                                      type="number"
                                      min="1"
                                      step="0.01"
                                      aria-label="Payment amount"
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
                                      className="w-full min-w-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium tabular-nums"
                                      style={inputStyle}
                                    />
                                    <input
                                      type="text"
                                      aria-label="Receipt reference"
                                      value={manualRefs[inst.id] || ""}
                                      onChange={(e) =>
                                        setManualRefs((prev) => ({
                                          ...prev,
                                          [inst.id]: e.target.value,
                                        }))
                                      }
                                      className="w-full min-w-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                                      style={inputStyle}
                                    />
                                    <button
                                      type="submit"
                                      disabled={busyKey === `manual-${inst.id}`}
                                      className="gk-btn gk-btn-black w-full sm:w-auto shrink-0 text-xs py-1.5 px-3"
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

                    <form
                      onSubmit={(e) =>
                        handleSaveAllocation(e, ev, fulfillmentUnlocked)
                      }
                      className="w-full max-w-full min-w-0 rounded-xl border p-3 sm:p-4 space-y-3"
                      style={{
                        backgroundColor: "var(--gk-surface)",
                        borderColor: "var(--gk-border)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider opacity-75 break-words">
                          Fulfillment Allocation (Menu, Assets, Staff &amp;
                          Budget)
                        </span>
                        {!fulfillmentUnlocked && (
                          <span className="gk-badge-red">
                            Locked Until Agreement &amp; Initial Payment
                          </span>
                        )}
                      </div>

                      {!fulfillmentUnlocked ? (
                        <p className="text-xs opacity-70 break-words">
                          Requires{" "}
                          <strong>
                            {!agreementReady && !initialPaymentReady
                              ? "client agreement confirmation and initial payment"
                              : !agreementReady
                              ? "client agreement confirmation"
                              : "initial payment recording"}
                          </strong>{" "}
                          before assigning published menu items, equipment
                          assets, staff count, or internal budget.
                        </p>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs min-w-0">
                            <label className={`${allocLabelClass} lg:col-span-2`}>
                              <span className={allocLabelTextClass}>
                                Published Menu / Package
                              </span>
                              {menuChoices.length > 0 ? (
                                <select
                                  value={draft.foodMenu}
                                  disabled={!canManageEvents}
                                  onChange={(e) =>
                                    updateAllocationField(
                                      ev.id,
                                      "foodMenu",
                                      e.target.value,
                                      quoted
                                    )
                                  }
                                  className={allocFieldClass}
                                  style={inputStyle}
                                >
                                  {draft.foodMenu &&
                                    !menuChoices.includes(draft.foodMenu) && (
                                      <option value={draft.foodMenu}>
                                        {draft.foodMenu}
                                      </option>
                                    )}
                                  {menuChoices.map((menu) => (
                                    <option key={menu} value={menu}>
                                      {menu}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  disabled={!canManageEvents}
                                  value={draft.foodMenu}
                                  onChange={(e) =>
                                    updateAllocationField(
                                      ev.id,
                                      "foodMenu",
                                      e.target.value,
                                      quoted
                                    )
                                  }
                                  className={allocFieldClass}
                                  style={inputStyle}
                                />
                              )}
                            </label>

                            <label className={`${allocLabelClass} lg:col-span-2`}>
                              <span className={allocLabelTextClass}>
                                Equipment &amp; Assets
                              </span>
                              <select
                                value={draft.assetKit}
                                disabled={!canManageEvents}
                                onChange={(e) =>
                                  updateAllocationField(
                                    ev.id,
                                    "assetKit",
                                    e.target.value,
                                    quoted
                                  )
                                }
                                className={allocFieldClass}
                                style={inputStyle}
                              >
                                {ASSET_PRESETS.map((kit) => (
                                  <option key={kit} value={kit}>
                                    {kit}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label
                              className={`${allocLabelClass} sm:col-span-2 lg:col-span-1`}
                            >
                              <span className={allocLabelTextClass}>
                                Staff Count
                              </span>
                              <select
                                value={draft.staffCount}
                                disabled={!canManageEvents}
                                onChange={(e) =>
                                  updateAllocationField(
                                    ev.id,
                                    "staffCount",
                                    e.target.value,
                                    quoted
                                  )
                                }
                                className={`${allocFieldClass} tabular-nums`}
                                style={inputStyle}
                              >
                                {STAFF_COUNT_OPTIONS.map((count) => (
                                  <option key={count} value={count}>
                                    {count} staff
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label className={allocLabelClass}>
                              <span className={allocLabelTextClass}>
                                Budget Share (%)
                              </span>
                              <select
                                value={draft.budgetShare}
                                disabled={!canManageEvents}
                                onChange={(e) =>
                                  updateAllocationField(
                                    ev.id,
                                    "budgetShare",
                                    e.target.value,
                                    quoted
                                  )
                                }
                                className={`${allocFieldClass} tabular-nums`}
                                style={inputStyle}
                              >
                                {BUDGET_SHARE_OPTIONS.map((share) => (
                                  <option key={share} value={share}>
                                    {share}% of quote
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label className={allocLabelClass}>
                              <span className={allocLabelTextClass}>
                                Internal Budget (KES)
                              </span>
                              <input
                                type="number"
                                min="1"
                                step="1"
                                disabled={!canManageEvents}
                                value={draft.budgetAmount}
                                onChange={(e) =>
                                  updateAllocationField(
                                    ev.id,
                                    "budgetAmount",
                                    e.target.value,
                                    quoted
                                  )
                                }
                                className={`${allocFieldClass} tabular-nums`}
                                style={inputStyle}
                              />
                            </label>
                          </div>

                          {canManageEvents && (
                            <div className="flex justify-end">
                              <button
                                type="submit"
                                disabled={busyKey === `alloc-${ev.id}`}
                                className="gk-btn gk-btn-red text-xs py-2 px-4"
                              >
                                {busyKey === `alloc-${ev.id}`
                                  ? "Saving..."
                                  : "Save Allocation"}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </form>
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