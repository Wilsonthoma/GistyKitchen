import { createPortal } from "react-dom";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

export default function LoadingSpinner({
  label = "Loading...",
  fullscreen = false,
  fullScreen = false,
}) {
  const isFullScreen = Boolean(fullscreen || fullScreen);

  const spinnerContent = (
    <div
      role="status"
      aria-live="polite"
      className={
        isFullScreen
          ? "fixed inset-0 z-50 flex min-h-screen w-screen flex-col items-center justify-center bg-[var(--gk-surface)]/75 backdrop-blur-[2px] px-4 text-center"
          : "flex min-h-[40vh] sm:min-h-[70vh] w-full flex-1 flex-col items-center justify-center rounded-xl bg-[var(--gk-surface)]/65 backdrop-blur-[2px] px-4 py-6 text-center"
      }
    >
      <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center">
        {/* Spinner ring — uses brand color, respects reduced motion via CSS */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-4 animate-spin gk-spinner-ring"
          style={{
            borderColor: "color-mix(in srgb, var(--gk-red) 22%, transparent)",
            borderTopColor: "var(--gk-red)",
          }}
        />
        <img
          src={logo}
          alt=""
          aria-hidden="true"
          className="relative h-10 w-10 sm:h-12 sm:w-12 object-contain"
        />
      </div>
      {label ? (
        <p className="mt-3 text-[11px] sm:text-sm font-medium opacity-85 leading-snug break-words max-w-xs">
          {label}
        </p>
      ) : null}

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .gk-spinner-ring { animation: none !important; opacity: 0.6; }
        }
      `}</style>
    </div>
  );

  if (isFullScreen && typeof document !== "undefined") {
    return createPortal(spinnerContent, document.body);
  }

  return spinnerContent;
}