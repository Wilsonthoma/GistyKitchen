import { useEffect, useMemo, useState } from "react";
import { cateringApi } from "../../api/client";
import { formatKes, formatShortDate } from "../../utils/formatters";

const LABELS = {
  events: "Events",
  schedule: "Schedule",
  back: "Back",
  all: "All",
  empty: "No events found.",
  saving: "Saving...",
  save: "Save",
  sending: "Sending...",
  failed: "Action failed.",
  paid: "Paid",
  partial: "Partial",
  unpaid: "Unpaid",
  agreed: "Agreed",
  pending: "Pending",
  scheduled: "Scheduled",
  allocated: "Allocated",
  locked: "Locked",
  lockedMsg:
    "Allocation is locked until the agreement is confirmed and a payment is recorded.",
  full: "Full",
  installment: "Installment",
  mpesa: "M-Pesa",
  cash: "Cash",
  phone: "Phone number is required.",
  amount: "Enter a valid amount.",
  saved: "Saved.",
  allocation: "Allocation",
  editAllocation: "Edit Allocation",
  deleteAllocation: "Delete Allocation",
  deleteEvent: "Delete Event",
  allocationDeleted: "Allocation deleted. Event status set to scheduled.",
  eventDeleted: "Event deleted.",
  menu: "Menu",
  assets: "Assets",
  allocatedQty: "Allocated Qty",
  available: "available",
  noAssets: "No company assets available.",
  staff: "Staff",
  products: "Products & Quantities",
  addRow: "Add Product Row",
  remove: "Remove",
  product: "Product",
  qty: "Qty",
  unitPrice: "Unit Price (KES)",
  productsTotal: "Products Total",
  documentUpload: "Upload Document (CSV, PDF, DOC, XLSX)",
  uploadDocBtn: "Upload Document",
  docUploaded: "Document uploaded and recorded.",
  docRequired: "Choose a document file first.",
  payment: "Payment",
  method: "Method",
  quote: "Quote",
  balance: "Balance",
  event: "Event",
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
  borderColor: "var(--gk-input-border)",
  backgroundColor: "var(--gk-input-bg)",
  color: "var(--gk-text-body)",
};

function emptyProductRow() {
  return { product_name: "", quantity: "1", unit_price: "" };
}

function normalizeAssetEntry(entry) {
  if (!entry) return null;
  if (typeof entry === "string") {
    const name = entry.trim();
    return name ? { id: null, name, quantity: 1 } : null;
  }
  const name = String(entry.asset_name || entry.name || entry.title || "").trim();
  if (!name) return null;
  const id = entry.asset_id ?? entry.asset ?? entry.id ?? null;
  const qty = Math.max(1, Math.floor(Number(entry.quantity ?? 1) || 1));
  return { id, name, quantity: qty };
}

function parseInitialAssetQuantities(ev) {
  const map = {};
  const listSource = Array.isArray(ev?.asset_allocations)
    ? ev.asset_allocations
    : Array.isArray(ev?.allocated_assets)
    ? ev.allocated_assets
    : Array.isArray(ev?.assets)
    ? ev.assets
    : [];

  for (const item of listSource) {
    const norm = normalizeAssetEntry(item);
    if (norm) {
      map[norm.name] = norm.quantity;
    }
  }

  if (Object.keys(map).length === 0) {
    if (Array.isArray(ev?.asset_kit)) {
      for (const s of ev.asset_kit) {
        const name = String(s || "").trim();
        if (name) map[name] = 1;
      }
    } else if (typeof ev?.asset_kit === "string" && ev.asset_kit.trim()) {
      for (const s of ev.asset_kit.split(",")) {
        const name = s.trim();
        if (name) map[name] = 1;
      }
    }
  }

  return map;
}

function parseInitialProducts(ev) {
  const source = Array.isArray(ev?.products)
    ? ev.products
    : Array.isArray(ev?.allocation_items)
    ? ev.allocation_items
    : [];
  if (source.length > 0) {
    return source.map((item) => ({
      product_name: item.product_name || item.name || "",
      quantity: item.quantity != null ? String(item.quantity) : "1",
      unit_price: item.unit_price != null ? String(item.unit_price) : "",
    }));
  }
  return [emptyProductRow()];
}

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
  const workflowStatus = String(ev?.status || "scheduled").toLowerCase();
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
    workflowStatus,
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
  const [documentsByEvent, setDocumentsByEvent] = useState({});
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
            const rows = Array.isArray(assetRes)
              ? assetRes
              : assetRes?.results || [];
            setCatalogAssets(rows.filter((item) => item.is_active !== false));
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

  const allAssetOptions = useMemo(() => {
    const map = new Map();

    catalogAssets.forEach((item) => {
      if (typeof item === "string") {
        const name = item.trim();
        if (name && !map.has(name)) {
          map.set(name, { id: null, name, quantityAvailable: null });
        }
        return;
      }
      const name = String(item?.name || item?.title || "").trim();
      if (!name) return;
      const avail =
        item?.quantity_available != null
          ? Math.max(0, Number(item.quantity_available) || 0)
          : null;
      map.set(name, {
        id: item?.id ?? null,
        name,
        quantityAvailable: avail,
      });
    });

    safeEvents.forEach((ev) => {
      const initialMap = parseInitialAssetQuantities(ev);
      Object.keys(initialMap).forEach((name) => {
        if (!map.has(name)) {
          map.set(name, { id: null, name, quantityAvailable: null });
        }
      });
    });

    return Array.from(map.values());
  }, [catalogAssets, safeEvents]);

  const filterOptions = useMemo(() => {
    const map = new Map();
    safeEvents.forEach((ev) => {
      const s = getEventSummary(ev);
      map.set(`status:${s.statusKey}`, {
        value: `status:${s.statusKey}`,
        label: t(s.statusKey),
      });
      map.set(`workflow:${s.workflowStatus}`, {
        value: `workflow:${s.workflowStatus}`,
        label: formatDynamicLabel(s.workflowStatus),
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
        selectedFilter === `workflow:${s.workflowStatus}` ||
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
      assetQuantities:
        existing.assetQuantities ?? parseInitialAssetQuantities(ev),
      staffCount:
        existing.staffCount ??
        (ev.staff_count != null ? String(ev.staff_count) : ""),
      products: existing.products ?? parseInitialProducts(ev),
    };
  }

  function updateAllocationDraft(eventId, ev, updater) {
    setAllocations((prev) => {
      const base = getAllocationDraft(ev);
      const current = prev[eventId] ? { ...base, ...prev[eventId] } : base;
      const next =
        typeof updater === "function"
          ? updater(current)
          : { ...current, ...updater };
      return { ...prev, [eventId]: next };
    });
  }

  function toggleAsset(ev, assetOption) {
    const assetName = assetOption.name;
    const maxAvail = assetOption.quantityAvailable;
    updateAllocationDraft(ev.id, ev, (current) => {
      const nextMap = { ...current.assetQuantities };
      if (Object.prototype.hasOwnProperty.call(nextMap, assetName)) {
        delete nextMap[assetName];
      } else {
        nextMap[assetName] = maxAvail === 0 ? 0 : 1;
      }
      return { ...current, assetQuantities: nextMap };
    });
  }

  function setAssetQuantity(ev, assetOption, rawValue) {
    const assetName = assetOption.name;
    const maxAvail = assetOption.quantityAvailable;
    const parsed = Math.floor(Number(rawValue));
    const clamped = !Number.isFinite(parsed)
      ? 1
      : maxAvail != null && maxAvail > 0
      ? Math.max(1, Math.min(parsed, maxAvail))
      : Math.max(1, parsed);

    updateAllocationDraft(ev.id, ev, (current) => ({
      ...current,
      assetQuantities: {
        ...current.assetQuantities,
        [assetName]: clamped,
      },
    }));
  }

  function addProductRow(ev) {
    updateAllocationDraft(ev.id, ev, (current) => ({
      ...current,
      products: [...current.products, emptyProductRow()],
    }));
  }

  function updateProductRow(ev, index, field, value) {
    updateAllocationDraft(ev.id, ev, (current) => ({
      ...current,
      products: current.products.map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row
      ),
    }));
  }

  function removeProductRow(ev, index) {
    updateAllocationDraft(ev.id, ev, (current) => {
      const filtered = current.products.filter((_, idx) => idx !== index);
      return {
        ...current,
        products: filtered.length > 0 ? filtered : [emptyProductRow()],
      };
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
    if (!unlocked) return setError(t("lockedMsg"));

    const draft = getAllocationDraft(ev);
    const staffCount = Number(draft.staffCount || 0);

    if (!draft.foodMenu.trim() || staffCount <= 0) {
      return setError("Select a menu and enter a valid staff count.");
    }

    const assetEntries = Object.entries(draft.assetQuantities)
      .map(([name, qty]) => {
        const meta = allAssetOptions.find((a) => a.name === name);
        return {
          asset_id: meta?.id ?? null,
          name,
          quantity: Math.floor(Number(qty) || 0),
          maxAvailable: meta?.quantityAvailable ?? null,
        };
      })
      .filter((entry) => entry.name);

    if (assetEntries.length === 0) {
      return setError(
        "Select at least one asset and specify its allocated quantity."
      );
    }

    for (const entry of assetEntries) {
      if (entry.quantity < 1) {
        return setError(
          `Enter an allocated quantity of at least 1 for ${entry.name}.`
        );
      }
      if (
        entry.maxAvailable != null &&
        entry.maxAvailable > 0 &&
        entry.quantity > entry.maxAvailable
      ) {
        return setError(
          `Allocated quantity for ${entry.name} cannot exceed ${entry.maxAvailable}.`
        );
      }
    }

    const normalizedProducts = draft.products
      .filter((row) => String(row.product_name || "").trim())
      .map((row) => {
        const quantity = Math.max(0, Number(row.quantity || 0));
        const unitPrice = Math.max(0, Number(row.unit_price || 0));
        return {
          product_name: String(row.product_name).trim(),
          quantity,
          unit_price: unitPrice,
          total_amount: quantity * unitPrice,
        };
      });

    const assetNames = assetEntries.map((a) => a.name);
    const payload = {
      food_menu: draft.foodMenu.trim(),
      assets: assetNames,
      asset_kit: assetNames.join(", "),
      asset_allocations: assetEntries.map((a) => ({
        asset_id: a.asset_id,
        name: a.name,
        quantity: a.quantity,
      })),
      staff_count: staffCount,
      products: normalizedProducts,
      status: "allocated",
    };

    await runAction(
      `alloc-${ev.id}`,
      `${t("saved")} (${t("allocated")})`,
      async () => {
        if (typeof cateringApi.updateEventAllocation === "function") {
          await cateringApi.updateEventAllocation(ev.id, payload);
        } else if (typeof cateringApi.updateEvent === "function") {
          await cateringApi.updateEvent(ev.id, payload);
        }
      }
    );
  }

  async function handleDeleteAllocation(ev) {
    if (
      !window.confirm(
        `Delete allocation for "${ev.event_name}" and set status back to scheduled?`
      )
    ) {
      return;
    }

    await runAction(`del-alloc-${ev.id}`, t("allocationDeleted"), async () => {
      if (typeof cateringApi.deleteEventAllocation === "function") {
        await cateringApi.deleteEventAllocation(ev.id);
      } else if (typeof cateringApi.updateEventAllocation === "function") {
        await cateringApi.updateEventAllocation(ev.id, {
          assets: [],
          asset_kit: "",
          asset_allocations: [],
          items: [],
          status: "scheduled",
        });
      } else if (typeof cateringApi.updateEvent === "function") {
        await cateringApi.updateEvent(ev.id, {
          assets: [],
          asset_kit: "",
          status: "scheduled",
        });
      }

      setAllocations((prev) => ({
        ...prev,
        [ev.id]: {
          foodMenu: "",
          assetQuantities: {},
          staffCount: "",
          products: [emptyProductRow()],
        },
      }));
    });
  }

  async function handleDeleteEvent(ev) {
    if (
      !window.confirm(
        `Permanently delete event "${ev.event_name}"? This cannot be undone.`
      )
    ) {
      return;
    }

    await runAction(`del-ev-${ev.id}`, t("eventDeleted"), async () => {
      if (typeof cateringApi.deleteEvent === "function") {
        await cateringApi.deleteEvent(ev.id);
      } else {
        throw new Error("Delete event API is not configured.");
      }
      if (String(activeScheduleId) === String(ev.id)) {
        setActiveScheduleId(null);
      }
    });
  }

  async function handleDocumentUpload(ev, unlocked) {
    if (!unlocked) return setError(t("lockedMsg"));
    const file = documentsByEvent[ev.id];
    if (!file) return setError(t("docRequired"));

    const formData = new FormData();
    formData.append("document", file);
    formData.append("file", file);

    await runAction(`doc-${ev.id}`, t("docUploaded"), async () => {
      if (typeof cateringApi.uploadAllocationDocument === "function") {
        await cateringApi.uploadAllocationDocument(ev.id, formData);
      } else if (typeof cateringApi.uploadAllocationCsv === "function") {
        await cateringApi.uploadAllocationCsv(ev.id, formData);
      }
      setDocumentsByEvent((prev) => ({ ...prev, [ev.id]: null }));
    });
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

            const productsSubtotal = draft.products.reduce((sum, row) => {
              const qty = Number(row.quantity || 0);
              const price = Number(row.unit_price || 0);
              return (
                sum +
                (Number.isFinite(qty) && Number.isFinite(price)
                  ? qty * price
                  : 0)
              );
            }, 0);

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
                      <span
                        className={`text-[10px] sm:text-xs ${
                          s.workflowStatus === "allocated"
                            ? "gk-badge-black"
                            : "gk-badge-red"
                        }`}
                      >
                        {formatDynamicLabel(s.workflowStatus)}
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

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-xs tabular-nums pt-2 lg:pt-0 border-t lg:border-t-0 min-w-0">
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
                      {isOpen
                        ? t("back")
                        : s.workflowStatus === "allocated"
                        ? t("editAllocation")
                        : t("schedule")}
                    </button>

                    {canManageEvents && (
                      <button
                        type="button"
                        disabled={busyKey === `del-ev-${ev.id}`}
                        onClick={() => handleDeleteEvent(ev)}
                        className="gk-btn gk-btn-white col-span-2 sm:col-span-1 w-full sm:w-auto text-[10px] sm:text-xs py-1.5 px-2.5 sm:px-3"
                      >
                        {busyKey === `del-ev-${ev.id}`
                          ? t("saving")
                          : t("deleteEvent")}
                      </button>
                    )}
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
                              className="gk-btn gk-btn-black text-[11px] sm:text-xs py-1.5 px-2 sm:px-3 min-w-0 break-words"
                            >
                              {busyKey === `cash-${ev.id}`
                                ? t("saving")
                                : `${t("cash")} (${formatKes(activeAmount)})`}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div
                      className="rounded-xl border p-2.5 sm:p-4 space-y-3.5 min-w-0"
                      style={{
                        backgroundColor: "var(--gk-surface)",
                        borderColor: "var(--gk-border)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 min-w-0">
                        <strong className="text-xs sm:text-sm truncate">
                          {t("allocation")}
                        </strong>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] sm:text-xs ${
                              s.workflowStatus === "allocated"
                                ? "gk-badge-black"
                                : "gk-badge-red"
                            }`}
                          >
                            {formatDynamicLabel(s.workflowStatus)}
                          </span>
                          <span
                            className={`text-[10px] sm:text-xs ${
                              s.allocationUnlocked
                                ? "gk-badge-black"
                                : "gk-badge-red"
                            }`}
                          >
                            {s.allocationUnlocked ? t("agreed") : t("locked")}
                          </span>
                          {canManageEvents &&
                            (s.workflowStatus === "allocated" ||
                              Object.keys(draft.assetQuantities).length >
                                0) && (
                              <button
                                type="button"
                                disabled={
                                  !s.allocationUnlocked ||
                                  busyKey === `del-alloc-${ev.id}`
                                }
                                onClick={() => handleDeleteAllocation(ev)}
                                className="gk-btn gk-btn-white text-[10px] sm:text-xs py-1 px-2.5"
                              >
                                {busyKey === `del-alloc-${ev.id}`
                                  ? t("saving")
                                  : t("deleteAllocation")}
                              </button>
                            )}
                        </div>
                      </div>

                      {!s.allocationUnlocked && (
                        <p className="text-[11px] sm:text-xs opacity-75">
                          {t("lockedMsg")}
                        </p>
                      )}

                      <form
                        onSubmit={(e) =>
                          handleSaveAllocation(e, ev, s.allocationUnlocked)
                        }
                        className="space-y-3 min-w-0"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 items-end min-w-0">
                          <label className={allocLabelClass}>
                            <span className={allocLabelTextClass}>
                              {t("menu")}
                            </span>
                            {menuChoices.length > 0 ? (
                              <select
                                value={draft.foodMenu}
                                disabled={
                                  !canManageEvents || !s.allocationUnlocked
                                }
                                onChange={(e) =>
                                  updateAllocationDraft(ev.id, ev, {
                                    foodMenu: e.target.value,
                                  })
                                }
                                className={allocFieldClass}
                                style={inputStyle}
                              >
                                <option value="">{t("menu")}</option>
                                {menuChoices.map((choice) => (
                                  <option key={choice} value={choice}>
                                    {choice}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={draft.foodMenu}
                                disabled={
                                  !canManageEvents || !s.allocationUnlocked
                                }
                                onChange={(e) =>
                                  updateAllocationDraft(ev.id, ev, {
                                    foodMenu: e.target.value,
                                  })
                                }
                                placeholder={t("menu")}
                                className={allocFieldClass}
                                style={inputStyle}
                              />
                            )}
                          </label>

                          <label className={allocLabelClass}>
                            <span className={allocLabelTextClass}>
                              {t("staff")}
                            </span>
                            <input
                              type="number"
                              min="1"
                              value={draft.staffCount}
                              disabled={
                                !canManageEvents || !s.allocationUnlocked
                              }
                              onChange={(e) =>
                                updateAllocationDraft(ev.id, ev, {
                                  staffCount: e.target.value,
                                })
                              }
                              placeholder={t("staff")}
                              className={allocFieldClass}
                              style={inputStyle}
                            />
                          </label>
                        </div>

                        <div className="space-y-1.5 min-w-0">
                          <span className={allocLabelTextClass}>
                            {t("assets")} &amp; {t("allocatedQty")}
                          </span>
                          {allAssetOptions.length === 0 ? (
                            <p className="text-[11px] opacity-65">
                              {t("noAssets")}
                            </p>
                          ) : (
                            <div
                              className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-lg border p-2.5"
                              style={{
                                borderColor: "var(--gk-border)",
                                backgroundColor: "var(--gk-white)",
                              }}
                            >
                              {allAssetOptions.map((assetOpt) => {
                                const isChecked =
                                  Object.prototype.hasOwnProperty.call(
                                    draft.assetQuantities,
                                    assetOpt.name
                                  );
                                const maxAvail = assetOpt.quantityAvailable;
                                const outOfStock =
                                  maxAvail != null && maxAvail <= 0 && !isChecked;
                                const qtyVal =
                                  draft.assetQuantities[assetOpt.name] ?? 1;

                                return (
                                  <div
                                    key={assetOpt.name}
                                    className="flex items-center justify-between gap-2 rounded-md border px-2 py-1.5 min-w-0"
                                    style={{
                                      borderColor: isChecked
                                        ? "var(--gk-red)"
                                        : "var(--gk-border)",
                                      backgroundColor: "var(--gk-surface)",
                                    }}
                                  >
                                    <label className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium cursor-pointer min-w-0">
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        disabled={
                                          !canManageEvents ||
                                          !s.allocationUnlocked ||
                                          outOfStock
                                        }
                                        onChange={() =>
                                          toggleAsset(ev, assetOpt)
                                        }
                                        className="h-3.5 w-3.5 shrink-0"
                                        style={{ accentColor: "var(--gk-red)" }}
                                      />
                                      <span className="truncate font-semibold">
                                        {assetOpt.name}
                                      </span>
                                      {maxAvail != null && (
                                        <span className="text-[10px] opacity-65 shrink-0 tabular-nums">
                                          ({maxAvail} {t("available")})
                                        </span>
                                      )}
                                    </label>

                                    {isChecked && (
                                      <label className="inline-flex items-center gap-1 text-[11px] font-bold shrink-0">
                                        <span className="opacity-70">
                                          {t("qty")}
                                        </span>
                                        <input
                                          type="number"
                                          min="1"
                                          max={
                                            maxAvail != null && maxAvail > 0
                                              ? maxAvail
                                              : undefined
                                          }
                                          value={qtyVal}
                                          disabled={
                                            !canManageEvents ||
                                            !s.allocationUnlocked
                                          }
                                          onChange={(e) =>
                                            setAssetQuantity(
                                              ev,
                                              assetOpt,
                                              e.target.value
                                            )
                                          }
                                          aria-label={`${assetOpt.name} ${t(
                                            "allocatedQty"
                                          )}`}
                                          className="w-16 sm:w-20 rounded border px-1.5 py-1 text-right text-[11px] sm:text-xs tabular-nums outline-none"
                                          style={inputStyle}
                                          required
                                        />
                                      </label>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className={allocLabelTextClass}>
                              {t("products")}
                            </span>
                            <button
                              type="button"
                              disabled={
                                !canManageEvents || !s.allocationUnlocked
                              }
                              onClick={() => addProductRow(ev)}
                              className="gk-btn gk-btn-white text-[10px] sm:text-xs py-1 px-2.5"
                            >
                              {t("addRow")}
                            </button>
                          </div>

                          <div className="space-y-2">
                            {draft.products.map((row, idx) => {
                              const rowSubtotal =
                                (Number(row.quantity || 0) || 0) *
                                (Number(row.unit_price || 0) || 0);
                              return (
                                <div
                                  key={idx}
                                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end rounded-lg border p-2"
                                  style={{
                                    borderColor: "var(--gk-border)",
                                    backgroundColor: "var(--gk-white)",
                                  }}
                                >
                                  <label className="sm:col-span-5 space-y-1 min-w-0">
                                    <span className={allocLabelTextClass}>
                                      {t("product")}
                                    </span>
                                    <input
                                      type="text"
                                      value={row.product_name}
                                      disabled={
                                        !canManageEvents || !s.allocationUnlocked
                                      }
                                      onChange={(e) =>
                                        updateProductRow(
                                          ev,
                                          idx,
                                          "product_name",
                                          e.target.value
                                        )
                                      }
                                      placeholder={t("product")}
                                      className={allocFieldClass}
                                      style={inputStyle}
                                    />
                                  </label>

                                  <label className="sm:col-span-2 space-y-1 min-w-0">
                                    <span className={allocLabelTextClass}>
                                      {t("qty")}
                                    </span>
                                    <input
                                      type="number"
                                      min="1"
                                      value={row.quantity}
                                      disabled={
                                        !canManageEvents || !s.allocationUnlocked
                                      }
                                      onChange={(e) =>
                                        updateProductRow(
                                          ev,
                                          idx,
                                          "quantity",
                                          e.target.value
                                        )
                                      }
                                      className={allocFieldClass}
                                      style={inputStyle}
                                    />
                                  </label>

                                  <label className="sm:col-span-3 space-y-1 min-w-0">
                                    <span className={allocLabelTextClass}>
                                      {t("unitPrice")}
                                    </span>
                                    <input
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      value={row.unit_price}
                                      disabled={
                                        !canManageEvents || !s.allocationUnlocked
                                      }
                                      onChange={(e) =>
                                        updateProductRow(
                                          ev,
                                          idx,
                                          "unit_price",
                                          e.target.value
                                        )
                                      }
                                      className={allocFieldClass}
                                      style={inputStyle}
                                    />
                                  </label>

                                  <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                                    <span className="text-[11px] font-bold tabular-nums">
                                      {formatKes(rowSubtotal)}
                                    </span>
                                    <button
                                      type="button"
                                      disabled={
                                        !canManageEvents ||
                                        !s.allocationUnlocked ||
                                        draft.products.length <= 1
                                      }
                                      onClick={() => removeProductRow(ev, idx)}
                                      className="gk-btn gk-btn-white text-[10px] py-1 px-2"
                                    >
                                      {t("remove")}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex justify-end text-xs font-bold tabular-nums">
                            <span>
                              {t("productsTotal")}:{" "}
                              <strong>{formatKes(productsSubtotal)}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: "var(--gk-border)" }}>
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="file"
                              accept=".csv,.pdf,.doc,.docx,.xls,.xlsx"
                              disabled={
                                !canManageEvents || !s.allocationUnlocked
                              }
                              onChange={(e) =>
                                setDocumentsByEvent((prev) => ({
                                  ...prev,
                                  [ev.id]: e.target.files?.[0] || null,
                                }))
                              }
                              className="text-[11px]"
                            />
                            <button
                              type="button"
                              disabled={
                                !canManageEvents ||
                                !s.allocationUnlocked ||
                                busyKey === `doc-${ev.id}`
                              }
                              onClick={() =>
                                handleDocumentUpload(ev, s.allocationUnlocked)
                              }
                              className="gk-btn gk-btn-white text-[10px] sm:text-xs py-1.5 px-2.5"
                            >
                              {busyKey === `doc-${ev.id}`
                                ? t("sending")
                                : t("uploadDocBtn")}
                            </button>
                          </div>

                          {canManageEvents && (
                            <button
                              type="submit"
                              disabled={
                                !s.allocationUnlocked ||
                                busyKey === `alloc-${ev.id}`
                              }
                              className="gk-btn gk-btn-red text-[11px] sm:text-xs py-1.5 px-3.5"
                            >
                              {busyKey === `alloc-${ev.id}`
                                ? t("saving")
                                : t("save")}
                            </button>
                          )}
                        </div>
                      </form>
                    </div>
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