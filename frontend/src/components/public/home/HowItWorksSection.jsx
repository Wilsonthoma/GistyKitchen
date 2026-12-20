import { useEffect, useRef, useState } from "react";
import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import { useTheme } from "../../../context/ThemeContext";
import image1 from "../../../assets/image1.jpg";
import image2 from "../../../assets/image2.jpg";
import image3 from "../../../assets/image3.jpg";

const STEP_IMAGES = [
  { src: image1, alt: "Share event details and menu preferences" },
  { src: image2, alt: "Confirm agreed deposit and balance schedule in KES" },
  { src: image3, alt: "Pay via M-Pesa and enjoy seamless catering service" },
];

/**
 * Hook: intersect-based reveal for mobile (no scroll-jacking).
 * Each step fades/slides in when it enters the viewport.
 */
function useRevealOnView() {
  const [visible, setVisible] = useState({});
  const observerRef = useRef(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      // Fallback — show everything immediately
      setVisible({ 0: true, 1: true, 2: true });
      return undefined;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.stepIndex);
            setVisible((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
          }
        });
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.15 }
    );

    const nodes = document.querySelectorAll("[data-hiw-step]");
    nodes.forEach((n) => observerRef.current.observe(n));

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, []);

  return visible;
}

/**
 * Desktop scroll-progress hook (unchanged from before — works fine on
 * tablet / laptop / desktop because there's enough viewport room).
 */
function useDesktopScrollProgress(containerRef, enabled) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const el = containerRef.current;
    if (!el) return undefined;

    let rafId = 0;
    let target = 0;
    let current = 0;
    let animating = false;

    const computeTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = rect.height - vh;
      if (scrollable <= 0) return 0;
      const scrolled = -rect.top;
      return Math.max(0, Math.min(1, scrolled / scrollable));
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0005) {
        current = target;
        animating = false;
      } else {
        current += diff * 0.14;
        animating = true;
      }
      setProgress(current);
      if (animating) rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = computeTarget();
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    target = computeTarget();
    current = target;
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [containerRef, enabled]);

  return progress;
}

export default function HowItWorksSection() {
  const { tp } = usePublicLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const rawSteps = Array.isArray(tp("howItWorksSteps"))
    ? tp("howItWorksSteps")
    : [];

  const steps = rawSteps.map((step, i) => ({
    title: step.title,
    desc: step.desc,
    imageUrl: STEP_IMAGES[i % STEP_IMAGES.length].src,
    imageAlt: step.alt || STEP_IMAGES[i % STEP_IMAGES.length].alt,
  }));

  const containerRef = useRef(null);

  // Detect whether we should run the desktop scroll-snake at all.
  // Tablet/laptop/desktop: yes (>= 768px). Mobile: no — use reveal-on-view.
  const [isDesktopViewport, setIsDesktopViewport] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(min-width: 768px)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktopViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const progress = useDesktopScrollProgress(
    containerRef,
    isDesktopViewport
  );
  const revealVisible = useRevealOnView();

  const getStepState = (index) => {
    const STAGGER = 0.28;
    const DURATION = 0.34;
    const start = index * STAGGER;
    const end = start + DURATION;
    const tVal = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    const eased = 1 - Math.pow(1 - tVal, 5);
    return {
      opacity: eased,
      transform: `translateY(${24 * (1 - eased)}px) scale(${0.96 + 0.04 * eased})`,
    };
  };

  const SNAKE_END = 0.94;
  const pathProgress = Math.max(0, Math.min(1, progress / SNAKE_END));

  const accentStart = isDark ? "#ff5c77" : "#e4002b";
  const accentMid = isDark ? "#ff3b5c" : "#c80024";
  const accentEnd = isDark ? "#e4002b" : "#99001c";
  const trackBase = isDark ? "rgb(63, 63, 70)" : "rgb(203, 213, 225)";
  const badgeRing = isDark ? "#0b0b0d" : "#ffffff";

  // On desktop, the sticky snake needs scroll room. On mobile, no sticky.
  const SCROLL_ROOM_VH_DESKTOP = 120;

  return (
    <div
      ref={containerRef}
      className="relative w-full min-w-0 max-w-full gk-hiw-root"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <style>{`
        /* Desktop only: enough scroll room for the snake animation */
        @media (min-width: 768px) {
          .gk-hiw-root { height: calc(100dvh + ${SCROLL_ROOM_VH_DESKTOP}dvh); }
        }
        /* Mobile: no extra height — the section just flows with content */
        @media (max-width: 767px) {
          .gk-hiw-root { height: auto; }
        }

        /* Reveal animation for mobile steps */
        .gk-hiw-mobile-step {
          opacity: 0;
          transform: translateY(18px) scale(0.98);
          transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        .gk-hiw-mobile-step.is-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        @media (prefers-reduced-motion: reduce) {
          .gk-hiw-mobile-step {
            opacity: 1;
            transform: none;
            transition: none;
          }
        }
      `}</style>

      {/* ---------- MOBILE + TABLET VERTICAL LIST (sticky disabled) ---------- */}
      <div className="md:hidden">
        <section
          className="relative w-full min-w-0 overflow-hidden px-4 py-10 sm:px-8 sm:py-14"
          style={{ backgroundColor: "var(--gk-surface)" }}
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: isDark
                ? "radial-gradient(ellipse 45% 40% at 50% 30%, rgba(255, 59, 92, 0.08), rgba(255, 59, 92, 0) 70%)"
                : "radial-gradient(ellipse 45% 40% at 50% 30%, rgba(228, 0, 43, 0.06), rgba(228, 0, 43, 0) 70%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full min-w-0 max-w-3xl">
            <div className="mb-6 sm:mb-8 text-center">
              <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
                {tp("howItWorksTitle")}
              </h1>
            </div>

            <div className="relative pl-12 sm:pl-14">
              {/* Vertical track */}
              <div
                className="absolute top-2 bottom-2 left-5 w-[3px] overflow-hidden rounded-full sm:left-6"
                style={{ backgroundColor: trackBase }}
              >
                <div
                  className="w-full origin-top transition-colors duration-500"
                  style={{
                    height: `${
                      (Object.values(revealVisible).filter(Boolean).length /
                        Math.max(steps.length, 1)) *
                      100
                    }%`,
                    background: `linear-gradient(to bottom, ${accentStart}, ${accentMid}, ${accentEnd})`,
                    transition: "height 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
                    boxShadow: `0 0 12px ${accentStart}`,
                  }}
                />
              </div>

              {steps.map((step, i) => {
                const isVisible = revealVisible[i] === true;
                return (
                  <div
                    key={step.title}
                    data-hiw-step
                    data-step-index={i}
                    className={`gk-hiw-mobile-step relative mb-7 min-w-0 last:mb-0 sm:mb-9 ${
                      isVisible ? "is-visible" : ""
                    }`}
                  >
                    {/* Step number */}
                    <div
                      className="absolute top-0 -left-12 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white transition-all duration-500 sm:-left-14 sm:h-11 sm:w-11"
                      style={{
                        background: `linear-gradient(135deg, ${accentStart}, ${accentEnd})`,
                        boxShadow: `0 8px 20px -6px ${accentStart}`,
                        outline: `4px solid ${badgeRing}`,
                      }}
                    >
                      {i + 1}
                    </div>

                    <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                      <div className="gk-card w-24 shrink-0 overflow-hidden p-0 sm:w-28">
                        <img
                          src={step.imageUrl}
                          alt={step.imageAlt}
                          className="aspect-[4/3] w-full object-cover"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3
                          className="gk-heading mb-1 text-base font-bold break-words sm:text-lg"
                          style={{
                            fontFamily: "var(--gk-font-heading)",
                            color: "var(--gk-black)",
                          }}
                        >
                          {step.title}
                        </h3>
                        <p className="text-xs leading-relaxed break-words sm:text-sm">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* ---------- DESKTOP STICKY SNAKE (md+) ---------- */}
      <section
        className="hidden md:flex sticky top-0 h-[100dvh] w-full min-w-0 max-w-full items-center overflow-hidden transition-colors duration-300"
        style={{ backgroundColor: "var(--gk-surface)" }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isDark
              ? "radial-gradient(ellipse 45% 40% at 50% 45%, rgba(255, 59, 92, 0.08), rgba(255, 59, 92, 0) 70%)"
              : "radial-gradient(ellipse 45% 40% at 50% 45%, rgba(228, 0, 43, 0.06), rgba(228, 0, 43, 0) 70%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full min-w-0 max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
          <div className="mb-6 sm:mb-8 text-center md:mb-12">
            <h1 className="gk-page-title gk-home-section-title w-full min-w-0 max-w-full break-words">
              {tp("howItWorksTitle")}
            </h1>
          </div>

          <div className="relative">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 1000 380"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="gkSnakeGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor={accentStart} />
                  <stop offset="50%" stopColor={accentMid} />
                  <stop offset="100%" stopColor={accentEnd} />
                </linearGradient>

                <filter
                  id="gkSnakeGlow"
                  x="-25%"
                  y="-25%"
                  width="150%"
                  height="150%"
                >
                  <feGaussianBlur
                    stdDeviation={isDark ? "6" : "4"}
                    result="blur"
                  />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <path
                d="M 100 95
                   C 220 -10, 320 -10, 400 95
                   S 620 220, 700 120
                   C 760 45, 860 45, 900 105"
                stroke={trackBase}
                strokeWidth="3"
                strokeDasharray="10 12"
                strokeLinecap="round"
                fill="none"
              />

              <path
                d="M 100 95
                   C 220 -10, 320 -10, 400 95
                   S 620 220, 700 120
                   C 760 45, 860 45, 900 105"
                stroke="url(#gkSnakeGrad)"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                filter="url(#gkSnakeGlow)"
                style={{
                  strokeDasharray: 1400,
                  strokeDashoffset: 1400 * (1 - pathProgress),
                  transition:
                    "stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </svg>

            <div className="relative grid min-h-[380px] grid-cols-3 gap-6 lg:gap-8">
              {steps.map((step, i) => {
                const state = getStepState(i);
                const nodeTop =
                  i === 0 ? "top-4" : i === 1 ? "top-28" : "top-6";

                return (
                  <div
                    key={step.title}
                    className={`relative flex min-w-0 flex-col items-center ${nodeTop}`}
                    style={{
                      opacity: state.opacity,
                      transform: state.transform,
                      willChange: "transform, opacity",
                    }}
                  >
                    <div className="relative mb-4">
                      <div
                        className="absolute inset-0 animate-pulse rounded-full opacity-70 blur-md"
                        style={{ backgroundColor: accentStart }}
                      />
                      <div
                        className="relative flex h-12 w-12 items-center justify-center rounded-full text-base font-bold text-white transition-all duration-500"
                        style={{
                          background: `linear-gradient(135deg, ${accentStart}, ${accentEnd})`,
                          boxShadow: `0 10px 30px -8px ${accentStart}`,
                          outline: `4px solid ${badgeRing}`,
                        }}
                      >
                        {i + 1}
                      </div>
                    </div>

                    <div className="gk-card mb-4 w-full max-w-[240px] overflow-hidden p-0">
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={step.imageUrl}
                          alt={step.imageAlt}
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>

                    <div className="max-w-xs min-w-0 px-2 text-center">
                      <h3
                        className="gk-heading mb-1.5 text-lg font-bold break-words lg:text-xl"
                        style={{
                          fontFamily: "var(--gk-font-heading)",
                          color: "var(--gk-black)",
                        }}
                      >
                        {step.title}
                      </h3>
                      <p className="text-xs leading-relaxed break-words lg:text-sm">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}