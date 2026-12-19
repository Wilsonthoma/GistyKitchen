import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import "./styles/theme.css";
import { ThemeProvider } from "./context/ThemeContext";
import {
  PublicLanguageProvider,
  usePublicLanguage,
} from "./context/PublicLanguageContext";
import { STANDARD_SERVICE_SLUGS } from "./config/publicServices";
import { authApi, cateringApi, usersApi } from "./api/client";
import LoadingSpinner from "./components/shared/LoadingSpinner";
import LoginView from "./components/shared/LoginView";
import AdminDashboard from "./components/admin/AdminDashboard";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

const HomePage = lazy(() => import("./components/public/HomePage"));
const AboutPage = lazy(() => import("./components/public/AboutPage"));
const ServicesPage = lazy(() => import("./components/public/ServicesPage"));
const ServiceDetailPage = lazy(
  () => import("./components/public/ServiceDetailPage")
);
const WeddingsReceptionsPage = lazy(
  () => import("./components/public/services/WeddingsReceptionsPage")
);
const CorporateConferencesPage = lazy(
  () => import("./components/public/services/CorporateConferencesPage")
);
const GraduationsFamilyGatheringsPage = lazy(
  () => import("./components/public/services/GraduationsFamilyGatheringsPage")
);
const PrivatePartiesMilestonesPage = lazy(
  () => import("./components/public/services/PrivatePartiesMilestonesPage")
);
const TeaBreaksRefreshmentsPage = lazy(
  () => import("./components/public/services/TeaBreaksRefreshmentsPage")
);
const BuffetLiveStationsPage = lazy(
  () => import("./components/public/services/BuffetLiveStationsPage")
);
const CustomDietaryMenusPage = lazy(
  () => import("./components/public/services/CustomDietaryMenusPage")
);
const OnsiteCrewCleanupPage = lazy(
  () => import("./components/public/services/OnsiteCrewCleanupPage")
);
const MenusPage = lazy(() => import("./components/public/MenusPage"));
const GalleryPage = lazy(() => import("./components/public/GalleryPage"));
const PricingPage = lazy(() => import("./components/public/PricingPage"));
const FaqPage = lazy(() => import("./components/public/FaqPage"));
const BlogPage = lazy(() => import("./components/public/BlogPage"));
const TestimonialsPage = lazy(() => import("./components/public/TestimonialsPage"));
const ContactPage = lazy(() => import("./components/public/ContactPage"));
const NotFoundPage = lazy(() => import("./components/public/NotFoundPage"));
const LegalPage = lazy(() => import("./components/public/LegalPage"));

const SERVICE_SLUGS = new Set(STANDARD_SERVICE_SLUGS);
const AOS_DIRECTIONS = ["fade-up", "fade-right", "fade-down", "fade-left"];

const PUBLIC_PAGES = new Set([
  "home",
  "about",
  "services",
  "service-detail",
  ...SERVICE_SLUGS,
  "menus",
  "gallery",
  "pricing",
  "faq",
  "blog",
  "testimonials",
  "contact",
  "privacy",
  "terms",
  "not-found",
]);

function normalizePathRoute(
  pathname = window.location.pathname,
  search = window.location.search
) {
  const cleaned = String(pathname || "/")
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();

  if (cleaned === "portal") {
    return { mode: "portal", page: "home" };
  }

  if (!cleaned || cleaned === "home") {
    return { mode: "public", page: "home" };
  }

  if (PUBLIC_PAGES.has(cleaned)) {
    const serviceSlug =
      cleaned === "service-detail" || cleaned === "menus"
        ? new URLSearchParams(search || "").get("service") || ""
        : "";
    return { mode: "public", page: cleaned, serviceSlug };
  }

  return { mode: "public", page: "not-found" };
}

function buildRoutePath(nextMode, nextPage = "home") {
  if (nextMode === "portal") {
    return "/portal";
  }
  const cleanPage = PUBLIC_PAGES.has(nextPage) ? nextPage : "home";
  return cleanPage === "home" ? "/" : "/" + cleanPage;
}

function writePathRoute(
  nextMode,
  nextPage = "home",
  { replace = false, serviceSlug = "" } = {}
) {
  if (typeof window === "undefined" || !window.history) return;
  const routePath = buildRoutePath(nextMode, nextPage);
  const query =
    (nextPage === "service-detail" || nextPage === "menus") && serviceSlug
      ? `?service=${encodeURIComponent(serviceSlug)}`
      : "";
  const targetPath = `${routePath}${query}`;
  const currentPath = `${window.location.pathname}${window.location.search}`;

  if (currentPath !== targetPath) {
    if (replace) {
      window.history.replaceState(
        { mode: nextMode, page: nextPage },
        "",
        targetPath
      );
    } else {
      window.history.pushState(
        { mode: nextMode, page: nextPage },
        "",
        targetPath
      );
    }
  }
}

function isValidUser(currentUser) {
  return Boolean(currentUser && (currentUser.id || currentUser.username));
}

function isAdminAccount(currentUser) {
  return Boolean(
    isValidUser(currentUser) &&
      (currentUser.is_superuser ||
        (Array.isArray(currentUser.roles) &&
          currentUser.roles.includes("Admin")))
  );
}

/**
 * Admin wrapper: keeps the provider in the tree (so no component throws),
 * but forces English by asking PublicLanguageProvider to switch to "en"
 * while the admin tree is mounted, and restoring the public language when
 * leaving admin.
 */
function AdminPortalShell({ children }) {
  const { setLanguage } = usePublicLanguage();
  const previousRef = useRef(undefined);

  useEffect(() => {
    // read current language before switching — accept both `language`
    // and `publicLang` shapes from PublicLanguageContext.
    try {
      previousRef.current = undefined;
    } catch {
      /* ignore */
    }
    // force English while admin is mounted
    if (typeof setLanguage === "function") {
      setLanguage("en");
    }
    return () => {
      // restore previous language on unmount if available
      // (fallback to "en" — the user can toggle again on public pages)
      if (typeof setLanguage === "function") {
        setLanguage("en");
      }
    };
  }, [setLanguage]);

  return children;
}

function GistyKitchenApp() {
  const [initialRoute] = useState(() =>
    normalizePathRoute(
      typeof window !== "undefined" ? window.location.pathname : "/",
      typeof window !== "undefined" ? window.location.search : ""
    )
  );

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showLogin, setShowLogin] = useState(initialRoute.mode === "portal");
  const [mode, setMode] = useState(initialRoute.mode);
  const [publicPage, setPublicPage] = useState(initialRoute.page);
  const [selectedServiceSlug, setSelectedServiceSlug] = useState(
    initialRoute.serviceSlug ||
      (SERVICE_SLUGS.has(initialRoute.page)
        ? initialRoute.page
        : "weddings-receptions")
  );

  const [selectedPackage, setSelectedPackage] = useState("");
  const [consultationMode, setConsultationMode] = useState(false);
  const [contactSourcePage, setContactSourcePage] = useState("home");
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");
  const publicMotionRoot = useRef(null);

  useEffect(() => {
    AOS.init({
      duration: 650,
      delay: 120,
      easing: "ease-out-cubic",
      once: false,
      mirror: true,
      offset: 60,
      disable: () =>
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);

  useEffect(() => {
    if (
      mode !== "public" ||
      !publicMotionRoot.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const root = publicMotionRoot.current;
    let refreshFrame = 0;

    const applyAnimations = () => {
      refreshFrame = 0;
      const targets = root.querySelectorAll("section, article");
      let updated = false;

      targets.forEach((target, index) => {
        if (target.dataset.publicAos === "true") return;

        target.dataset.publicAos = "true";
        target.setAttribute(
          "data-aos",
          AOS_DIRECTIONS[index % AOS_DIRECTIONS.length]
        );
        target.setAttribute("data-aos-delay", String((index % 4) * 80));
        updated = true;
      });

      if (updated) AOS.refreshHard();
    };

    const scheduleRefresh = () => {
      if (refreshFrame) return;
      refreshFrame = window.requestAnimationFrame(applyAnimations);
    };

    const observer = new MutationObserver(scheduleRefresh);
    observer.observe(root, { childList: true, subtree: true });
    scheduleRefresh();

    return () => {
      observer.disconnect();
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
    };
  }, [checkingAuth, mode, publicPage]);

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
        if (initialRoute.mode === "portal") {
          setShowLogin(true);
        }
        return;
      }
      setWorkspaceError(msg);
    } finally {
      setLoadingData(false);
    }
  }, [initialRoute.mode]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;

    queueMicrotask(() => {
      const hashStripped = window.location.hash
        .replace(/^#\/?/, "")
        .split("?")[0]
        .toLowerCase();
      if (hashStripped === "portal") {
        setMode("portal");
        setShowLogin(true);
        writePathRoute("portal", "home", { replace: true });
      } else if (PUBLIC_PAGES.has(hashStripped)) {
        setMode("public");
        setPublicPage(hashStripped);
        if (SERVICE_SLUGS.has(hashStripped)) {
          setSelectedServiceSlug(hashStripped);
        }
        writePathRoute("public", hashStripped, { replace: true });
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await authApi.me();
        if (!active) return;

        if (isValidUser(me)) {
          setUser(me);
          if (initialRoute.mode === "portal") {
            setShowLogin(false);
          }
          await loadWorkspace(isAdminAccount(me));
        } else {
          setUser(null);
          if (initialRoute.mode === "portal") {
            setShowLogin(true);
          }
        }
      } catch {
        if (active) {
          setUser(null);
          if (initialRoute.mode === "portal") {
            setShowLogin(true);
          }
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialRoute.mode, loadWorkspace]);

  useEffect(() => {
    const syncFromPath = () => {
      const route = normalizePathRoute(
        window.location.pathname,
        window.location.search
      );

      if (route.mode === "portal") {
        setMode("portal");
        if (!authenticated) {
          setShowLogin(true);
        } else {
          setShowLogin(false);
          if (!summary && events.length === 0 && !loadingData) {
            loadWorkspace(canManageEvents);
          }
        }
      } else {
        setMode("public");
        setShowLogin(false);
        setPublicPage(route.page);
        if (SERVICE_SLUGS.has(route.page)) {
          setSelectedServiceSlug(route.page);
        } else if (route.page === "service-detail") {
          setSelectedServiceSlug(route.serviceSlug || "weddings-receptions");
        }
      }
    };

    window.addEventListener("popstate", syncFromPath);
    return () => window.removeEventListener("popstate", syncFromPath);
  }, [
    authenticated,
    canManageEvents,
    events.length,
    loadingData,
    loadWorkspace,
    summary,
  ]);

  async function handleLoginSuccess(loggedInUser) {
    let resolvedUser = loggedInUser;
    if (!isValidUser(resolvedUser)) {
      resolvedUser = await authApi.me();
    }
    if (!isValidUser(resolvedUser)) {
      setWorkspaceError(
        "Login succeeded, but session user could not be loaded."
      );
      return;
    }
    setUser(resolvedUser);
    setShowLogin(false);
    setMode("portal");
    writePathRoute("portal");
    await loadWorkspace(isAdminAccount(resolvedUser));
  }

  async function handleLogout() {
    await authApi.logout();
    setUser(null);
    setShowLogin(true);
    setMode("portal");
    writePathRoute("portal");
    setSummary(null);
    setAnalytics(null);
    setEvents([]);
    setInquiries([]);
    setUsers([]);
    setWorkspaceError("");
  }

  const handleSelectPublicPage = useCallback(
    (page) => {
      const normalizedPage = String(page || "home").toLowerCase();
      const targetPage = PUBLIC_PAGES.has(normalizedPage)
        ? normalizedPage
        : "home";
      setMode("public");
      setShowLogin(false);
      setPublicPage(targetPage);
      if (targetPage === "contact") {
        setContactSourcePage(publicPage);
      }
      if (SERVICE_SLUGS.has(targetPage)) {
        setSelectedServiceSlug(targetPage);
      }
      setSelectedPackage("");
      setConsultationMode(false);
      writePathRoute("public", targetPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [publicPage]
  );

  const handleOpenServicePage = useCallback(
    (serviceSlug) => {
      const slug = String(serviceSlug || "")
        .trim()
        .toLowerCase();
      if (!slug) return;
      if (SERVICE_SLUGS.has(slug)) {
        handleSelectPublicPage(slug);
        return;
      }

      setSelectedServiceSlug(slug);
      setMode("public");
      setShowLogin(false);
      setPublicPage("service-detail");
      setConsultationMode(false);
      writePathRoute("public", "service-detail", { serviceSlug: slug });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [handleSelectPublicPage]
  );

  const handleOpenMenuSection = useCallback((sectionSlug) => {
    setMode("public");
    setShowLogin(false);
    setPublicPage("menus");
    writePathRoute("public", "menus", { serviceSlug: sectionSlug || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleBookPackage = useCallback(
    (pkgName, options = {}) => {
      setSelectedPackage(pkgName || "");
      setConsultationMode(Boolean(options?.customMenu));
      setContactSourcePage(publicPage);
      setMode("public");
      setShowLogin(false);
      setPublicPage("contact");
      writePathRoute("public", "contact");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [publicPage]
  );

  async function handleOpenPortal() {
    setMode("portal");
    writePathRoute("portal");
    if (authenticated) {
      setShowLogin(false);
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

  if (showLogin && !authenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  if (mode === "portal" && authenticated) {
    return (
      <AdminPortalShell>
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
      </AdminPortalShell>
    );
  }

  const sharedServiceProps = {
    onBookInquiry: handleBookPackage,
    onNavigate: handleSelectPublicPage,
    onOpenMenuSection: handleOpenMenuSection,
    onOpenServicePage: handleOpenServicePage,
  };

  return (
    <div className="gk-page flex flex-col pt-16 md:pt-[70px]">
      <a href="#main-content" className="gk-skip-link">
        Skip to main content
      </a>

      <Navbar
        activePage={publicPage}
        onSelectPage={handleSelectPublicPage}
        user={user}
        onOpenPortal={handleOpenPortal}
        onLogout={handleLogout}
      />

      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-6 pt-6"
      >
        <div key={publicPage} ref={publicMotionRoot}>
          <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
            {publicPage === "home" && (
              <HomePage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "about" && (
              <AboutPage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "not-found" && (
              <NotFoundPage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "services" && (
              <ServicesPage {...sharedServiceProps} />
            )}
            {publicPage === "service-detail" && (
              <ServiceDetailPage
                serviceSlug={selectedServiceSlug}
                {...sharedServiceProps}
              />
            )}
            {publicPage === "weddings-receptions" && (
              <WeddingsReceptionsPage {...sharedServiceProps} />
            )}
            {publicPage === "corporate-conferences" && (
              <CorporateConferencesPage {...sharedServiceProps} />
            )}
            {publicPage === "graduations-family-gatherings" && (
              <GraduationsFamilyGatheringsPage {...sharedServiceProps} />
            )}
            {publicPage === "private-parties-milestones" && (
              <PrivatePartiesMilestonesPage {...sharedServiceProps} />
            )}
            {publicPage === "tea-breaks-refreshments" && (
              <TeaBreaksRefreshmentsPage {...sharedServiceProps} />
            )}
            {publicPage === "buffet-live-stations" && (
              <BuffetLiveStationsPage {...sharedServiceProps} />
            )}
            {publicPage === "custom-dietary-menus" && (
              <CustomDietaryMenusPage {...sharedServiceProps} />
            )}
            {publicPage === "onsite-crew-cleanup" && (
              <OnsiteCrewCleanupPage {...sharedServiceProps} />
            )}
            {publicPage === "menus" && (
              <MenusPage onBookInquiry={handleBookPackage} />
            )}
            {publicPage === "gallery" && <GalleryPage />}
            {publicPage === "pricing" && (
              <PricingPage {...sharedServiceProps} />
            )}
            {publicPage === "faq" && (
              <FaqPage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "blog" && (
              <BlogPage
                onBookInquiry={handleBookPackage}
                onNavigate={handleSelectPublicPage}
              />
            )}
            {publicPage === "testimonials" && (
              <TestimonialsPage onNavigate={handleSelectPublicPage} />
            )}
            {publicPage === "contact" && (
              <ContactPage
                key={`${selectedPackage}:${consultationMode}:${contactSourcePage}`}
                preselectedPackage={selectedPackage}
                customMenuConsultation={consultationMode}
                sourcePage={contactSourcePage}
              />
            )}
            {(publicPage === "privacy" || publicPage === "terms") && (
              <LegalPage page={publicPage} />
            )}
          </Suspense>
        </div>
      </main>

      <Footer onSelectPage={handleSelectPublicPage} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PublicLanguageProvider>
        <GistyKitchenApp />
      </PublicLanguageProvider>
    </ThemeProvider>
  );
}