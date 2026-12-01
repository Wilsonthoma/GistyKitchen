import { Suspense, useState } from "react";
import ThemeToggle from "../shared/ThemeToggle";
import LoadingSpinner from "../shared/LoadingSpinner";
import SummaryCards from "./SummaryCards";
import CreateEventForm from "./CreateEventForm";
import EventsAndInstallments from "./EventsAndInstallments";
import InquiriesView from "./InquiriesView";
import CatalogManagerView from "./CatalogManagerView";
import AnalyticsView from "./AnalyticsView";
import UsersView from "./UsersView";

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
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");

  const safeInquiries = Array.isArray(inquiries) ? inquiries : [];
  const newInquiriesCount = safeInquiries.filter(
    (item) => item.status === "new"
  ).length;

  const navItems = [
    { key: "dashboard", label: "Events & Payments", visible: true },
    {
      key: "inquiries",
      label: "Inquiries",
      badge: newInquiriesCount > 0 ? newInquiriesCount : null,
      visible: true,
    },
    { key: "catalog", label: "Catalog & Gallery", visible: canManageEvents },
    { key: "analytics", label: "Analytics", visible: canManageEvents },
    { key: "users", label: "Users & Roles", visible: canManageEvents },
  ].filter((item) => item.visible);

  const currentTab =
    navItems.find((item) => item.key === activeTab) || navItems[0];

  const roleText =
    Array.isArray(user?.roles) && user.roles.length > 0
      ? user.roles.join(", ")
      : user?.is_superuser
      ? "Superuser"
      : "Admin";

  return (
    <div className="gk-page min-h-screen flex flex-col">
      <header
        className="sticky top-0 z-30 border-b px-4 sm:px-6 py-3 flex items-center justify-between gap-3"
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
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loadingData}
            className="gk-btn gk-btn-white text-xs py-1.5 px-3"
          >
            {loadingData ? "Syncing..." : "Refresh"}
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={onLogout}
            className="gk-btn gk-btn-red text-xs py-1.5 px-3"
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {sidebarOpen && (
          <aside
            aria-label="Admin sections"
            className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r p-3.5 flex flex-col justify-between gap-6"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = item.key === currentTab.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.key);
                      if (window.innerWidth < 768) {
                        setSidebarOpen(false);
                      }
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-left text-xs font-bold transition-colors"
                    style={{
                      backgroundColor: active
                        ? "var(--gk-red)"
                        : "transparent",
                      color: active
                        ? "var(--gk-white)"
                        : "var(--gk-text-body)",
                    }}
                  >
                    <span>{item.label}</span>
                    {item.badge != null && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums"
                        style={{
                          backgroundColor: active
                            ? "var(--gk-white)"
                            : "var(--gk-red-soft)",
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

            <div
              className="rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-2"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border)",
              }}
            >
              <span className="text-xs font-extrabold truncate">
                {user?.username}
              </span>
              <span className="gk-badge-black shrink-0">{roleText}</span>
            </div>
          </aside>
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div
              className="pb-3 border-b flex items-center justify-between gap-2"
              style={{ borderColor: "var(--gk-border)" }}
            >
              <h2 className="text-xl sm:text-2xl font-extrabold">
                {currentTab.label}
              </h2>
            </div>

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
            ) : (
              <Suspense fallback={<LoadingSpinner label="Loading view..." />}>
                {activeTab === "inquiries" ? (
                  <InquiriesView
                    inquiries={safeInquiries}
                    canManageEvents={canManageEvents}
                    onInquiriesChanged={onWorkspaceChanged}
                  />
                ) : activeTab === "catalog" && canManageEvents ? (
                  <CatalogManagerView />
                ) : activeTab === "analytics" && canManageEvents ? (
                  <AnalyticsView analytics={analytics} />
                ) : activeTab === "users" && canManageEvents ? (
                  <UsersView
                    users={users}
                    currentUser={user}
                    onUsersChanged={onWorkspaceChanged}
                  />
                ) : (
                  <div className="space-y-6">
                    <SummaryCards summary={summary} />
                    {canManageEvents && (
                      <CreateEventForm onCreated={onWorkspaceChanged} />
                    )}
                    <EventsAndInstallments
                      events={events}
                      canManageEvents={canManageEvents}
                      onActionComplete={onWorkspaceChanged}
                    />
                  </div>
                )}
              </Suspense>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}