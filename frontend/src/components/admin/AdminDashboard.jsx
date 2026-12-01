import { Suspense, useState } from "react";
import {
  ADMIN_NAV_ITEMS,
  DEFAULT_WORKSPACE_SETTINGS,
  WORKSPACE_DEFAULTS,
} from "../../config/adminWorkspaceConfig";
import ThemeToggle from "../shared/ThemeToggle";
import LoadingSpinner from "../shared/LoadingSpinner";
import SummaryCards from "./SummaryCards";
import CreateEventForm from "./CreateEventForm";
import EventsAndInstallments from "./EventsAndInstallments";
import InquiriesView from "./InquiriesView";
import CatalogManagerView from "./CatalogManagerView";
import AnalyticsView from "./AnalyticsView";
import UsersView from "./UsersView";
import SettingsView from "./SettingsView";

function UserIcon() {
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
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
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
  onRefresh,
  onLogout,
  onWorkspaceChanged,
  navItems = ADMIN_NAV_ITEMS,
  initialSettings = null,
  onSaveSettings,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState(navItems[0]?.key || "dashboard");
  const [workspaceSettings, setWorkspaceSettings] = useState(() => ({
    ...DEFAULT_WORKSPACE_SETTINGS,
    ...(initialSettings || {}),
  }));

  const safeInquiries = Array.isArray(inquiries) ? inquiries : [];
  const newInquiriesCount = safeInquiries.filter(
    (item) => item.status === "new"
  ).length;

  const currentTab =
    navItems.find((item) => item.key === activeTab) || navItems[0];

  const isRestricted = currentTab?.requiresManage && !canManageEvents;

  const roleText =
    Array.isArray(user?.roles) && user.roles.length > 0
      ? user.roles.join(", ")
      : user?.is_superuser
      ? "Superuser"
      : WORKSPACE_DEFAULTS.defaultRoleLabel;

  function handleSelectTab(key) {
    setActiveTab(key);
    const shouldCollapse =
      workspaceSettings.collapseSidebarOnMobile ??
      DEFAULT_WORKSPACE_SETTINGS.collapseSidebarOnMobile;
    if (shouldCollapse && window.innerWidth < WORKSPACE_DEFAULTS.mobileBreakpointPx) {
      setSidebarOpen(false);
    }
  }

  async function handlePersistSettings(nextSettings) {
    setWorkspaceSettings(nextSettings);
    if (typeof onSaveSettings === "function") {
      await onSaveSettings(nextSettings);
    }
  }

  return (
    <div className="gk-page min-h-screen md:h-screen md:overflow-hidden flex flex-col">
      <header
        className="sticky top-0 z-30 shrink-0 border-b px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3"
        style={{
          backgroundColor: "var(--gk-surface)",
          color: "var(--gk-text-body)",
          borderColor: "var(--gk-border)",
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label="Toggle navigation"
            className="gk-btn gk-btn-black text-xs py-1.5 px-3 shrink-0"
          >
            {sidebarOpen ? "Close" : "Menu"}
          </button>
          <span className="text-xs sm:text-sm font-extrabold truncate">
            {currentTab?.label}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loadingData}
            className="gk-btn gk-btn-white text-xs py-1.5 px-3"
          >
            {loadingData ? "Syncing..." : "Refresh"}
          </button>

          <ThemeToggle />

          <div
            aria-label="Admin profile"
            className="flex items-center gap-1.5 rounded-full border px-3 py-1.5"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <UserIcon />
            <span className="text-xs font-extrabold">Admin</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row min-h-0 md:overflow-hidden">
        {sidebarOpen && (
          <aside
            aria-label="Admin navigation"
            className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r p-3.5 flex flex-col justify-between gap-6 md:h-full md:overflow-y-auto"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = item.key === currentTab?.key;
                const locked = item.requiresManage && !canManageEvents;
                const badgeCount =
                  item.key === "inquiries" && newInquiriesCount > 0
                    ? newInquiriesCount
                    : null;

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectTab(item.key)}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-left text-xs font-bold transition-colors"
                    style={{
                      backgroundColor: active
                        ? "var(--gk-red)"
                        : "transparent",
                      color: active
                        ? "var(--gk-white)"
                        : "var(--gk-text-body)",
                      opacity: locked && !active ? 0.65 : 1,
                    }}
                  >
                    <span className="truncate">{item.label}</span>
                    {badgeCount != null && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums shrink-0"
                        style={{
                          backgroundColor: active
                            ? "var(--gk-white)"
                            : "var(--gk-red-soft)",
                          color: "var(--gk-red)",
                        }}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div
              className="pt-3 border-t"
              style={{ borderColor: "var(--gk-border)" }}
            >
              <button
                type="button"
                onClick={onLogout}
                className="gk-btn gk-btn-red w-full flex items-center justify-center gap-2 text-xs py-2.5 px-3.5 rounded-lg"
              >
                <LogoutIcon />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6 md:h-full md:overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {workspaceError && (
              <div
                role="alert"
                className="rounded-lg border p-3.5 text-sm font-bold"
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
                className="rounded-xl border p-6 text-sm font-bold"
                style={{
                  backgroundColor: "var(--gk-white)",
                  borderColor: "var(--gk-border)",
                }}
              >
                Access restricted for {currentTab?.label}.
              </div>
            ) : (
              <Suspense fallback={<LoadingSpinner label="Loading view..." />}>
                {activeTab === "events" ? (
                  <div className="space-y-6">
                    {canManageEvents && (
                      <CreateEventForm onCreated={onWorkspaceChanged} />
                    )}
                    <EventsAndInstallments
                      events={events}
                      canManageEvents={canManageEvents}
                      onActionComplete={onWorkspaceChanged}
                    />
                  </div>
                ) : activeTab === "inquiries" ? (
                  <InquiriesView
                    inquiries={safeInquiries}
                    canManageEvents={canManageEvents}
                    onInquiriesChanged={onWorkspaceChanged}
                  />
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
                  <SettingsView
                    roleText={roleText}
                    initialSettings={workspaceSettings}
                    onSettingsChange={setWorkspaceSettings}
                    onSaveSettings={handlePersistSettings}
                  />
                ) : (
                  <SummaryCards summary={summary} />
                )}
              </Suspense>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}