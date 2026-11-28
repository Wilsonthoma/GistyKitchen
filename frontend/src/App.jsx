import { useCallback, useEffect, useState } from "react";
import { authApi, cateringApi } from "./api/client";
import LoginView from "./components/LoginView";
import SummaryCards from "./components/SummaryCards";
import CreateEventForm from "./components/CreateEventForm";
import EventsAndInstallments from "./components/EventsAndInstallments";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [summary, setSummary] = useState(null);
  const [events, setEvents] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  const canManageEvents = Boolean(
    user && (user.is_superuser || (Array.isArray(user.roles) && user.roles.includes("Admin")))
  );

  const loadWorkspace = useCallback(async () => {
    setLoadingData(true);
    try {
      const [sumData, eventsData] = await Promise.all([
        cateringApi.dashboardSummary(),
        cateringApi.listEvents(),
      ]);
      setSummary(sumData);
      setEvents(Array.isArray(eventsData) ? eventsData : eventsData.results || []);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await authApi.me();
        if (active) {
          setUser(me);
          await loadWorkspace();
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  async function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    await loadWorkspace();
  }

  async function handleLogout() {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setSummary(null);
      setEvents([]);
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-stone-600">
        Checking GistyKitchen session...
      </div>
    );
  }

  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="bg-emerald-950 text-white px-6 py-4 shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              GistyKitchen &bull; KES &bull; Africa/Nairobi
            </p>
            <h1 className="text-xl font-bold mt-0.5">
              Catering Payment Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-stone-100">
              {user.username} ({(user.roles || []).join(", ") || "Staff"})
            </span>
            <button
              type="button"
              onClick={loadWorkspace}
              disabled={loadingData}
              className="rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-60 px-3 py-1.5 text-xs font-medium transition cursor-pointer"
            >
              {loadingData ? "Refreshing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <SummaryCards summary={summary} />
        {canManageEvents && <CreateEventForm onCreated={loadWorkspace} />}
        <EventsAndInstallments
          events={events}
          canManageEvents={canManageEvents}
          onActionComplete={loadWorkspace}
        />
      </main>
    </div>
  );
}