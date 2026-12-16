import { Suspense, useEffect, useState } from "react";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";
import ThemeToggle from "../shared/ThemeToggle";
import LoadingSpinner from "../shared/LoadingSpinner";
import SummaryCards from "./SummaryCards";
import CreateEventForm from "./CreateEventForm";
import InitialPaymentForm from "./InitialPaymentForm";
import EventsAndInstallments from "./EventsAndInstallments";
import InquiriesView from "./InquiriesView";
import CompanyAssetsPanel from "./CompanyAssetsPanel";
import CatalogManagerView from "./CatalogManagerView";
import AnalyticsView from "./AnalyticsView";
import UsersView from "./UsersView";
import SettingsView from "./SettingsView";
import { formatKes, formatShortDate } from "../../utils/formatters";

const SERVICE_LABELS = {
  "weddings-receptions": "Weddings & Receptions",
  "corporate-conferences": "Corporate Conferences",
  "graduations-family-gatherings": "Graduations & Family Gatherings",
  "private-parties-milestones": "Private Parties & Milestones",
  "tea-breaks-refreshments": "Tea Breaks & Refreshments",
  "buffet-live-stations": "Buffet & Live Stations",
  "custom-dietary-menus": "Custom Dietary Menus",
  "onsite-crew-cleanup": "Onsite Crew & Cleanup",
};

const TAB_STORAGE_KEY = "gk_admin_active_tab";

function readInitialTab(validKeys) {
  try {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("tab");
      if (fromUrl && validKeys.includes(fromUrl)) return fromUrl;
    }
    const stored = sessionStorage.getItem(TAB_STORAGE_KEY);
    if (stored && validKeys.includes(stored)) return stored;
  } catch {
    // ignore
  }
  return "dashboard";
}

function persistTab(tabKey) {
  try {
    sessionStorage.setItem(TAB_STORAGE_KEY, tabKey);
    const url = new URL(window.location.href);
    if (tabKey === "dashboard") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", tabKey);
    }
    window.history.replaceState({}, "", url.toString());
  } catch {
    // ignore
  }
}

function MenuDrawerIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="15" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseDrawerIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function NavIcon({ name }) {
  const props = {
    "aria-hidden": "true",
    viewBox: "0 0 24 24",
    className: "w-4 h-4 shrink-0",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "events":
    case "installments":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "inquiries":
      return (
        <svg {...props}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "assets":
      return (
        <svg {...props}>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      );
    case "catalog":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      );
    case "analytics":
      return (
        <svg {...props}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "users":
      return (
        <svg {...props}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
}

/**
 * Sidebar content:
 *  - top area (logo + hamburger on mobile, nav list) takes available space, scrolls internally if needed
 *  - bottom Sign Out button is always pinned and never pushed off-screen
 */
function SidebarContent({
  navItems,
  activeKey,
  canManageEvents,
  onSelect,
  onLogout,
  mobileExpanded,
  onToggleMobileDrawer,
}) {
  return (
    <div className="flex flex-col justify-between h-full min-h-0 gap-3">
      {/* Top: logo + hamburger + nav list. Flexes to fill, scrolls ONLY this block if it overflows */}
      <div className="flex-1 min-h-0 flex flex-col gap-2.5">
        <div
          className={`md:hidden flex items-center pb-1 shrink-0 ${
            mobileExpanded ? "justify-between" : "justify-end"
          }`}
        >
          {mobileExpanded && (
            <img
              src={logo}
              alt="Logo"
              className="h-7 w-auto max-w-[120px] object-contain shrink-0"
            />
          )}
          <button
            type="button"
            onClick={onToggleMobileDrawer}
            aria-label={
              mobileExpanded
                ? "Collapse navigation drawer"
                : "Expand navigation drawer"
            }
            aria-expanded={mobileExpanded}
            className="p-1.5 rounded-lg border hover:opacity-80 shrink-0 cursor-pointer"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-surface)",
              color: "var(--gk-text-body)",
            }}
          >
            {mobileExpanded ? <CloseDrawerIcon /> : <MenuDrawerIcon />}
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto space-y-1 pr-0.5">
          {navItems.map((item) => {
            const active = item.key === activeKey;
            const locked = item.requiresManage && !canManageEvents;

            return (
              <button
                key={item.key}
                type="button"
                title={item.label}
                onClick={() => onSelect(item.key)}
                className={`w-full flex items-center rounded-lg py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                  mobileExpanded
                    ? "justify-between gap-2 px-3"
                    : "justify-center md:justify-between px-1.5 md:px-3.5 gap-2"
                }`}
                style={{
                  backgroundColor: active ? "var(--gk-red)" : "transparent",
                  color: active ? "#ffffff" : "var(--gk-text-body)",
                  opacity: locked && !active ? 0.65 : 1,
                }}
              >
                <span className="relative flex items-center gap-2 min-w-0">
                  <NavIcon name={item.key} />
                  <span
                    className={`truncate ${
                      mobileExpanded ? "inline" : "hidden md:inline"
                    }`}
                  >
                    {item.label}
                  </span>
                  {!mobileExpanded && item.badge != null && (
                    <span
                      className="md:hidden absolute -top-1 -right-1 w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: active ? "#ffffff" : "var(--gk-red)",
                      }}
                    />
                  )}
                </span>

                {item.badge != null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums shrink-0 ${
                      mobileExpanded ? "inline-flex" : "hidden md:inline-flex"
                    }`}
                    style={{
                      backgroundColor: active ? "#ffffff" : "var(--gk-red-soft)",
                      color: "var(--gk-red)",
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Sign Out — always visible, never scrolls away */}
      <div className="shrink-0 pt-1 border-t" style={{ borderColor: "var(--gk-border)" }}>
        <button
          type="button"
          title="Sign Out"
          onClick={onLogout}
          className={`gk-btn gk-btn-red w-full flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg cursor-pointer ${
            mobileExpanded ? "px-3" : "px-1.5 md:px-3.5"
          }`}
        >
          <LogoutIcon />
          <span className={mobileExpanded ? "inline" : "hidden md:inline"}>
            Sign Out
          </span>
        </button>
      </div>
    </div>
  );
}

function DashboardOverview({
  summary,
  events,
  inquiries,
  canManageEvents,
  onNavigate,
}) {
  const safeEvents = Array.isArray(events) ? events : [];
  const safeInquiries = Array.isArray(inquiries) ? inquiries : [];

  const recentEvents = safeEvents.slice(0, 4);
  const recentInquiries = safeInquiries.slice(0, 4);
  const pendingEventsCount = safeEvents.filter(
    (ev) => Number(ev.balance_due ?? 0) > 0
  ).length;
  const newInquiriesCount = safeInquiries.filter(
    (inq) => inq.status === "new"
  ).length;
  const customConsultationsCount = safeInquiries.filter(
    (inq) =>
      inq.custom_menu_requested ||
      String(inq.message || "").includes("[CUSTOM MENU CONSULTATION]")
  ).length;

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <SummaryCards summary={summary} />

      <section
        className="gk-card border p-3 sm:p-5 flex flex-row flex-wrap items-center justify-between gap-2.5 sm:gap-4 min-w-0"
        style={{
          backgroundColor: "var(--gk-white)",
          borderColor: "var(--gk-border)",
        }}
      >
        <div className="space-y-0.5 min-w-0 flex-1">
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider">
            Operations Overview
          </h3>
          <p className="gk-muted-text break-words">
            {safeEvents.length} active{" "}
            {safeEvents.length === 1 ? "event" : "events"} ({pendingEventsCount}{" "}
            with balance due) &bull; {newInquiriesCount} new{" "}
            {newInquiriesCount === 1 ? "inquiry" : "inquiries"} &bull;{" "}
            {customConsultationsCount} custom menu{" "}
            {customConsultationsCount === 1 ? "consultation" : "consultations"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate("events")}
            className="gk-btn gk-btn-red"
          >
            {canManageEvents ? "Create Event" : "View Events"}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("installments")}
            className="gk-btn gk-btn-black"
          >
            Payments
          </button>
          <button
            type="button"
            onClick={() => onNavigate("inquiries")}
            className="gk-btn gk-btn-white"
          >
            Review Inquiries
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3.5 sm:gap-6 min-w-0">
        <section
          className="gk-card border p-3 sm:p-5 space-y-3 sm:space-y-4 min-w-0"
          style={{
            backgroundColor: "var(--gk-white)",
            borderColor: "var(--gk-border)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <h3>Upcoming &amp; Recent Events</h3>
            <button
              type="button"
              onClick={() => onNavigate("installments")}
              className="text-[11px] sm:text-xs font-extrabold underline shrink-0 cursor-pointer"
              style={{ color: "var(--gk-red)" }}
            >
              View all
            </button>
          </div>

          {recentEvents.length === 0 ? (
            <div
              className="rounded-xl border border-dashed p-4 sm:p-6 text-center text-xs gk-muted-text"
              style={{ borderColor: "var(--gk-border)" }}
            >
              No events scheduled yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 min-w-0">
              {recentEvents.map((ev) => {
                const quoted = Number(ev.total_quote || 0);
                const paid = Number(ev.amount_paid ?? ev.total_paid ?? 0);
                const balance = Math.max(
                  0,
                  Number(ev.balance_due ?? quoted - paid)
                );
                const serviceKey = ev.service_slug || ev.event_type || "";
                const serviceLabel =
                  SERVICE_LABELS[serviceKey] ||
                  String(serviceKey || "")
                    .replace(/[-_]/g, " ")
                    .replace(/\b\w/g, (letter) => letter.toUpperCase());

                return (
                  <div
                    key={ev.id}
                    className="rounded-lg sm:rounded-xl border p-2 sm:p-3.5 flex items-center justify-between gap-1.5 sm:gap-3 text-[10px] sm:text-xs min-w-0"
                    style={{
                      backgroundColor: "var(--gk-surface)",
                      borderColor: "var(--gk-border)",
                    }}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-extrabold truncate">{ev.event_name}</p>
                      <p className="gk-muted-text truncate">
                        {ev.client_name}
                        {serviceLabel ? ` • ${serviceLabel}` : ""} &bull;{" "}
                        {formatShortDate(ev.event_date)}
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="font-extrabold">{formatKes(quoted)}</p>
                      <p
                        className="font-bold"
                        style={{
                          color:
                            balance > 0 ? "var(--gk-red)" : "var(--gk-text-body)",
                        }}
                      >
                        {balance > 0 ? `Due: ${formatKes(balance)}` : "Settled"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section
          className="gk-card border p-3 sm:p-5 space-y-3 sm:space-y-4 min-w-0"
          style={{
            backgroundColor: "var(--gk-white)",
            borderColor: "var(--gk-border)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <h3>Recent Inquiries</h3>
            <button
              type="button"
              onClick={() => onNavigate("inquiries")}
              className="text-[11px] sm:text-xs font-extrabold underline shrink-0 cursor-pointer"
              style={{ color: "var(--gk-red)" }}
            >
              View all
            </button>
          </div>

          {recentInquiries.length === 0 ? (
            <div
              className="rounded-xl border border-dashed p-4 sm:p-6 text-center text-xs gk-muted-text"
              style={{ borderColor: "var(--gk-border)" }}
            >
              No client inquiries yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 min-w-0">
              {recentInquiries.map((inq) => {
                const topic =
                  inq.package_interest ||
                  inq.package_topic ||
                  SERVICE_LABELS[inq.event_type] ||
                  inq.event_type ||
                  "Catering";

                return (
                  <div
                    key={inq.id}
                    className="rounded-lg sm:rounded-xl border p-2 sm:p-3.5 flex items-center justify-between gap-1.5 sm:gap-3 text-[10px] sm:text-xs min-w-0"
                    style={{
                      backgroundColor: "var(--gk-surface)",
                      borderColor: "var(--gk-border)",
                    }}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-extrabold truncate">
                        {inq.full_name ||
                          inq.client_name ||
                          inq.name ||
                          "Client Inquiry"}
                      </p>
                      <p className="gk-muted-text truncate">
                        {topic} &bull;{" "}
                        {formatShortDate(inq.event_date || inq.created_at)}
                      </p>
                    </div>
                    <span
                      className={
                        inq.status === "new" ? "gk-badge-red" : "gk-badge-black"
                      }
                    >
                      {inq.status || "new"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminDashboard({
  user,
  canManageEvents,
  summary,
  analytics,
  events,
  inquiries,
  users,
  loadingData,
  workspaceError,
  onLogout,
  onWorkspaceChanged,
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [activeInitialPayment, setActiveInitialPayment] = useState(null);

  const safeInquiries = Array.isArray(inquiries) ? inquiries : [];
  const newInquiriesCount = safeInquiries.filter(
    (item) => item.status === "new"
  ).length;

  const navItems = [
    { key: "dashboard", label: "Dashboard", requiresManage: false },
    { key: "events", label: "Create Event", requiresManage: false },
    { key: "installments", label: "Payments", requiresManage: false },
    {
      key: "inquiries",
      label: "Inquiries",
      badge: newInquiriesCount > 0 ? newInquiriesCount : null,
      requiresManage: false,
    },
    { key: "assets", label: "Assets", requiresManage: true },
    { key: "catalog", label: "Catalog & Gallery", requiresManage: true },
    { key: "analytics", label: "Analytics", requiresManage: true },
    { key: "users", label: "Users & Roles", requiresManage: true },
    { key: "settings", label: "Settings", requiresManage: false },
  ];
  const validKeys = navItems.map((n) => n.key);

  const [activeTab, setActiveTab] = useState(() => readInitialTab(validKeys));

  useEffect(() => {
    persistTab(activeTab);
  }, [activeTab]);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileDrawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileDrawerOpen]);

  const currentTab =
    navItems.find((item) => item.key === activeTab) || navItems[0];

  const isRestricted = currentTab.requiresManage && !canManageEvents;

  const roleText =
    Array.isArray(user?.roles) && user.roles.length > 0
      ? user.roles.join(", ")
      : user?.is_superuser
      ? "Superuser"
      : "Admin";

  function handleSelectTab(key) {
    setActiveTab(key);
    setMobileDrawerOpen(false);
  }

  async function handleEventCreated(initialPaymentPayload) {
    if (initialPaymentPayload) {
      setActiveInitialPayment(initialPaymentPayload);
    }
    if (onWorkspaceChanged) {
      await onWorkspaceChanged();
    }
  }

  function handleGoToInstallments(paymentPayload) {
    if (paymentPayload) {
      setActiveInitialPayment(paymentPayload);
    }
    setActiveTab("installments");
    setMobileDrawerOpen(false);
  }

  return (
    <div className="gk-page min-h-screen md:h-screen md:overflow-hidden flex flex-col">
      {/* Header stays at top on all screens */}
      <header
        className="sticky top-0 z-30 shrink-0 px-3 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-3"
        style={{
          backgroundColor: "var(--gk-surface)",
          color: "var(--gk-text-body)",
        }}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <img
            src={logo}
            alt="Logo"
            className="h-7 sm:h-10 w-auto max-w-[115px] sm:max-w-[170px] object-contain shrink-0"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <ThemeToggle />

          <div
            aria-label="Admin profile"
            className="flex items-center gap-1.5 rounded-full border px-2 sm:px-3 py-1"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <span className="text-[11px] sm:text-xs font-extrabold">
              {roleText}
            </span>
          </div>
        </div>
      </header>

      {/* Shell: everything below header is bounded to the remaining viewport height */}
      <div className="relative flex-1 flex min-h-0 md:overflow-hidden">
        {mobileDrawerOpen && (
          <div
            aria-hidden="true"
            onClick={() => setMobileDrawerOpen(false)}
            className="md:hidden fixed inset-0 z-30 bg-black/65 backdrop-blur-[2px] transition-opacity"
          />
        )}

        {/* Sidebar — fixed position, never scrolls with page content */}
        <aside
          aria-label="Admin navigation"
          className={`shrink-0 border-r transition-all duration-200 ease-out flex flex-col ${
            mobileDrawerOpen
              ? "fixed inset-y-0 left-0 z-40 w-60 max-w-[80vw] p-3 shadow-xl md:static md:w-60 lg:w-64 md:p-4 md:shadow-none"
              : "fixed top-[49px] bottom-0 left-0 z-20 w-11 p-1.5 md:static md:h-full md:w-60 lg:w-64 md:p-4"
          }`}
          style={{
            backgroundColor: "var(--gk-white)",
            borderColor: "var(--gk-border)",
          }}
        >
          <SidebarContent
            navItems={navItems}
            activeKey={currentTab.key}
            canManageEvents={canManageEvents}
            onSelect={handleSelectTab}
            onLogout={onLogout}
            mobileExpanded={mobileDrawerOpen}
            onToggleMobileDrawer={() => setMobileDrawerOpen((prev) => !prev)}
          />
        </aside>

        {/* Main — scrollable area; offset by sidebar width so it doesn't sit under the fixed rail */}
        <main
          className={`flex-1 min-w-0 overflow-x-hidden p-3 sm:p-6 md:p-8 md:h-full md:overflow-y-auto transition-opacity duration-200 ${
            mobileDrawerOpen
              ? "ml-0 opacity-65 md:opacity-100"
              : "ml-11 md:ml-0 opacity-100"
          }`}
        >
          <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 min-w-0">
            <div className="pb-1 sm:pb-3 flex items-center justify-between gap-2 sm:gap-3">
              <h1>{currentTab.label}</h1>
            </div>

            {workspaceError && (
              <div
                role="alert"
                className="rounded-lg border p-2.5 sm:p-3.5 text-xs sm:text-sm font-bold break-words"
                style={{
                  backgroundColor: "var(--gk-red-soft)",
                  borderColor: "var(--gk-red)",
                  color: "var(--gk-black)",
                }}
              >
                {workspaceError}
              </div>
            )}

            {loadingData ? (
              <LoadingSpinner label="Loading data..." />
            ) : isRestricted ? (
              <div
                className="rounded-xl border p-4 sm:p-6 text-xs sm:text-sm font-bold"
                style={{
                  backgroundColor: "var(--gk-white)",
                  borderColor: "var(--gk-border)",
                }}
              >
                Access restricted for {currentTab.label}.
              </div>
            ) : (
              <Suspense fallback={<LoadingSpinner label="Loading view..." />}>
                {activeTab === "events" ? (
                  <div className="space-y-4 sm:space-y-6 min-w-0">
                    {canManageEvents ? (
                      <CreateEventForm
                        onCreated={handleEventCreated}
                        onGoToInstallments={handleGoToInstallments}
                      />
                    ) : (
                      <div
                        className="gk-card border p-4 sm:p-5 flex items-center justify-between gap-3 text-xs"
                        style={{
                          backgroundColor: "var(--gk-white)",
                          borderColor: "var(--gk-border)",
                        }}
                      >
                        <span className="gk-muted-text">
                          Event creation requires event management permissions.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectTab("installments")}
                          className="gk-btn gk-btn-black shrink-0"
                        >
                          Go to Payments
                        </button>
                      </div>
                    )}
                  </div>
                ) : activeTab === "installments" ? (
                  <div className="space-y-4 sm:space-y-6 min-w-0">
                    {canManageEvents && activeInitialPayment && (
                      <InitialPaymentForm
                        payment={activeInitialPayment}
                        onDismiss={() => setActiveInitialPayment(null)}
                        onPaymentConfirmed={onWorkspaceChanged}
                      />
                    )}
                    <EventsAndInstallments
                      events={events}
                      canManageEvents={canManageEvents}
                      onSelectPayment={setActiveInitialPayment}
                      onActionComplete={onWorkspaceChanged}
                    />
                  </div>
                ) : activeTab === "inquiries" ? (
                  <InquiriesView
                    inquiries={safeInquiries}
                    canManageEvents={canManageEvents}
                    onInquiriesChanged={onWorkspaceChanged}
                  />
                ) : activeTab === "assets" ? (
                  <CompanyAssetsPanel onAssetsChanged={onWorkspaceChanged} />
                ) : activeTab === "catalog" ? (
                  <CatalogManagerView />
                ) : activeTab === "analytics" ? (
                  <AnalyticsView analytics={analytics} />
                ) : activeTab === "users" ? (
                  <UsersView
                    users={users}
                    currentUser={user}
                    onUsersChanged={onWorkspaceChanged}
                  />
                ) : activeTab === "settings" ? (
                  <SettingsView roleText={roleText} />
                ) : (
                  <DashboardOverview
                    summary={summary}
                    events={events}
                    inquiries={safeInquiries}
                    canManageEvents={canManageEvents}
                    onNavigate={handleSelectTab}
                  />
                )}
              </Suspense>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}