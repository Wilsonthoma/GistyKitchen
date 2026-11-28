import { memo, useEffect, useRef, useState } from "react";
import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import { useTheme } from "../../../context/ThemeContext";
import heroVideo from "../../../assets/video1.mp4";

const COPY = {
  en: {
    title: "Thoughtful Flavors & Seamless Event Catering",
    description:
      "From menu planning to on-site service, we deliver dependable catering with an agreed deposit and clear balance schedule.",
    book: "Book Your Event",
    services: "Explore Services",
    phrases: [
      "Weddings & Formal Receptions",
      "Corporate Lunches & Executive Events",
      "Private Celebrations & Family Gatherings",
      "Curated Kenyan & Continental Menus",
    ],
  },
  sw: {
    title: "Ladha Halisi na Upishi wa Kuaminika",
    description:
      "Tunapanga, kupika, na kuhudumia karamu za kukumbukwa kwa mpangilio wa malipo ya awali na salio unaolingana na tukio lako.",
    book: "Weka Nafasi ya Hafla",
    services: "Chunguza Huduma",
    phrases: [
      "Harusi za Kifahari na Sherehe",
      "Mikutano ya Kibiashara na Makampuni",
      "Sherehe za Familia na Siku za Kuzaliwa",
      "Vyakula Vitamu vya Kienyeji na Kisasa",
    ],
  },
};

const HERO_STYLE_ID = "gk-hero-styles";

const HERO_STYLES = `
  .gk-hero {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: center;
    width: 100%;
    max-width: 90rem;
    margin: 0 auto;
    border: 0;
    border-radius: 0;
    outline: 0;
    background: transparent;
    box-shadow: none;
    overflow: hidden;
    isolation: isolate;
  }
  .gk-hero *, .gk-hero *::before, .gk-hero *::after { box-sizing: border-box; }
  .gk-hero h1, .gk-hero p { margin: 0; }

  /* ── MOBILE STACKED VIDEO ───────────────────────────────────── */
  .gk-hero-media {
    order: -1;
    position: relative;
    width: 100%;
    min-width: 0;
    height: clamp(11rem, 38vh, 28rem);
    height: clamp(11rem, 38svh, 28rem);
    pointer-events: none;
    overflow: hidden;
    isolation: isolate;
    z-index: 0;
  }

  /* Mobile: NO gradient at top. Only the BOTTOM edge fades into the
     content container where they join. */
  .gk-hero-media::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    background: linear-gradient(
      to bottom,
      transparent 0%,
      transparent 58%,
      color-mix(in srgb, var(--hero-fade-color) 25%, transparent) 72%,
      color-mix(in srgb, var(--hero-fade-color) 65%, transparent) 86%,
      color-mix(in srgb, var(--hero-fade-color) 92%, transparent) 96%,
      var(--hero-fade-color) 100%
    );
  }

  .gk-hero .gk-hero-video {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    max-width: none;
    object-fit: cover;
    object-position: center;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  /* ── DESKTOP FULL-BLEED VIDEO ──────────────────────────────── */
  .gk-hero-video-bg {
    display: none;
    position: absolute;
    inset: 0;
    z-index: 0; /* below content */
    pointer-events: none;
    overflow: hidden;
  }
  .gk-hero-video-bg .gk-hero-video {
    width: 100%;
    height: 100%;
    object-position: right center;
  }
  /* Desktop scrim: only the LEFT joining region fades. Vertical extent
     is full height but stops before the middle so the right side stays
     sharp. The shield that guarantees readability lives on the content
     element itself (below), not here. */
  .gk-hero-video-bg::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(
      to right,
      color-mix(in srgb, var(--hero-fade-color) 70%, transparent) 0%,
      color-mix(in srgb, var(--hero-fade-color) 55%, transparent) 18%,
      color-mix(in srgb, var(--hero-fade-color) 32%, transparent) 38%,
      color-mix(in srgb, var(--hero-fade-color) 12%, transparent) 54%,
      transparent 66%,
      transparent 100%
    );
  }

  /* ── CONTENT ───────────────────────────────────────────────── */
  .gk-hero-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(0.75rem, 2.2vw, 1.25rem);
    width: 100%;
    max-width: 36rem;
    min-width: 0;
    margin: 0 auto;
    padding: 0.25rem clamp(0.875rem, 5vw, 2rem) clamp(1.5rem, 6vw, 2.5rem);
    text-align: center;
    overflow-wrap: break-word;
    position: relative;
    z-index: 2;
  }
  .gk-hero .gk-hero-title {
    width: 100%;
    font-family: var(--gk-font-heading);
    font-size: clamp(1.5rem, 1rem + 2.4vw, 3.25rem);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.015em;
    text-wrap: balance;
    text-align: left;
    color: var(--hero-heading);
  }
  .gk-hero .gk-hero-type {
    display: grid;
    width: 100%;
    font-size: clamp(1rem, 0.8rem + 0.9vw, 1.5rem);
    font-weight: 700;
    line-height: 1.35;
    color: var(--hero-accent);
  }
  .gk-hero-type > span { grid-area: 1 / 1; }
  .gk-hero-sizer { visibility: hidden; }
  .gk-hero-typed { align-self: center; }
  .gk-hero-cursor {
    display: inline-block;
    width: 2.5px;
    height: 1.1em;
    margin-left: 0.25rem;
    vertical-align: text-bottom;
    background: currentColor;
    animation: gk-hero-blink 1s steps(2, start) infinite;
  }
  @keyframes gk-hero-blink { to { visibility: hidden; } }
  .gk-hero .gk-hero-text {
    max-width: 32rem;
    font-size: clamp(0.9375rem, 0.85rem + 0.35vw, 1.125rem);
    line-height: 1.65;
    text-wrap: pretty;
    color: var(--hero-body);
  }
  .gk-hero-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
    width: 100%;
    margin-top: 0.5rem;
  }
  .gk-hero .gk-hero-actions > .gk-btn {
    display: inline-flex;
    flex: 1 1 11rem;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    max-width: 100%;
    white-space: normal;
    text-align: center;
  }
  .gk-hero-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (orientation: portrait) and (max-height: 600px) {
    .gk-hero-media { height: 30vh; height: 30svh; }
  }

  /* ── DESKTOP / LANDSCAPE ──────────────────────────────────── */
  @media (min-width: 1024px),
    (orientation: landscape) and (min-width: 768px),
    (orientation: landscape) and (min-width: 540px) and (max-height: 500px) {
    .gk-hero {
      grid-template-columns: minmax(0, 1fr);
      column-gap: 0;
      min-height: clamp(28rem, 68vh, 40rem);
      min-height: clamp(28rem, 68svh, 40rem);
    }

    .gk-hero-media { display: none; }
    .gk-hero-video-bg {
      display: block;
      border-top-right-radius: 1.25rem;
      border-bottom-right-radius: 1.25rem;
    }

    /* Content is stretched to the section height so the gradient shield
       is EXACTLY as tall as the section — same vertical extent on every
       desktop viewport, never taller/shorter than the content column. */
    .gk-hero-content {
      align-self: stretch;
      justify-content: center;
      align-items: flex-start;
      max-width: 46rem;
      margin: 0;
      justify-self: start;
      padding: 2.5rem clamp(1.5rem, 4vw, 3rem) 2.5rem clamp(1.5rem, 4.5vw, 4rem);
      text-align: left;
      z-index: 3;

      /* Opaque shield tied to the content box. Because the box now spans
         the full section height, this gradient is always the same
         vertical height as the content area — consistent across desktop
         sizes. Fades horizontally only. */
      background: linear-gradient(
        to right,
        var(--hero-fade-color) 0%,
        color-mix(in srgb, var(--hero-fade-color) 96%, transparent) 45%,
        color-mix(in srgb, var(--hero-fade-color) 80%, transparent) 68%,
        color-mix(in srgb, var(--hero-fade-color) 45%, transparent) 84%,
        color-mix(in srgb, var(--hero-fade-color) 12%, transparent) 94%,
        transparent 100%
      );
      border-radius: 0 1.25rem 1.25rem 0;
    }

    .gk-hero .gk-hero-title {
      text-align: left;
    }

    .gk-hero-actions { justify-content: flex-start; }
    .gk-hero .gk-hero-actions > .gk-btn { flex: 0 1 auto; }
  }

  /* Sideways phones */
  @media (orientation: landscape) and (min-width: 540px) and (max-height: 500px) {
    .gk-hero { min-height: min(20rem, 85vh); min-height: min(20rem, 85svh); }
    .gk-hero-content {
      gap: 0.5rem;
      padding-top: 1rem;
      padding-bottom: 1rem;
    }
    .gk-hero .gk-hero-title { font-size: clamp(1.25rem, 3.2vw, 1.875rem); }
    .gk-hero .gk-hero-type { font-size: 1rem; }
    .gk-hero .gk-hero-text { font-size: 0.875rem; line-height: 1.5; }
    .gk-hero-actions { margin-top: 0.25rem; gap: 0.5rem; }
    .gk-hero .gk-hero-actions > .gk-btn { padding-inline: 0.875rem; font-size: 0.875rem; }
  }

  @media (prefers-reduced-motion: reduce) {
    .gk-hero-cursor { animation: none; }
  }
`;

function ensureHeroStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(HERO_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = HERO_STYLE_ID;
  style.textContent = HERO_STYLES;
  document.head.appendChild(style);
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

const HeroVideo = memo(function HeroVideo({ src, reducedMotion }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = true;

    if (reducedMotion) {
      video.pause();
      return undefined;
    }

    const play = () => {
      if (!document.hidden && video.paused) {
        video.play().catch(() => {});
      }
    };

    play();
    document.addEventListener("visibilitychange", play);
    window.addEventListener("pointerdown", play);

    return () => {
      document.removeEventListener("visibilitychange", play);
      window.removeEventListener("pointerdown", play);
    };
  }, [reducedMotion]);

  const handleEnded = (event) => {
    if (reducedMotion) return;
    const video = event.currentTarget;
    video.currentTime = 0;
    video.play().catch(() => {});
  };

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay={!reducedMotion}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
      onEnded={handleEnded}
      className="gk-hero-video"
    />
  );
});

function Typewriter({ phrases, reducedMotion }) {
  const [{ index, length, deleting }, setState] = useState({
    index: 0,
    length: 0,
    deleting: false,
  });

  const phrase = phrases[index % phrases.length];

  useEffect(() => {
    if (reducedMotion) return undefined;

    const typed = !deleting && length === phrase.length;
    const erased = deleting && length === 0;
    const delay = typed ? 1800 : erased ? 250 : deleting ? 38 : 75;

    const timer = setTimeout(() => {
      setState((s) => {
        if (typed) return { ...s, deleting: true };
        if (erased) {
          return {
            index: (s.index + 1) % phrases.length,
            length: 0,
            deleting: false,
          };
        }
        return { ...s, length: s.length + (s.deleting ? -1 : 1) };
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [length, deleting, phrase, phrases.length, reducedMotion]);

  return (
    <p className="gk-hero-type">
      <span className="gk-hero-sr">{phrases.join(", ")}</span>
      {phrases.map((text) => (
        <span key={text} aria-hidden="true" className="gk-hero-sizer">
          {text}|
        </span>
      ))}
      <span aria-hidden="true" className="gk-hero-typed">
        {reducedMotion ? phrase : phrase.slice(0, length)}
        {!reducedMotion && <span className="gk-hero-cursor" />}
      </span>
    </p>
  );
}

export default function HeroSection({ onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const { theme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const isDark = theme === "dark";
  const lang = publicLang === "sw" ? "sw" : "en";
  const copy = COPY[lang];

  useEffect(() => {
    ensureHeroStyles();
  }, []);

  const colors = isDark
    ? { heading: "#f8fafc", body: "#d7dde7", accent: "#ff6b6b", fade: "#0b1220" }
    : { heading: "#0f172a", body: "#334155", accent: "#c4161c", fade: "#ffffff" };

  const themeVars = {
    "--hero-heading": colors.heading,
    "--hero-body": colors.body,
    "--hero-accent": colors.accent,
    "--hero-fade-color": colors.fade,
  };

  return (
    <section className="gk-hero" style={themeVars}>
      <div className="gk-hero-video-bg" aria-hidden="true">
        <HeroVideo src={heroVideo} reducedMotion={reducedMotion} />
      </div>

      <div className="gk-hero-content">
        <h1 className="gk-hero-title">{copy.title}</h1>
        <Typewriter
          key={lang}
          phrases={copy.phrases}
          reducedMotion={reducedMotion}
        />
        <p className="gk-hero-text">{copy.description}</p>
        <div className="gk-hero-actions">
          <button
            type="button"
            onClick={() => onNavigate("contact")}
            className="gk-btn gk-btn-red"
          >
            {tp("homeBookCta") || copy.book}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("services")}
            className={`gk-btn ${isDark ? "gk-btn-white" : "gk-btn-black"}`}
          >
            {tp("homeServicesCta") || copy.services}
          </button>
        </div>
      </div>

      <div className="gk-hero-media" aria-hidden="true">
        <HeroVideo src={heroVideo} reducedMotion={reducedMotion} />
      </div>
    </section>
  );
}