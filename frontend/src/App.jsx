import { useCallback, useEffect, useState } from "react";
import "./styles/theme.css";
import { authApi, cateringApi, usersApi } from "./api/client";
import LoginView from "./components/LoginView";
import SummaryCards from "./components/SummaryCards";
import CreateEventForm from "./components/CreateEventForm";
import EventsAndInstallments from "./components/EventsAndInstallments";
import UsersView from "./components/UsersView";
import AnalyticsView from "./components/AnalyticsView";
import InquiriesView from "./components/InquiriesView";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import HomePage from "./components/public/HomePage";
import AboutPage from "./components/public/AboutPage";
import ServicesPage from "./components/public/ServicesPage";
import MenusPage from "./components/public/MenusPage";
import GalleryPage from "./components/public/GalleryPage";
import PricingPage from "./components/public/PricingPage";
import FaqPage from "./components/public/FaqPage";
import BlogPage from "./components/public/BlogPage";
import TestimonialsPage from "./components/public/TestimonialsPage";
import ContactPage from "./components/public/ContactPage";

export default function App() {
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

  const canManageEvents = Boolean(
    user && (user.is_superuser || (Array.isArray(user.roles) && user.roles.includes("Admin")))
  );

  const loadWorkspace = useCallback(async (isAdmin = false) => {
    setLoadingData(true);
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
      setSummary(results[0]);
      setEvents(Array.isArray(results[1]) ? results[1] : results[1].results || []);
      setInquiries(Array.isArray(results[2]) ? results[2] : results[2].results || []);
      if (isAdmin) {
        if (results[3]) {
          setUsers(Array.isArray(results[3]) ? results[3] : results[3].results || []);
        }
        if (results[4]) {
          setAnalytics(results[4]);
        }
      }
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
          const isAdminUser = Boolean(
            me.is_superuser || (Array.isArray(me.roles) && me.roles.includes("Admin"))
          );
          await loadWorkspace(isAdminUser);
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
    setShowLogin(false);
    setMode("portal");
    setActiveTab("dashboard");
    const isAdminUser = Boolean(
      loggedInUser.is_superuser ||
        (Array.isArray(loggedInUser.roles) && loggedInUser.roles.includes("Admin"))
    );
    await loadWorkspace(isAdminUser);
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
    }
  }

  function handleSelectPublicPage(page) {
    setMode("public");
    setShowLogin(false);
    setPublicPage(page);
  }

  function handleBookPackage(pkgName) {
    setSelectedPackage(pkgName);
    setMode("public");
    setShowLogin(false);
    setPublicPage("contact");
  }

  function handleOpenPortal() {
    if (user) {
      setShowLogin(false);
      setMode("portal");
    } else {
      setShowLogin(true);
    }
  }

  if (checkingAuth) {
    return (
      <div className="gk-page flex items-center justify-center text-sm">
        Loading GistyKitchen...
      </div>
    );
  }

  if (showLogin && !user) {
    return (
      <div className="gk-page">
        <div className="max-w-6xl mx-auto px-6 pt-6">
          <button
            type="button"
            onClick={() => setShowLogin(false)}
            className="gk-btn gk-btn-black"
          >
            &larr; Back to Public Site
          </button>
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
            backgroundColor: "var(--gk-black)",
            color: "var(--gk-white)",
            borderColor: "var(--gk-black)",
          }}
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="gk-badge-red">GistyKitchen &bull; KES &bull; Africa/Nairobi</span>
              <h1
                className="text-2xl mt-1"
                style={{
                  fontFamily: "var(--gk-font-heading)",
                  color: "var(--gk-white)",
                }}
              >
                Catering Payment Management
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMode("public")}
                className="gk-btn gk-btn-white"
              >
                Public Site
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className={`gk-btn ${
                  activeTab === "dashboard" ? "gk-btn-red" : "gk-btn-white"
                }`}
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("inquiries")}
                className={`gk-btn ${
                  activeTab === "inquiries" ? "gk-btn-red" : "gk-btn-white"
                }`}
              >
                Inquiries{newInquiriesCount > 0 ? ` (${newInquiriesCount})` : ""}
              </button>

              {canManageEvents && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab("analytics")}
                    className={`gk-btn ${
                      activeTab === "analytics" ? "gk-btn-red" : "gk-btn-white"
                    }`}
                  >
                    Analytics
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("users")}
                    className={`gk-btn ${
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
                className="gk-btn gk-btn-white"
              >
                {loadingData ? "Refreshing..." : "Refresh"}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="gk-btn gk-btn-red"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto p-6 space-y-6">
          {activeTab === "inquiries" ? (
            <InquiriesView
              inquiries={inquiries}
              canManageEvents={canManageEvents}
              onInquiriesChanged={() => loadWorkspace(canManageEvents)}
            />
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
                <CreateEventForm onCreated={() => loadWorkspace(canManageEvents)} />
              )}
              <EventsAndInstallments
                events={events}
                canManageEvents={canManageEvents}
                onActionComplete={() => loadWorkspace(canManageEvents)}
              />
            </>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="gk-page flex flex-col">
      <Navbar
        activePage={publicPage}
        onSelectPage={handleSelectPublicPage}
        user={user}
        onOpenLogin={handleOpenPortal}
        onOpenPortal={handleOpenPortal}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 pt-6">
        {publicPage === "home" && <HomePage onNavigate={handleSelectPublicPage} />}
        {publicPage === "about" && <AboutPage onNavigate={handleSelectPublicPage} />}
        {publicPage === "services" && <ServicesPage onBookInquiry={handleBookPackage} />}
        {publicPage === "menus" && <MenusPage onBookInquiry={handleBookPackage} />}
        {publicPage === "gallery" && <GalleryPage />}
        {publicPage === "pricing" && <PricingPage onBookInquiry={handleBookPackage} />}
        {publicPage === "faq" && <FaqPage onNavigate={handleSelectPublicPage} />}
        {publicPage === "blog" && <BlogPage />}
        {publicPage === "testimonials" && (
          <TestimonialsPage onNavigate={handleSelectPublicPage} />
        )}
        {publicPage === "contact" && <ContactPage preselectedPackage={selectedPackage} />}
      </main>

      <Footer
        onSelectPage={handleSelectPublicPage}
        onOpenLogin={handleOpenPortal}
      />
    </div>
  );
}