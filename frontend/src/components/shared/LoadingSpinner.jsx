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
          : "flex min-h-[70vh] w-full flex-1 flex-col items-center justify-center rounded-xl bg-[var(--gk-surface)]/65 backdrop-blur-[2px] px-4 py-6 text-center"
      }
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-4 border-amber-200/80 border-t-amber-600 animate-spin"
        />
        <img
          src={logo}
          alt="GistyKitchen"
          className="relative h-12 w-12 object-contain"
        />
      </div>
      {label ? (
        <p className="mt-3 text-sm font-medium opacity-85">{label}</p>
      ) : null}
    </div>
  );

  if (isFullScreen && typeof document !== "undefined") {
    return createPortal(spinnerContent, document.body);
  }

  return spinnerContent;
}