export default function LoadingSpinner({ label = "Loading...", fullscreen = false }) {
  return (
    <div
      className={
        fullscreen
          ? "gk-page flex flex-col items-center justify-center gap-3 p-6"
          : "gk-surface-card flex flex-col items-center justify-center gap-3 p-8 text-center"
      }
      role="status"
      aria-live="polite"
    >
      <span
        className="inline-block w-9 h-9 rounded-full border-4 animate-spin"
        style={{
          borderColor: "var(--gk-border)",
          borderTopColor: "var(--gk-red)",
        }}
      />
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}