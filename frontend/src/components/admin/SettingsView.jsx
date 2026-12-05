import { useEffect, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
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
  const { tp } = usePublicLanguage();
  const [settings, setSettings] = useState(() =>
    buildSettingsState(initialSettings, settingDefinitions)
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setSettings(buildSettingsState(initialSettings, settingDefinitions));
  }, [initialSettings, settingDefinitions]);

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
      setNotice(tp("Settings saved."));
    } catch (err) {
      setError(err?.message || tp("Could not save settings."));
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
    <form onSubmit={handleSave} className="space-y-6">
      <section className="gk-card p-6 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
          style={{ borderColor: "var(--gk-border)" }}
        >
          <h2 className="text-lg sm:text-xl font-extrabold">
            {tp("Settings")}
          </h2>
          {roleText && <span className="gk-badge-black">{tp(roleText)}</span>}
        </div>

        {notice && (
          <div
            role="status"
            className="rounded-lg border px-4 py-2.5 text-xs font-bold"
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
            className="rounded-lg border px-4 py-2.5 text-xs font-bold"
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
          className="rounded-xl border p-4 space-y-3 text-xs font-bold"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-surface)",
          }}
        >
          {settingDefinitions.map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={Boolean(settings[item.key])}
                onChange={() => handleToggle(item.key)}
                disabled={saving}
              />
              <span>{tp(item.label)}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="gk-btn gk-btn-black px-4 py-2 text-xs font-extrabold"
          >
            {tp("Reset")}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="gk-btn gk-btn-red px-5 py-2 text-xs font-extrabold"
          >
            {saving ? tp("Saving...") : tp("Save")}
          </button>
        </div>
      </section>
    </form>
  );
}