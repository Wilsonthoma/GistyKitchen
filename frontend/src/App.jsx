import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import "./styles/theme.css";
import { ThemeProvider } from "./context/ThemeContext";
import { PublicLanguageProvider } from "./context/PublicLanguageContext";
import { authApi, cateringApi, usersApi } from "./api/client";
import ThemeToggle from "./components/shared/ThemeToggle";
import LoadingSpinner from "./components/shared/LoadingSpinner";
import LoginView from "./components/shared/LoginView";
import AdminDashboard from "./components/admin/AdminDashboard";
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

function isValidUser(currentUser) {
  return Boolean(currentUser && (currentUser.id || currentUser.username));
}

function isAdminAccount(currentUser) {
  return Boolean(
    isValidUser(currentUser) &&
      (currentUser.is_superuser ||
        currentUser.is_staff ||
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
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");

  const authenticated = isValidUser(user);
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
      const msg = err?.message || "Failed to load portal workspace data.";
      if (
        msg.toLowerCase().includes("authentication credentials") ||
        msg.toLowerCase().includes("not authenticated") ||
        err?.status === 401 ||
        err?.status === 403
      ) {
        setUser(null);
        setMode("portal");
        setShowLogin(true);
        return;
      }
      setWorkspaceError(msg);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await authApi.me();
        if (active && isValidUser(me)) {
          setUser(me);
          await loadWorkspace(isAdminAccount(me));
        } else if (active) {
          setUser(null);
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
        if (authenticated) {
          setShowLogin(false);
          setMode("portal");
        } else {
          setMode("portal");
          setShowLogin(true);
        }
      }
    };
    syncHashPortal();
    window.addEventListener("hashchange", syncHashPortal);
    return () => window.removeEventListener("hashchange", syncHashPortal);
  }, [authenticated]);

  async function handleLoginSuccess(loggedInUser) {
    let resolvedUser = loggedInUser;
    if (!isValidUser(resolvedUser)) {
      resolvedUser = await authApi.me();
    }
    if (!isValidUser(resolvedUser)) {
      setWorkspaceError("Login succeeded, but session user could not be loaded.");
      return;
    }
    setUser(resolvedUser);
    setShowLogin(false);
    setMode("portal");
    await loadWorkspace(isAdminAccount(resolvedUser));
  }

  async function handleLogout() {
    await authApi.logout();
    setUser(null);
    setShowLogin(true);
    setMode("portal");
    setSummary(null);
    setAnalytics(null);
    setEvents([]);
    setInquiries([]);
    setUsers([]);
    setWorkspaceError("");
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
    if (authenticated) {
      setShowLogin(false);
      setMode("portal");
      if (!summary && events.length === 0) {
        await loadWorkspace(isAdminAccount(user));
      }
    } else {
      setMode("portal");
      setShowLogin(true);
    }
  }

  if (checkingAuth) {
    return <LoadingSpinner fullscreen label="Loading GistyKitchen..." />;
  }

  if (showLogin && !authenticated) {
    return (
      <div className="gk-page min-h-screen flex flex-col">
        <div className="max-w-6xl w-full mx-auto px-6 pt-6 flex justify-end">
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-4">
          <LoginView onLoginSuccess={handleLoginSuccess} />
        </div>
      </div>
    );
  }

  if (mode === "portal" && authenticated) {
    return (
      <AdminDashboard
        user={user}
        canManageEvents={canManageEvents}
        summary={summary}
        analytics={analytics}
        events={events}
        inquiries={inquiries}
        users={users}
        loadingData={loadingData}
        workspaceError={workspaceError}
        onRefresh={() => loadWorkspace(canManageEvents)}
        onLogout={handleLogout}
        onWorkspaceChanged={() => loadWorkspace(canManageEvents)}
      />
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