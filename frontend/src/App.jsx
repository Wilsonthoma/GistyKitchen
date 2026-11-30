import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import "./styles/theme.css";
import { ThemeProvider } from "./context/ThemeContext";
import { PublicLanguageProvider } from "./context/PublicLanguageContext";
import { authApi, cateringApi, usersApi } from "./api/client";
import ThemeToggle from "./components/shared/ThemeToggle";
import LoadingSpinner from "./components/shared/LoadingSpinner";
import LoginView from "./components/shared/LoginView";
import SummaryCards from "./components/admin/SummaryCards";
import CreateEventForm from "./components/admin/CreateEventForm";
import EventsAndInstallments from "./components/admin/EventsAndInstallments";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

const HomePage = lazy(() => import("./components/public/HomePage"));
const AboutPage = lazy(() => import("./components/public/AboutPage"));
const ServicesPage = lazy(() => import("./components/public/ServicesPage"));
const MenusPage = lazy(() => import("./components/public/MenusPage"));
const GalleryPage = lazy(() => import("./components/public/GalleryPage"));
const PricingPage = lazy(() => import("./components/public/PricingPage"));
const FaqPage = lazy(() => import("./components/public/FaqPage"));
const BlogPage = lazy(() => import("./components/public/BlogPage"));
const TestimonialsPage = lazy(() => import("./components/public/TestimonialsPage"));
const ContactPage = lazy(() => import("./components/public/ContactPage"));

const InquiriesView = lazy(() => import("./components/admin/InquiriesView"));
const AnalyticsView = lazy(() => import("./components/admin/AnalyticsView"));
const UsersView = lazy(() => import("./components/admin/UsersView"));
const CatalogManagerView = lazy(() => import("./components/admin/CatalogManagerView"));

function isAdminAccount(currentUser) {
  return Boolean(
    currentUser &&
      (currentUser.is_superuser ||
        (Array.isArray(currentUser.roles) &&
          currentUser.roles.includes("Admin")))
  );
}

function GistyKitchenApp() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [mode, setMode] = useState("public");
  const [publicPage, setPublicPage] = useState("home");
  const [selectedPackage, setSelectedPackage] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");

  const canManageEvents = isAdminAccount(user);

  const loadWorkspace = useCallback(async (isAdmin = false) => {
    setLoadingData(true);
    setWorkspaceError("");
    try {
      const requests = [
        cateringApi.dashboardSummary(),
        cateringApi.listEvents(),
        cateringApi.listInquiries(),
      ];
      if (isAdmin) {
        requests.push(usersApi.list());
        requests.push(cateringApi.analytics());
      }
      const results = await Promise.all(requests);
      setSummary(results[0] ?? null);
      setEvents(
        Array.isArray(results[1]) ? results[1] : results[1]?.results || []
      );
      setInquiries(
        Array.isArray(results[2]) ? results[2] : results[2]?.results || []
      );
      if (isAdmin) {
        setUsers(
          Array.isArray(results[3]) ? results[3] : results[3]?.results || []
        );
        setAnalytics(results[4] ?? null);
      }
    } catch (err) {
      setWorkspaceError(
        err?.message || "Failed to load portal workspace data."
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await authApi.me();
        if (active && me) {
          setUser(me);
          await loadWorkspace(isAdminAccount(me));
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

  useEffect(() => {
    const syncHashPortal = () => {
      const hash = window.location.hash;
      if (hash === "#/portal" || hash === "#portal") {
        if (user) {
          setShowLogin(false);
          setMode("portal");
        } else {
          setShowLogin(true);
        }
      }
    };
    syncHashPortal();
    window.addEventListener("hashchange", syncHashPortal);
    return () => window.removeEventListener("hashchange", syncHashPortal);
  }, [user]);

  async function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    setShowLogin(false);
    setMode("portal");
    setActiveTab("dashboard");
    if (window.location.hash === "#/portal" || window.location.hash === "#portal") {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    await loadWorkspace(isAdminAccount(loggedInUser));
  }

  async function handleLogout() {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setShowLogin(false);
      setMode("public");
      setActiveTab("dashboard");
      setSummary(null);
      setAnalytics(null);
      setEvents([]);
      setInquiries([]);
      setUsers([]);
      setWorkspaceError("");
    }
  }

  function handleSelectPublicPage(page) {
    setMode("public");
    setShowLogin(false);
    setPublicPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBookPackage(pkgName) {
    setSelectedPackage(pkgName);
    setMode("public");
    setShowLogin(false);
    setPublicPage("contact");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleOpenPortal() {
    if (user) {
      setShowLogin(false);
      setMode("portal");
      if (!summary && events.length === 0) {
        await loadWorkspace(isAdminAccount(user));
      }
    } else {
      setShowLogin(true);
    }
  }

  if (checkingAuth) {
    return <LoadingSpinner fullscreen label="Loading GistyKitchen..." />;
  }

  if (showLogin && !user) {
    return (
      <div className="gk-page">
        <div className="max-w-6xl mx-auto px-6 pt-6 flex justify-end">
          <ThemeToggle />
        </div>
        <LoginView onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  if (mode === "portal" && user) {
    const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;

    return (
      <div className="gk-page">
        <header
          className="px-6 py-4 border-b"
          style={{
            backgroundColor: "var(--gk-surface)",
            color: "var(--gk-text-body)",
            borderColor: "var(--gk-border)",
          }}
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="gk-badge-red">
                GistyKitchen &bull; KES &bull; Africa/Nairobi
              </span>
              <h1
                className="text-2xl mt-1"
                style={{
                  fontFamily: "var(--gk-font-heading)",
                }}
              >
                Catering Payment Management
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ThemeToggle />

              <button
                type="button"
                onClick={() => setMode("public")}
                className="gk-btn gk-btn-white text-xs"
              >
                Public Site
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className={`gk-btn text-xs ${
                  activeTab === "dashboard" ? "gk-btn-red" : "gk-btn-white"
                }`}
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("inquiries")}
                className={`gk-btn text-xs ${
                  activeTab === "inquiries" ? "gk-btn-red" : "gk-btn-white"
                }`}
              >
                Inquiries{newInquiriesCount > 0 ? ` (${newInquiriesCount})` : ""}
              </button>

              {canManageEvents && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab("catalog")}
                    className={`gk-btn text-xs ${
                      activeTab === "catalog" ? "gk-btn-red" : "gk-btn-white"
                    }`}
                  >
                    Catalog &amp; Gallery
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("analytics")}
                    className={`gk-btn text-xs ${
                      activeTab === "analytics" ? "gk-btn-red" : "gk-btn-white"
                    }`}
                  >
                    Analytics
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("users")}
                    className={`gk-btn text-xs ${
                      activeTab === "users" ? "gk-btn-red" : "gk-btn-white"
                    }`}
                  >
                    Users
                  </button>
                </>
              )}

              <span className="gk-badge-red">
                {user.username} ({(user.roles || []).join(", ") || "Staff"})
              </span>

              <button
                type="button"
                onClick={() => loadWorkspace(canManageEvents)}
                disabled={loadingData}
                className="gk-btn gk-btn-white text-xs"
              >
                {loadingData ? "Refreshing..." : "Refresh"}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="gk-btn gk-btn-red text-xs"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto p-6 space-y-6">
          {workspaceError && (
            <div
              role="alert"
              className="rounded-lg border p-4 text-sm font-bold"
              style={{
                backgroundColor: "var(--gk-red-soft)",
                borderColor: "var(--gk-red)",
                color: "var(--gk-red)",
              }}
            >
              {workspaceError}
            </div>
          )}

          {loadingData ? (
            <LoadingSpinner label="Syncing workspace data..." />
          ) : (
            <Suspense fallback={<LoadingSpinner label="Loading workspace view..." />}>
              {activeTab === "inquiries" ? (
                <InquiriesView
                  inquiries={inquiries}
                  canManageEvents={canManageEvents}
                  onInquiriesChanged={() => loadWorkspace(canManageEvents)}
                />
              ) : activeTab === "catalog" && canManageEvents ? (
                <CatalogManagerView />
              ) : activeTab === "analytics" && canManageEvents ? (
                <AnalyticsView analytics={analytics} />
              ) : activeTab === "users" && canManageEvents ? (
                <UsersView
                  users={users}
                  currentUser={user}
                  onUsersChanged={() => loadWorkspace(true)}
                />
              ) : (
                <>
                  <SummaryCards summary={summary} />
                  {canManageEvents && (
                    <CreateEventForm
                      onCreated={() => loadWorkspace(canManageEvents)}
                    />
                  )}
                  <EventsAndInstallments
                    events={events}
                    canManageEvents={canManageEvents}
                    onActionComplete={() => loadWorkspace(canManageEvents)}
                  />
                </>
              )}
            </Suspense>
          )}
        </main>
      </div>
    );
  }

  return (
    <PublicLanguageProvider>
      <div className="gk-page flex flex-col pt-16 md:pt-[70px]">
        <Navbar
          activePage={publicPage}
          onSelectPage={handleSelectPublicPage}
          user={user}
          onOpenPortal={handleOpenPortal}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-6 pt-6">
          <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
            {publicPage === "home" && (
              <HomePage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "about" && (
              <AboutPage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "services" && (
              <ServicesPage onBookInquiry={handleBookPackage} />
            )}
            {publicPage === "menus" && (
              <MenusPage onBookInquiry={handleBookPackage} />
            )}
            {publicPage === "gallery" && <GalleryPage />}
            {publicPage === "pricing" && (
              <PricingPage onBookInquiry={handleBookPackage} />
            )}
            {publicPage === "faq" && (
              <FaqPage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "blog" && <BlogPage />}
            {publicPage === "testimonials" && (
              <TestimonialsPage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "contact" && (
              <ContactPage preselectedPackage={selectedPackage} />
            )}
          </Suspense>
        </main>

        <Footer onSelectPage={handleSelectPublicPage} />
      </div>
    </PublicLanguageProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <GistyKitchenApp />
    </ThemeProvider>
  );
}