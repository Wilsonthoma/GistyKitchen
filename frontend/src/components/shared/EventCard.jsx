import { useEffect, useRef, useState } from "react";
import { useTheme } from "../../context/ThemeContext";

const DEFAULT_API_BASE =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? `http://${window.location.hostname}:8000`
    : "";

const API_BASE =
  (
    (typeof import.meta !== "undefined" &&
      (import.meta.env?.VITE_API_URL ||
        import.meta.env?.VITE_API_BASE ||
        import.meta.env?.VITE_API_BASE_URL)) ||
    DEFAULT_API_BASE
  )
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");

function resolveMediaUrl(src) {
  if (!src) return null;
  const trimmed = String(src).trim();
  if (!trimmed) return null;
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) return trimmed;
  if (!API_BASE) return trimmed;
  return trimmed.startsWith("/")
    ? `${API_BASE}${trimmed}`
    : `${API_BASE}/${trimmed.replace(/^\/+/, "")}`;
}

export default function EventCard({
  id,
  title,
  caption,
  category,
  variant = "default",
  imageUrl,
  videoUrl,
  videoAutoPlay = true,
  venue,
  county,
  date,
  price,
  priceSuffix = "",
  originalPrice,
  isFeatured = false,
  isSaved = false,
  onSave,
  onBook,
  onSelect,
  href,
  saveLabel = "Save",
  savedLabel = "Saved",
  detailsLabel = "View Details",
  bookLabel = "Book Now",
  featuredLabel = "Featured",
  className = "",
  compact = false,
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const resolvedImageUrl = resolveMediaUrl(imageUrl);
  const resolvedVideoUrl = resolveMediaUrl(videoUrl);
  const [failedImage, setFailedImage] = useState("");
  const [failedVideo, setFailedVideo] = useState("");
  const [videoInView, setVideoInView] = useState(false);
  const videoRef = useRef(null);
  const supportsIntersectionObserver =
    typeof IntersectionObserver !== "undefined";

  useEffect(() => {
    setFailedImage("");
  }, [resolvedImageUrl]);

  useEffect(() => {
    setFailedVideo("");
  }, [resolvedVideoUrl]);

  const imgFailed =
    Boolean(resolvedImageUrl) && failedImage === resolvedImageUrl;
  const videoFailed =
    Boolean(resolvedVideoUrl) && failedVideo === resolvedVideoUrl;
  const showImage = Boolean(resolvedImageUrl) && !imgFailed;
  const showVideo = Boolean(resolvedVideoUrl) && !videoFailed;
  const displayCaption = caption ?? category ?? "";

  useEffect(() => {
    const video = videoRef.current;
    if (!showVideo || !video) return undefined;
    video.load();
    if (!supportsIntersectionObserver) {
      setVideoInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setVideoInView(entry.isIntersecting),
      { rootMargin: "160px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [resolvedVideoUrl, showVideo, supportsIntersectionObserver]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) return;
    const shouldPlay =
      videoAutoPlay && (videoInView || !supportsIntersectionObserver);
    if (!shouldPlay) {
      video.pause();
      return;
    }

    video.play().catch(() => {});
  }, [
    resolvedVideoUrl,
    showVideo,
    supportsIntersectionObserver,
    videoAutoPlay,
    videoInView,
  ]);

  const showMeta = variant !== "gallery" && variant !== "partner";
  const showPrice =
    variant !== "gallery" &&
    variant !== "partner" &&
    price !== undefined &&
    price !== null;
  const showActions =
    variant !== "gallery" &&
    variant !== "partner" &&
    Boolean(href || onSelect || onBook);

  const handleCardClick = () => {
    if (onSelect) onSelect(id);
  };

  const handleKeyDown = (e) => {
    if (!onSelect) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick();
    }
  };

  const cardSurfaceStyle = {
    backgroundColor: isDark ? "#3A3A3A" : "#ffffff",
    borderColor: isDark ? "#4B5563" : "#f1f5f9",
    boxShadow: isDark
      ? "0 4px 10px -2px rgba(0, 0, 0, 0.35)"
      : "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
  };

  const bottomFadeStyle = {
    background: isDark
      ? "linear-gradient(to bottom, rgba(58, 58, 58, 0) 0%, #3A3A3A 100%)"
      : "linear-gradient(to bottom, rgba(255, 255, 255, 0) 0%, #ffffff 100%)",
  };

  const bodySurfaceStyle = {
    backgroundColor: isDark ? "#3A3A3A" : "#ffffff",
  };

  const actionsSurfaceStyle = {
    backgroundColor: isDark ? "#3A3A3A" : "#ffffff",
    borderColor: isDark ? "#4B5563" : "#f1f5f9",
  };

  const isInteractive = Boolean(onSelect || href);

  return (
    <article
      onClick={onSelect ? handleCardClick : undefined}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      tabIndex={isInteractive ? 0 : -1}
      role={isInteractive ? "button" : "article"}
      aria-label={title}
      style={cardSurfaceStyle}
      className={`group relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#f59e0b] hover:shadow-[0_0_0_2px_#f59e0b,0_12px_20px_-8px_rgba(0,0,0,0.18)] focus-visible:outline-2 focus-visible:outline-[var(--gk-red)] focus-visible:outline-offset-2 ${
        isInteractive ? "cursor-pointer" : ""
      } ${className}`}
    >
      {/* Media — fixed aspect ratio so cards never grow taller than peers */}
      <div
        className="relative z-[1] w-full shrink-0 overflow-hidden aspect-[4/3]"
        style={{
          backgroundColor: isDark ? "#2B2B2B" : "#f1f5f9",
        }}
      >
        {showVideo ? (
          <video
            ref={videoRef}
            src={resolvedVideoUrl}
            poster={showImage ? resolvedImageUrl : undefined}
            autoPlay={videoAutoPlay}
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setFailedVideo(resolvedVideoUrl)}
            aria-label={`Video: ${title}`}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : showImage ? (
          <img
            src={resolvedImageUrl}
            alt={title}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setFailedImage(resolvedImageUrl)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: isDark
                ? "linear-gradient(135deg, #d97706, #b45309)"
                : "linear-gradient(135deg, #f59e0b, #ec6408)",
            }}
          />
        )}

        <div
          aria-hidden="true"
          style={bottomFadeStyle}
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-[5] h-6"
        />

        {isFeatured && (
          <span
            className="absolute top-2.5 left-2.5 z-20 rounded-md px-2 py-0.5 text-[0.6rem] sm:text-[0.65rem] font-bold tracking-wide text-white uppercase shadow"
            style={{
              background: "linear-gradient(135deg, #f59e0b, #ec6408)",
            }}
          >
            {featuredLabel}
          </span>
        )}

        {onSave && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSave(id);
            }}
            aria-pressed={isSaved}
            aria-label={isSaved ? savedLabel : saveLabel}
            style={{
              backgroundColor: isSaved
                ? "#ef4444"
                : isDark
                  ? "rgba(24, 24, 27, 0.8)"
                  : "rgba(0, 0, 0, 0.6)",
            }}
            className="absolute top-2.5 right-2.5 z-[100] flex items-center rounded-full px-2.5 py-1 text-[0.65rem] font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:bg-[#ef4444]"
          >
            <span>{isSaved ? savedLabel : saveLabel}</span>
          </button>
        )}
      </div>

      {/* Body — flex-grow so cards of different heights align */}
      <div
        style={bodySurfaceStyle}
        className="relative z-10 flex min-w-0 flex-grow flex-col gap-1 px-3 pt-2.5 pb-2.5 transition-colors duration-300 sm:px-4 sm:pt-3 sm:pb-3 overflow-hidden"
      >
        <h3
          style={{
            color: isDark ? "#f8fafc" : "#1e293b",
          }}
          className={`text-[13px] sm:text-sm md:text-base leading-snug font-bold whitespace-normal break-words transition-colors duration-200 group-hover:text-[#f59e0b] line-clamp-2`}
        >
          {href ? (
            <a
              href={href}
              onClick={(e) => {
                if (onSelect) {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelect(id);
                }
              }}
              className="focus:outline-none"
            >
              {title}
            </a>
          ) : (
            title
          )}
        </h3>

        {displayCaption && (
          <p
            style={{
              color: isDark ? "#cbd5e1" : "#475569",
            }}
            className="text-[11px] sm:text-xs leading-relaxed whitespace-normal break-words transition-colors duration-300 line-clamp-2"
          >
            {displayCaption}
          </p>
        )}

        {showMeta && (venue || county || date) && (
          <div
            style={{
              color: isDark ? "#94a3b8" : "#64748b",
            }}
            className="mt-0.5 flex flex-col gap-0.5 text-[10px] sm:text-[0.7rem] whitespace-normal break-words transition-colors duration-300"
          >
            {venue && <span className="break-words line-clamp-1">{venue}</span>}
            {county && <span className="break-words line-clamp-1">{county}</span>}
            {date && <span className="break-words line-clamp-1">{date}</span>}
          </div>
        )}

        {showPrice && (
          <div className="mt-auto flex flex-wrap items-baseline gap-1.5 pt-1.5">
            <span
              style={{
                color: isDark ? "#fb923c" : "#ec6408",
              }}
              className="text-sm sm:text-base font-extrabold tabular-nums"
            >
              KES {Number(price).toLocaleString()}
              {priceSuffix ? ` ${priceSuffix}` : ""}
            </span>
            {originalPrice && Number(originalPrice) > Number(price) && (
              <span
                style={{
                  color: isDark ? "#94a3b8" : "#94a3b8",
                }}
                className="text-[0.65rem] sm:text-[0.7rem] font-normal line-through"
              >
                KES {Number(originalPrice).toLocaleString()}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Actions — one row, buttons share width */}
      {showActions && (
        <div
          style={actionsSurfaceStyle}
          className="relative z-[100] flex gap-1.5 sm:gap-2 px-3 pt-1.5 pb-2.5 sm:px-4 sm:pb-3 transition-colors duration-300"
        >
          {(href || onSelect) && (
            <a
              href={href || "#"}
              onClick={(e) => {
                if (onSelect) {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelect(id);
                }
              }}
              style={{
                backgroundColor: isDark ? "#2B2B2B" : "#f1f5f9",
                borderColor: isDark ? "#52525b" : "#e2e8f0",
                color: isDark ? "#e2e8f0" : "#475569",
              }}
              className="flex flex-1 items-center justify-center rounded-lg border px-2 py-1.5 text-[0.65rem] sm:text-[0.7rem] font-semibold transition-all duration-200 hover:-translate-y-px hover:opacity-90 whitespace-nowrap"
            >
              {detailsLabel}
            </a>
          )}
          {onBook && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onBook(id);
              }}
              style={{
                background: "linear-gradient(135deg, #f59e0b, #ec6408)",
              }}
              className="flex flex-1 items-center justify-center rounded-lg px-2 py-1.5 text-[0.65rem] sm:text-[0.7rem] font-semibold text-white shadow-sm shadow-orange-500/15 transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:shadow-orange-500/25 whitespace-nowrap"
            >
              {bookLabel}
            </button>
          )}
        </div>
      )}
    </article>
  );
}