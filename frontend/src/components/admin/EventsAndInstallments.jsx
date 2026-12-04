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
  const [manualAmounts, setManualAmounts] = useState({});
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
    const key = `stk-${inst.id}`;
    setBusyKey(key);
    setMessage("");
    setError("");
    try {
      const phone = eventObj.client_phone || eventObj.customer?.phone || "";
      await cateringApi.requestStkPush(inst.id, phone);
      setMessage(`STK prompt sent to ${phone}.`);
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
        mpesa_receipt_number: reference || `MANUAL-${inst.id}`,
      });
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
    <section className="gk-card p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg sm:text-xl font-extrabold">
          Events &amp; Installments
        </h3>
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
                      <span className="gk-badge-black">{serviceLabel}</span>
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
                    <p className="text-xs opacity-75">
                      {clientName} &bull; {clientPhone} &bull;{" "}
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
                      <strong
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
                    className="pt-3 space-y-4"
                  >
                    <div className="space-y-2.5">
                      {installments.length === 0 ? (
                        <p className="text-xs opacity-70">
                          No installments listed.
                        </p>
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
                                  <span>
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
                                </div>
                                <p className="opacity-80">
                                  Amount:{" "}
                                  <strong>{formatKes(inst.amount)}</strong>{" "}
                                  &bull; Due Balance:{" "}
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

                    <form
                      onSubmit={(e) =>
                        handleSaveAllocation(e, ev, fulfillmentUnlocked)
                      }
                      className="rounded-xl border p-4 space-y-3"
                      style={{
                        backgroundColor: "var(--gk-surface)",
                        borderColor: "var(--gk-border)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider">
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
                        <p className="text-xs opacity-75">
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
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                            <label className="block space-y-1 lg:col-span-2">
                              <span className="font-bold">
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
                                  className="w-full rounded-lg border px-2.5 py-2 font-semibold"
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
                                  placeholder="Enter menu name"
                                  className="w-full rounded-lg border px-2.5 py-2 font-semibold"
                                  style={inputStyle}
                                />
                              )}
                            </label>

                            <label className="block space-y-1 lg:col-span-2">
                              <span className="font-bold">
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
                                className="w-full rounded-lg border px-2.5 py-2 font-semibold"
                                style={inputStyle}
                              >
                                {ASSET_PRESETS.map((kit) => (
                                  <option key={kit} value={kit}>
                                    {kit}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label className="block space-y-1">
                              <span className="font-bold">Staff Count</span>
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
                                className="w-full rounded-lg border px-2.5 py-2 font-semibold tabular-nums"
                                style={inputStyle}
                              >
                                {STAFF_COUNT_OPTIONS.map((count) => (
                                  <option key={count} value={count}>
                                    {count} staff
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
                            <label className="block space-y-1">
                              <span className="font-bold">
                                Internal Budget Share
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
                                className="w-full rounded-lg border px-2.5 py-2 font-semibold tabular-nums"
                                style={inputStyle}
                              >
                                {BUDGET_SHARE_OPTIONS.map((pct) => (
                                  <option key={pct} value={pct}>
                                    {pct}% of quote
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label className="block space-y-1">
                              <span className="font-bold">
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
                                className="w-full rounded-lg border px-2.5 py-2 font-bold tabular-nums"
                                style={inputStyle}
                              />
                            </label>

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
                          </div>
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