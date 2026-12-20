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
 * Mobile step — reveal-on-view, no sticky, thumbnail is fixed-size via
 * inline style so .gk-card { width } cannot override it.
 */
function MobileStep({ step, index, accentStart, accentEnd, badgeRing }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`relative mb-8 last:mb-0 min-w-0 transition-all duration-500 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      {/* Step number badge on the vertical line */}
      <div
        className="absolute top-0 -left-11 sm:-left-12 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-xs sm:text-sm font-bold text-white"
        style={{
          background: `linear-gradient(135deg, ${accentStart}, ${accentEnd})`,
          boxShadow: `0 6px 16px -4px ${accentStart}`,
          outline: `3px solid ${badgeRing}`,
        }}
      >
        {index + 1}
      </div>

      <div className="flex items-start gap-3 min-w-0">
        {/* Thumbnail — fixed width (88px) via inline style so it cannot
            collapse or blow up. Text takes the rest. */}
        <div
          className="shrink-0 overflow-hidden rounded-xl border"
          style={{
            width: "5.5rem",
            minWidth: "5.5rem",
            maxWidth: "5.5rem",
            flex: "0 0 5.5rem",
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <img
            src={step.imageUrl}
            alt={step.imageAlt}
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{
              display: "block",
              width: "100%",
              height: "auto",
              aspectRatio: "4 / 3",
              objectFit: "cover",
            }}
          />
        </div>

        {/* Text column — must be min-w-0 + flex:1 so it wraps normally */}
        <div style={{ flex: "1 1 0%", minWidth: 0 }}>
          <h3
            className="font-bold break-words text-sm sm:text-base"
            style={{
              fontFamily: "var(--gk-font-heading)",
              color: "var(--gk-black)",
              marginBottom: "0.25rem",
              lineHeight: 1.25,
            }}
          >
            {step.title}
          </h3>
          <p
            className="break-words text-[11px] sm:text-xs leading-relaxed"
            style={{ color: "var(--gk-text-body)", opacity: 0.85 }}
          >
            {step.desc}
          </p>
        </div>
      </div>
    </div>
  );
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
  const [progress, setProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(min-width: 768px)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Desktop-only scroll progress for the snake animation
  useEffect(() => {
    if (!isDesktop) return undefined;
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
      return Math.max(0, Math.min(1, -rect.top / scrollable));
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
  }, [isDesktop]);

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

  return (
    <div
      ref={containerRef}
      className={`relative w-full min-w-0 max-w-full ${
        isDesktop ? "gk-hiw-desktop" : ""
      }`}
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <style>{`
        @media (min-width: 768px) {
          .gk-hiw-desktop { height: calc(100dvh + 120dvh); }
        }
      `}</style>

      {/* ---------------- MOBILE: natural scroll, per-step reveal ---------------- */}
      <section
        className="md:hidden w-full min-w-0 overflow-hidden px-4 py-10"
        style={{ backgroundColor: "var(--gk-surface)" }}
      >
        <div className="mx-auto w-full max-w-xl min-w-0">
          <h1 className="gk-page-title gk-home-section-title mb-6 text-center w-full break-words">
            {tp("howItWorksTitle")}
          </h1>

          <div className="relative pl-11 min-w-0">
            {/* Vertical track line */}
            <div
              className="absolute top-2 bottom-2 left-4 w-[3px] rounded-full"
              style={{ backgroundColor: trackBase }}
            />

            {steps.map((step, i) => (
              <MobileStep
                key={step.title}
                step={step}
                index={i}
                accentStart={accentStart}
                accentEnd={accentEnd}
                badgeRing={badgeRing}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- DESKTOP: sticky snake ---------------- */}
      <section
        className="hidden md:flex sticky top-0 h-[100dvh] w-full min-w-0 max-w-full items-center overflow-hidden"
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

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-8">
          <h1 className="gk-page-title gk-home-section-title mb-10 text-center w-full break-words">
            {tp("howItWorksTitle")}
          </h1>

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
                d="M 100 95 C 220 -10, 320 -10, 400 95 S 620 220, 700 120 C 760 45, 860 45, 900 105"
                stroke={trackBase}
                strokeWidth="3"
                strokeDasharray="10 12"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 100 95 C 220 -10, 320 -10, 400 95 S 620 220, 700 120 C 760 45, 860 45, 900 105"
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
                    }}
                  >
                    <div className="relative mb-4">
                      <div
                        className="absolute inset-0 animate-pulse rounded-full opacity-70 blur-md"
                        style={{ backgroundColor: accentStart }}
                      />
                      <div
                        className="relative flex h-12 w-12 items-center justify-center rounded-full text-base font-bold text-white"
                        style={{
                          background: `linear-gradient(135deg, ${accentStart}, ${accentEnd})`,
                          boxShadow: `0 10px 30px -8px ${accentStart}`,
                          outline: `4px solid ${badgeRing}`,
                        }}
                      >
                        {i + 1}
                      </div>
                    </div>

                    <div
                      className="mb-4 overflow-hidden rounded-2xl border"
                      style={{
                        width: "100%",
                        maxWidth: "240px",
                        borderColor: "var(--gk-border)",
                        backgroundColor: "var(--gk-white)",
                      }}
                    >
                      <img
                        src={step.imageUrl}
                        alt={step.imageAlt}
                        className="block w-full object-cover"
                        style={{ aspectRatio: "16 / 10" }}
                        loading="lazy"
                      />
                    </div>

                    <div className="max-w-xs min-w-0 px-2 text-center">
                      <h3
                        className="mb-1.5 text-lg lg:text-xl font-bold break-words"
                        style={{
                          fontFamily: "var(--gk-font-heading)",
                          color: "var(--gk-black)",9
                        }}
                      >
                        {step.title}
                      </h3>
                      <p className="text-xs lg:text-sm leading-relaxed break-words">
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