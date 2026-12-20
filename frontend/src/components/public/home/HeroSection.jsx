import { memo, useEffect, useRef, useState } from "react";
import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import { useTheme } from "../../../context/ThemeContext";
import heroVideo from "../../../assets/vedio3.mp4";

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
    max-width: 100%;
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

  /* MOBILE STACKED VIDEO */
  .gk-hero-media {
    order: -1;
    position: relative;
    width: 100%;
    min-width: 0;
    height: clamp(12rem, 38vh, 26rem);
    height: clamp(12rem, 38svh, 26rem);
    pointer-events: none;
    overflow: hidden;
    isolation: isolate;
    z-index: 0;
  }

  .gk-hero-media::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    background: linear-gradient(
      to bottom,
      transparent 0%,
      transparent 75%,
      color-mix(in srgb, var(--hero-fade-color) 25%, transparent) 90%,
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
    image-rendering: -webkit-optimize-contrast;
    image-rendering: crisp-edges;
    filter: none;
    backdrop-filter: none;
    transform: translateZ(0);
    will-change: transform;
    backface-visibility: hidden;
  }

  /* DESKTOP FULL-BLEED VIDEO */
  .gk-hero-video-bg {
    display: none;
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    overflow: hidden;
  }
  .gk-hero-video-bg .gk-hero-video {
    width: 100%;
    height: 100%;
    object-position: center;
  }
  .gk-hero-video-bg::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(
      to bottom,
      transparent 0%,
      transparent 75%,
      color-mix(in srgb, var(--hero-fade-color) 25%, transparent) 90%,
      var(--hero-fade-color) 100%
    );
  }

  /* CONTENT */
  .gk-hero-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(0.75rem, 2.2vw, 1.25rem);
    width: 100%;
    max-width: 36rem;
    min-width: 0;
    margin: 0 auto;
    padding: 0.5rem clamp(0.875rem, 5vw, 2rem) clamp(1.5rem, 6vw, 2.5rem);
    text-align: center;
    overflow-wrap: break-word;
    position: relative;
    z-index: 2;
  }

  .gk-hero .gk-hero-title {
    width: 100%;
    font-family: var(--gk-font-heading);
    font-size: clamp(1.5rem, 1rem + 2.4vw, 3.25rem);
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -0.015em;
    text-wrap: balance;
    text-align: left;
    color: var(--hero-heading);
  }

  .gk-hero .gk-hero-type {
    display: grid;
    width: 100%;
    font-family: var(--gk-font-h2);
    font-size: clamp(1rem, 0.8rem + 0.9vw, 1.5rem);
    font-weight: 800;
    line-height: 1.35;
  }

  .gk-hero-type > span { grid-area: 1 / 1; }
  .gk-hero-sizer { visibility: hidden; }
  .gk-hero-typed { align-self: center; }
  .gk-hero-word-red { color: var(--hero-type-red); }
  .gk-hero-word-black { color: var(--hero-type-black); }
  .gk-hero-cursor {
    display: inline-block;
    width: 2.5px;
    height: 1.1em;
    margin-left: 0.25rem;
    vertical-align: text-bottom;
    background: var(--hero-type-red);
    animation: gk-hero-blink 1s steps(2, start) infinite;
  }
  @keyframes gk-hero-blink { to { visibility: hidden; } }

  .gk-hero .gk-hero-text {
    max-width: 32rem;
    font-size: clamp(0.9375rem, 0.85rem + 0.35vw, 1.125rem);
    font-weight: 600;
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
      border-radius: 0;
    }

    .gk-hero-content {
      align-self: stretch;
      justify-content: center;
      align-items: flex-start;
      max-width: 44rem;
      margin: 0;
      justify-self: start;
      padding: 2.5rem clamp(1.5rem, 4vw, 3rem) 2.5rem clamp(1.5rem, 4.5vw, 4rem);
      text-align: left;
      z-index: 3;
      background: linear-gradient(
        to right,
        var(--hero-fade-color) 0%,
        color-mix(in srgb, var(--hero-fade-color) 85%, transparent) 50%,
        transparent 100%
      );
    }

    .gk-hero .gk-hero-title {
      text-align: left;
    }

    .gk-hero-actions { justify-content: flex-start; }
    .gk-hero .gk-hero-actions > .gk-btn { flex: 0 1 auto; }
  }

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

const HeroVideo = memo(function HeroVideo({ src, reducedMotion, inView }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;

    if (reducedMotion || !inView) {
      video.pause();
      return undefined;
    }

    const playVideo = () => {
      if (!document.hidden && video.paused) {
        video.play().catch(() => {});
      }
    };

    const handleLoadedData = () => {
      playVideo();
    };

    video.addEventListener("loadeddata", handleLoadedData);
    document.addEventListener("visibilitychange", playVideo);
    playVideo();

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      document.removeEventListener("visibilitychange", playVideo);
    };
  }, [src, reducedMotion, inView]);

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay={!reducedMotion && inView}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      tabIndex={-1}
      className="gk-hero-video"
    />
  );
});

function renderMixedColorText(text) {
  const tokens = text.split(/(\s+)/);
  let wordIndex = 0;

  return tokens.map((token, idx) => {
    if (/^\s+$/.test(token)) {
      return <span key={`space-${idx}`}>{token}</span>;
    }

    const isRed = wordIndex % 2 === 0;
    wordIndex += 1;

    return (
      <span
        key={`word-${idx}`}
        className={isRed ? "gk-hero-word-red" : "gk-hero-word-black"}
      >
        {token}
      </span>
    );
  });
}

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

  const visibleText = reducedMotion ? phrase : phrase.slice(0, length);

  return (
    <p className="gk-hero-type">
      <span className="gk-hero-sr">{phrases.join(", ")}</span>
      {phrases.map((text) => (
        <span key={text} aria-hidden="true" className="gk-hero-sizer">
          {text}|
        </span>
      ))}
      <span aria-hidden="true" className="gk-hero-typed">
        {renderMixedColorText(visibleText)}
        {!reducedMotion && <span className="gk-hero-cursor" />}
      </span>
    </p>
  );
}

function useIsDesktopHero() {
  const getMatch = () => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(
      "(min-width: 1024px), (orientation: landscape) and (min-width: 768px), (orientation: landscape) and (min-width: 540px) and (max-height: 500px)"
    ).matches;
  };

  const [isDesktop, setIsDesktop] = useState(getMatch);

  useEffect(() => {
    const query = window.matchMedia(
      "(min-width: 1024px), (orientation: landscape) and (min-width: 768px), (orientation: landscape) and (min-width: 540px) and (max-height: 500px)"
    );
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

export default function HeroSection({ onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const { theme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const isDark = theme === "dark";
  const isDesktop = useIsDesktopHero();
  const lang = publicLang === "sw" ? "sw" : "en";
  const copy = COPY[lang];
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    ensureHeroStyles();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const colors = isDark
    ? {
        heading: "#f8fafc",
        body: "#e2e8f0",
        typeRed: "#ff5c5c",
        typeBlack: "#f8fafc",
      }
    : {
        heading: "#0f172a",
        body: "#1e293b",
        typeRed: "#c4161c",
        typeBlack: "#0f172a",
      };

  const themeVars = {
    "--hero-heading": colors.heading,
    "--hero-body": colors.body,
    "--hero-type-red": colors.typeRed,
    "--hero-type-black": colors.typeBlack,
    "--hero-fade-color": "var(--gk-surface)",
  };

  return (
    <section ref={sectionRef} className="gk-hero" style={themeVars}>
      {isDesktop && (
        <div className="gk-hero-video-bg" aria-hidden="true">
          <HeroVideo src={heroVideo} reducedMotion={reducedMotion} inView={inView} />
        </div>
      )}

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
            className="gk-btn gk-btn-red !rounded-xl"
          >
            {tp("homeBookCta") || copy.book}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("weddings-receptions")}
            className={`gk-btn !rounded-xl ${isDark ? "gk-btn-white" : "gk-btn-black"}`}
          >
            {tp("homeServicesCta") || copy.services}
          </button>
        </div>
      </div>

      {!isDesktop && (
        <div className="gk-hero-media" aria-hidden="true">
          <HeroVideo src={heroVideo} reducedMotion={reducedMotion} inView={inView} />
        </div>
      )}
    </section>
  );
}