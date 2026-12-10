import { useState } from "react";
import {
  DEFAULT_WORKSPACE_SETTINGS,
  WORKSPACE_SETTING_DEFINITIONS,
} from "../../config/adminWorkspaceConfig";

function buildSettingsState(sourceSettings, definitions) {
  return definitions.reduce((acc, item) => {
    acc[item.key] = Boolean(
      sourceSettings?.[item.key] ?? DEFAULT_WORKSPACE_SETTINGS[item.key]
    );
    return acc;
  }, {});
}

export default function SettingsView({
  roleText,
  initialSettings = null,
  settingDefinitions = WORKSPACE_SETTING_DEFINITIONS,
  onSaveSettings,
  onSettingsChange,
}) {
  const [settings, setSettings] = useState(() =>
    buildSettingsState(initialSettings, settingDefinitions)
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function handleToggle(key) {
    setSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (typeof onSettingsChange === "function") {
        onSettingsChange(next);
      }
      return next;
    });
    if (notice) setNotice("");
    if (error) setError("");
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");
    try {
      if (typeof onSaveSettings === "function") {
        await onSaveSettings(settings);
      }
      setNotice("Settings saved.");
    } catch (err) {
      setError(err?.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    const resetState = buildSettingsState(initialSettings, settingDefinitions);
    setSettings(resetState);
    if (typeof onSettingsChange === "function") {
      onSettingsChange(resetState);
    }
    setNotice("");
    setError("");
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 sm:space-y-6 min-w-0"
    >
      <section className="gk-card p-3 sm:p-6 space-y-3 sm:space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 sm:pb-3 min-w-0">
          <h2 className="text-base sm:text-xl font-extrabold break-words">
            Settings
          </h2>
          {roleText && (
            <span className="gk-badge-black text-[10px] sm:text-xs break-words">
              {roleText}
            </span>
          )}
        </div>

        {notice && (
          <div
            role="status"
            className="rounded-lg border px-2.5 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-xs font-bold break-words"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-black)",
            }}
          >
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg border px-2.5 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-xs font-bold break-words"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              borderColor: "var(--gk-red)",
              color: "var(--gk-black)",
            }}
          >
            {error}
          </div>
        )}

        <div
          className="rounded-xl border p-2.5 sm:p-4 grid grid-cols-2 sm:flex sm:flex-col gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold min-w-0"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-surface)",
          }}
        >
          {settingDefinitions.map((item) => (
            <label
              key={item.key}
              className="flex items-start sm:items-center gap-1.5 sm:gap-2.5 cursor-pointer min-w-0"
            >
              <input
                type="checkbox"
                checked={Boolean(settings[item.key])}
                onChange={() => handleToggle(item.key)}
                disabled={saving}
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 mt-0.5 sm:mt-0"
              />
              <span className="break-words leading-snug">{item.label}</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="gk-btn gk-btn-black px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold min-w-0 break-words"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className="gk-btn gk-btn-red px-2.5 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold min-w-0 break-words"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </section>
    </form>
  );
}