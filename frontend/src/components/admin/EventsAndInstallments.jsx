import { useEffect, useMemo, useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes, formatShortDate } from "../../utils/formatters";

const LABELS = {
  // Shared / actions
  events: "Events",
  schedule: "Schedule",
  back: "Back",
  all: "All",
  empty: "Empty",
  saving: "Saving",
  save: "Save",
  sending: "Sending",
  failed: "Failed",
  paid: "Paid",
  partial: "Partial",
  unpaid: "Unpaid",
  agreed: "Agreed",
  pending: "Pending",
  locked: "Locked",
  full: "Full",
  installment: "Installment",
  installments: "Installments",
  mpesa: "Mpesa",
  cash: "Cash",
  phone: "Phone",
  amount: "Amount",
  saved: "Saved",
  // Allocation
  allocation: "Allocation",
  menu: "Menu",
  assets: "Assets",
  staff: "Staff",
  share: "Share",
  budget: "Budget",
  // Payment
  payment: "Payment",
  method: "Method",
  quote: "Quote",
  balance: "Balance",
  event: "Event",
  agreement: "Agreement",
  // Service slugs
  "weddings-receptions": "Weddings & Receptions",
  "corporate-conferences": "Corporate Conferences",
  "graduations-family-gatherings": "Graduations & Family Gatherings",
  "private-parties-milestones": "Private Parties & Milestones",
  "tea-breaks-refreshments": "Tea Breaks & Refreshments",
  "buffet-live-stations": "Buffet & Live Stations",
  "custom-dietary-menus": "Custom Dietary Menus",
  "onsite-crew-cleanup": "Onsite Crew & Cleanup",
};

function t(key) {
  if (key == null || key === "") return "";
  return LABELS[key] ?? String(key);
}

function formatDynamicLabel(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (LABELS[raw]) return LABELS[raw];
  const lower = raw.toLowerCase();
  if (LABELS[lower]) return LABELS[lower];
  return raw
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const allocLabelClass = "block space-y-1 sm:space-y-1.5 min-w-0";
const allocLabelTextClass =
  "block text-[10px] sm:text-[11px] font-semibold opacity-65";
const allocFieldClass =
  "w-full min-w-0 rounded-lg border px-2 sm:px-2.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium outline-none tabular-nums";

const inputStyle = {
  borderColor: "var(--gk-border)",
  backgroundColor: "var(--gk-white)",
};

function getEventSummary(ev) {
  const quoted = Number(ev.total_quote || 0);
  const paid = Number(ev.amount_paid ?? ev.paid_total ?? ev.total_paid ?? 0);
  const balance = Math.max(0, Number(ev.balance_due ?? quoted - paid));
  const installments = Array.isArray(ev.installments) ? ev.installments : [];

  const agreed = Boolean(
    ev?.agreement_confirmed ??
      ev?.has_agreement ??
      ev?.agreement_signed ??
      ev?.contract_confirmed
  );

  const paidFlag =
    paid > 0 ||
    Boolean(
      ev?.initial_payment_received ||
        ev?.has_initial_payment ||
        ev?.deposit_paid
    ) ||
    installments.some(
      (inst) =>
        inst?.status === "paid" ||
        Number(inst?.amount_paid ?? 0) > 0 ||
        (inst?.balance_due != null &&
          Number(inst.amount ?? 0) > 0 &&
          Number(inst.balance_due) < Number(inst.amount))
    );

  const rawPlan = String(
    ev?.payment_plan || ev?.payment_type || ev?.payment_mode || ev?.plan || ""
  ).toLowerCase();
  const plan = rawPlan.includes("full")
    ? "full"
    : rawPlan.includes("inst") || installments.length > 1
    ? "installment"
    : "full";

  const statusKey = balance <= 0 ? "paid" : paidFlag ? "partial" : "unpaid";
  const rawService = ev.service_slug || ev.event_type || "";
  const serviceLabel = rawService
    ? formatDynamicLabel(rawService)
    : formatDynamicLabel("event");

  const unpaid = installments.filter(
    (inst) =>
      inst.status !== "paid" && Number(inst.balance_due ?? inst.amount) > 0
  );
  const nextInst = unpaid[0] || installments[0] || null;
  const installmentAmount = Number(
    nextInst?.balance_due ?? nextInst?.amount ?? balance
  );

  const rawMethod = String(
    nextInst?.payment_method || ev?.payment_method || ev?.preferred_method || ""
  ).toLowerCase();
  const method = rawMethod.includes("cash") ? "cash" : "mpesa";

  return {
    quoted,
    paid,
    balance,
    installments,
    agreed,
    paidFlag,
    allocationUnlocked: agreed && paidFlag,
    plan,
    method,
    statusKey,
    rawService,
    serviceLabel,
    clientName: ev.client_name || ev.customer?.name || "",
    clientPhone: (ev.client_phone || ev.customer?.phone || "").trim(),
    nextInst,
    installmentAmount,
  };
}

export default function EventsAndInstallments({
  events,
  canManageEvents,
  onSelectPayment,
  onActionComplete,
}) {
  const safeEvents = Array.isArray(events) ? events : [];
  const [selectedFilter, setSelectedFilter] = useState("");
  const [activeScheduleId, setActiveScheduleId] = useState(null);
  const [paymentSelections, setPaymentSelections] = useState({});
  const [busyKey, setBusyKey] = useState("");
  const [watchingStkId, setWatchingStkId] = useState(null);
  const [allocations, setAllocations] = useState({});
  const [catalogMenus, setCatalogMenus] = useState([]);
  const [catalogAssets, setCatalogAssets] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await cateringApi.listMenuItems();
        if (active) {
          setCatalogMenus(Array.isArray(res) ? res : res?.results || []);
        }
      } catch {
        if (active) setCatalogMenus([]);
      }

      try {
        if (typeof cateringApi.listAssets === "function") {
          const assetRes = await cateringApi.listAssets();
          if (active) {
            setCatalogAssets(
              Array.isArray(assetRes) ? assetRes : assetRes?.results || []
            );
          }
        }
      } catch {
        if (active) setCatalogAssets([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!watchingStkId) return undefined;

    let attempts = 0;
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
            `${t("paid")} #${watchingStkId}${
              matched.mpesa_receipt ? ` (${matched.mpesa_receipt})` : ""
            }`
          );
          if (onActionComplete) await onActionComplete();
          clearInterval(timer);
          return;
        }
      } catch {
        // Ignore transient polling errors
      }

      if (attempts >= 75) {
        setWatchingStkId(null);
        clearInterval(timer);
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [watchingStkId, onActionComplete]);

  const menuChoices = useMemo(
    () =>
      catalogMenus.map((item) => {
        const categoryKey = item.service_slug || item.category || "";
        const categoryLabel = categoryKey
          ? formatDynamicLabel(categoryKey)
          : "";
        return categoryLabel ? `${item.name} (${categoryLabel})` : item.name;
      }),
    [catalogMenus]
  );

  const assetChoices = useMemo(
    () =>
      catalogAssets
        .map((item) =>
          typeof item === "string" ? item : item?.name || item?.title || ""
        )
        .filter(Boolean),
    [catalogAssets]
  );

  const filterOptions = useMemo(() => {
    const map = new Map();
    safeEvents.forEach((ev) => {
      const s = getEventSummary(ev);
      map.set(`status:${s.statusKey}`, {
        value: `status:${s.statusKey}`,
        label: t(s.statusKey),
      });
      map.set(`plan:${s.plan}`, {
        value: `plan:${s.plan}`,
        label: t(s.plan),
      });
      if (s.rawService) {
        map.set(`service:${s.rawService}`, {
          value: `service:${s.rawService}`,
          label: s.serviceLabel,
        });
      }
    });
    return Array.from(map.values());
  }, [safeEvents]);

  const visibleEvents = useMemo(() => {
    if (activeScheduleId != null) {
      return safeEvents.filter(
        (ev) => String(ev.id) === String(activeScheduleId)
      );
    }
    if (!selectedFilter) return safeEvents;

    return safeEvents.filter((ev) => {
      const s = getEventSummary(ev);
      return (
        selectedFilter === `status:${s.statusKey}` ||
        selectedFilter === `plan:${s.plan}` ||
        selectedFilter === `service:${s.rawService}`
      );
    });
  }, [safeEvents, activeScheduleId, selectedFilter]);

  function getPaymentSelection(ev, s) {
    const current = paymentSelections[ev.id] || {};
    return {
      method: current.method ?? s.method,
      plan: current.plan ?? s.plan,
    };
  }

  function updatePaymentSelection(ev, s, patch) {
    setPaymentSelections((prev) => {
      const base = {
        method: prev[ev.id]?.method ?? s.method,
        plan: prev[ev.id]?.plan ?? s.plan,
        ...patch,
      };
      if (typeof onSelectPayment === "function") {
        onSelectPayment({
          eventId: ev.id,
          eventName: ev.event_name,
          clientName: s.clientName,
          phone: s.clientPhone,
          amount: base.plan === "full" ? s.balance : s.installmentAmount,
          fullAmount: s.balance,
          installmentAmount: s.installmentAmount,
          mode: base.plan,
          method: base.method === "mpesa" ? "stk" : base.method,
          installmentId: s.nextInst?.id ?? null,
          installmentCount: s.installments.length,
        });
      }
      return { ...prev, [ev.id]: base };
    });
  }

  function getAllocationDraft(ev) {
    const existing = allocations[ev.id] || {};
    return {
      foodMenu: existing.foodMenu ?? ev.food_menu ?? "",
      assetKit: existing.assetKit ?? ev.asset_kit ?? "",
      staffCount:
        existing.staffCount ??
        (ev.staff_count != null ? String(ev.staff_count) : ""),
      budgetShare:
        existing.budgetShare ??
        (ev.internal_budget_share != null
          ? String(ev.internal_budget_share)
          : ""),
      budgetAmount:
        existing.budgetAmount ??
        (ev.internal_budget != null ? String(ev.internal_budget) : ""),
      quoted: Number(ev.total_quote || 0),
    };
  }

  function updateAllocationField(eventId, field, value, quoted = 0) {
    setAllocations((prev) => {
      const current = prev[eventId] || {};
      const next = { ...current, [field]: value };
      if (field === "budgetShare" && quoted > 0 && value !== "") {
        next.budgetAmount = String(
          Math.round((quoted * Number(value || 0)) / 100)
        );
      }
      return { ...prev, [eventId]: next };
    });
  }

  async function runAction(key, successText, fn) {
    setBusyKey(key);
    setMessage("");
    setError("");
    try {
      await fn();
      setMessage(successText);
      if (onActionComplete) await onActionComplete();
    } catch (err) {
      setError(err?.message || t("failed"));
    } finally {
      setBusyKey("");
    }
  }

  async function handlePayMpesa(ev, s, plan) {
    const amount = plan === "full" ? s.balance : s.installmentAmount;
    if (!s.clientPhone) return setError(t("phone"));
    if (!s.nextInst?.id) return setError(t("installment"));
    await runAction(
      `mpesa-${ev.id}`,
      `${t("mpesa")} (${formatKes(amount)})`,
      async () => {
        await cateringApi.requestStkPush(s.nextInst.id, s.clientPhone, amount);
        setWatchingStkId(s.nextInst.id);
      }
    );
  }

  async function handlePayCash(ev, s, plan) {
    const amount = plan === "full" ? s.balance : s.installmentAmount;
    if (!s.nextInst?.id || amount <= 0) return setError(t("amount"));
    await runAction(
      `cash-${ev.id}`,
      `${t("cash")} (${formatKes(amount)})`,
      async () => {
        await cateringApi.recordManualPayment(s.nextInst.id, {
          amount,
          method: "manual_cash",
        });
      }
    );
  }

  async function handleSaveAllocation(e, ev, unlocked) {
    e.preventDefault();
    if (!unlocked) return setError(t("locked"));

    const draft = getAllocationDraft(ev);
    const staffCount = Number(draft.staffCount || 0);
    const budgetAmount = Number(draft.budgetAmount || 0);
    if (!draft.foodMenu.trim() || staffCount <= 0 || budgetAmount <= 0) {
      return setError(t("allocation"));
    }

    const payload = {
      food_menu: draft.foodMenu.trim(),
      asset_kit: draft.assetKit.trim(),
      staff_count: staffCount,
      internal_budget: budgetAmount,
      ...(draft.budgetShare !== ""
        ? { internal_budget_share: Number(draft.budgetShare) }
        : {}),
    };

    await runAction(`alloc-${ev.id}`, t("saved"), async () => {
      if (typeof cateringApi.updateEventAllocation === "function") {
        await cateringApi.updateEventAllocation(ev.id, payload);
      } else if (typeof cateringApi.updateEvent === "function") {
        await cateringApi.updateEvent(ev.id, payload);
      }
    });
  }

  function renderChoiceOrInput(ev, draft, field, choices) {
    const value = draft[field];
    const onChange = (e) =>
      updateAllocationField(ev.id, field, e.target.value, draft.quoted);

    if (choices.length > 0) {
      return (
        <select
          value={value}
          disabled={!canManageEvents}
          onChange={onChange}
          className={allocFieldClass}
          style={inputStyle}
        >
          <option value="">—</option>
          {value && !choices.includes(value) && (
            <option value={value}>{value}</option>
          )}
          {choices.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        type="text"
        disabled={!canManageEvents}
        value={value}
        onChange={onChange}
        className={allocFieldClass}
        style={inputStyle}
      />
    );
  }

  function renderNumberInput(ev, draft, field, extraProps = {}) {
    return (
      <input
        type="number"
        min="1"
        step="1"
        disabled={!canManageEvents}
        value={draft[field]}
        onChange={(e) =>
          updateAllocationField(ev.id, field, e.target.value, draft.quoted)
        }
        className={`${allocFieldClass} tabular-nums`}
        style={inputStyle}
        {...extraProps}
      />
    );
  }

  const isScheduling = activeScheduleId != null;

  return (
    <section className="gk-card w-full max-w-full min-w-0 p-3 sm:p-6 space-y-3 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-sm sm:text-xl font-extrabold truncate">
            {t("events")}
          </h3>
          <span className="text-[11px] sm:text-xs font-medium tabular-nums opacity-65 shrink-0">
            {visibleEvents.length}
          </span>
        </div>

        {isScheduling ? (
          <button
            type="button"
            onClick={() => setActiveScheduleId(null)}
            className="gk-btn gk-btn-white text-[11px] sm:text-xs py-1.5 px-2.5 sm:px-3 shrink-0"
          >
            {t("back")}
          </button>
        ) : (
          <select
            aria-label={t("all")}
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="rounded-lg border px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-bold outline-none max-w-[55%] sm:max-w-none min-w-0"
            style={inputStyle}
          >
            <option value="">{t("all")}</option>
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {message && (
        <div
          className="rounded-lg border px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold break-words"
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
          className="rounded-lg border px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold break-words"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          {error}
        </div>
      )}

      {visibleEvents.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-4 sm:p-6 text-center text-[11px] sm:text-xs opacity-70"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {t("empty")}
        </div>
      ) : (
        <div className="space-y-3 min-w-0">
          {visibleEvents.map((ev) => {
            const s = getEventSummary(ev);
            const isOpen = String(activeScheduleId) === String(ev.id);
            const draft = getAllocationDraft(ev);
            const sel = getPaymentSelection(ev, s);
            const activeAmount =
              sel.plan === "full" ? s.balance : s.installmentAmount;

            return (
              <div
                key={ev.id}
                className="w-full max-w-full min-w-0 rounded-xl border p-2.5 sm:p-4 space-y-2.5 sm:space-y-3"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-white)",
                }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3 min-w-0">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 min-w-0">
                      <span className="font-extrabold text-xs sm:text-base break-words">
                        {ev.event_name}
                      </span>
                      <span className="gk-badge-black max-w-full truncate text-[10px] sm:text-xs">
                        {s.serviceLabel}
                      </span>
                      <span
                        className={`text-[10px] sm:text-xs ${
                          s.plan === "full" ? "gk-badge-black" : "gk-badge-red"
                        }`}
                      >
                        {t(s.plan)}
                      </span>
                      <span
                        className={`text-[10px] sm:text-xs ${
                          s.agreed ? "gk-badge-black" : "gk-badge-red"
                        }`}
                      >
                        {s.agreed ? t("agreed") : t("pending")}
                      </span>
                      <span
                        className={`text-[10px] sm:text-xs ${
                          s.paidFlag ? "gk-badge-black" : "gk-badge-red"
                        }`}
                      >
                        {t(s.statusKey)}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs opacity-70 break-words">
                      {s.clientName} &bull; {s.clientPhone} &bull;{" "}
                      {formatShortDate(ev.event_date)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-xs tabular-nums pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-100 min-w-0">
                    {[
                      { label: t("quote"), value: formatKes(s.quoted) },
                      { label: t("paid"), value: formatKes(s.paid) },
                      {
                        label: t("balance"),
                        value: formatKes(s.balance),
                        color: s.balance > 0 ? "var(--gk-red)" : "inherit",
                      },
                    ].map((stat) => (
                      <div key={stat.label} className="min-w-0">
                        <span className="opacity-60 block text-[9px] sm:text-[11px]">
                          {stat.label}
                        </span>
                        <strong
                          className="break-words"
                          style={stat.color ? { color: stat.color } : undefined}
                        >
                          {stat.value}
                        </strong>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        setActiveScheduleId(isOpen ? null : ev.id)
                      }
                      className="gk-btn gk-btn-black col-span-2 sm:col-span-1 w-full sm:w-auto text-[10px] sm:text-xs py-1.5 px-2.5 sm:px-3"
                    >
                      {isOpen ? t("back") : t("schedule")}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="pt-1.5 sm:pt-2 space-y-2.5 sm:space-y-4 min-w-0">
                    <div
                      className="rounded-xl border p-2.5 sm:p-4 space-y-2.5 sm:space-y-3 text-[11px] sm:text-xs min-w-0"
                      style={{
                        backgroundColor: "var(--gk-surface)",
                        borderColor: "var(--gk-border)",
                      }}
                    >
                      <div className="space-y-1 sm:space-y-1.5 tabular-nums min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <strong>{t("payment")}</strong>
                          <span className="opacity-75 break-words">
                            {s.clientPhone || "—"}
                          </span>
                          {s.nextInst?.id && watchingStkId === s.nextInst.id && (
                            <span className="gk-badge-red">{t("mpesa")}</span>
                          )}
                        </div>
                        <p className="opacity-75 break-words">
                          {t("full")}: <strong>{formatKes(s.balance)}</strong>{" "}
                          &bull; {t("installment")}:{" "}
                          <strong>{formatKes(s.installmentAmount)}</strong>
                        </p>

                        {s.balance > 0 && canManageEvents && (
                          <div className="grid grid-cols-2 gap-2 pt-0.5">
                            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer min-w-0">
                              <input
                                type="checkbox"
                                checked={sel.plan === "full"}
                                onChange={() =>
                                  updatePaymentSelection(ev, s, {
                                    plan: "full",
                                  })
                                }
                                className="h-3.5 w-3.5 shrink-0"
                              />
                              <span className="truncate">{t("full")}</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer min-w-0">
                              <input
                                type="checkbox"
                                checked={sel.plan === "installment"}
                                onChange={() =>
                                  updatePaymentSelection(ev, s, {
                                    plan: "installment",
                                  })
                                }
                                className="h-3.5 w-3.5 shrink-0"
                              />
                              <span className="truncate">
                                {t("installment")}
                              </span>
                            </label>
                          </div>
                        )}
                      </div>

                      {s.balance > 0 && canManageEvents && (
                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                          <select
                            aria-label={t("method")}
                            value={sel.method}
                            onChange={(e) =>
                              updatePaymentSelection(ev, s, {
                                method: e.target.value,
                              })
                            }
                            className="rounded-lg border px-2 py-1.5 text-[11px] sm:text-xs font-bold outline-none min-w-0"
                            style={inputStyle}
                          >
                            <option value="mpesa">{t("mpesa")}</option>
                            <option value="cash">{t("cash")}</option>
                          </select>

                          {sel.method === "mpesa" && s.nextInst?.id && (
                            <button
                              type="button"
                              disabled={busyKey === `mpesa-${ev.id}`}
                              onClick={() => handlePayMpesa(ev, s, sel.plan)}
                              className="gk-btn gk-btn-black text-[11px] sm:text-xs py-1.5 px-2 sm:px-3 min-w-0 break-words"
                            >
                              {busyKey === `mpesa-${ev.id}`
                                ? t("sending")
                                : `${t("mpesa")} (${formatKes(activeAmount)})`}
                            </button>
                          )}

                          {sel.method === "cash" && s.nextInst?.id && (
                            <button
                              type="button"
                              disabled={busyKey === `cash-${ev.id}`}
                              onClick={() => handlePayCash(ev, s, sel.plan)}
                              className="gk-btn gk-btn-white text-[11px] sm:text-xs py-1.5 px-2 sm:px-3 min-w-0 break-words"
                            >
                              {busyKey === `cash-${ev.id}`
                                ? t("saving")
                                : `${t("cash")} (${formatKes(activeAmount)})`}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={(e) =>
                        handleSaveAllocation(e, ev, s.allocationUnlocked)
                      }
                      className="w-full max-w-full min-w-0 rounded-xl border p-2.5 sm:p-4 space-y-2.5 sm:space-y-3"
                      style={{
                        backgroundColor: "var(--gk-surface)",
                        borderColor: "var(--gk-border)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                        <span className="text-[11px] sm:text-xs font-extrabold">
                          {t("allocation")}
                        </span>
                        {!s.allocationUnlocked && (
                          <span className="gk-badge-red">{t("locked")}</span>
                        )}
                      </div>

                      {!s.allocationUnlocked ? (
                        <p className="text-[11px] sm:text-xs opacity-70">
                          {!s.agreed ? t("agreement") : t("payment")}
                        </p>
                      ) : (
                        <>
                          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3 text-[11px] sm:text-xs min-w-0">
                            <label
                              className={`${allocLabelClass} col-span-2 lg:col-span-2`}
                            >
                              <span className={allocLabelTextClass}>
                                {t("menu")}
                              </span>
                              {renderChoiceOrInput(
                                ev,
                                draft,
                                "foodMenu",
                                menuChoices
                              )}
                            </label>

                            <label
                              className={`${allocLabelClass} col-span-2 lg:col-span-2`}
                            >
                              <span className={allocLabelTextClass}>
                                {t("assets")}
                              </span>
                              {renderChoiceOrInput(
                                ev,
                                draft,
                                "assetKit",
                                assetChoices
                              )}
                            </label>

                            <label className={allocLabelClass}>
                              <span className={allocLabelTextClass}>
                                {t("staff")}
                              </span>
                              {renderNumberInput(ev, draft, "staffCount")}
                            </label>

                            <label className={allocLabelClass}>
                              <span className={allocLabelTextClass}>
                                {t("share")}
                              </span>
                              {renderNumberInput(ev, draft, "budgetShare", {
                                max: "100",
                              })}
                            </label>

                            <label
                              className={`${allocLabelClass} col-span-2 lg:col-span-1`}
                            >
                              <span className={allocLabelTextClass}>
                                {t("budget")}
                              </span>
                              {renderNumberInput(ev, draft, "budgetAmount")}
                            </label>
                          </div>

                          {canManageEvents && (
                            <div className="flex justify-end">
                              <button
                                type="submit"
                                disabled={busyKey === `alloc-${ev.id}`}
                                className="gk-btn gk-btn-black text-[11px] sm:text-xs py-1.5 px-3 sm:px-4"
                              >
                                {busyKey === `alloc-${ev.id}`
                                  ? t("saving")
                                  : t("save")}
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