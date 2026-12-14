import { useEffect, useState } from "react";
import { cateringApi } from "../../api/client";
import LoadingSpinner from "../shared/LoadingSpinner";

const INITIAL_FORM = {
  name: "",
  code: "",
  category: "Serving Equipment",
  quantity_available: 1,
  is_active: true,
};

const fieldStyle = {
  backgroundColor: "var(--gk-input-bg)",
  borderColor: "var(--gk-input-border)",
  color: "var(--gk-text-body)",
  borderRadius: "var(--gk-radius-md)",
};

export default function CompanyAssetsPanel({ onAssetsChanged }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  async function loadAssets() {
    setLoading(true);
    setError("");
    try {
      const data = await cateringApi.listAssets();
      setAssets(Array.isArray(data) ? data : data?.results || []);
    } catch (err) {
      setError(err?.message || "Failed to load company assets.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssets();
  }, []);

  async function handleCreateAsset(e) {
    e.preventDefault();
    setError("");
    setFeedback("");

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setError("Asset name is required.");
      return;
    }

    setSaving(true);
    try {
      const created = await cateringApi.createAsset({
        name: trimmedName,
        code: form.code.trim(),
        category: form.category.trim(),
        quantity_available: Math.max(0, Number(form.quantity_available) || 0),
        is_active: Boolean(form.is_active),
      });

      setAssets((prev) => [...prev, created]);
      setForm(INITIAL_FORM);
      setFeedback(`Added "${created.name}" to company assets.`);
      if (onAssetsChanged) {
        await onAssetsChanged();
      }
    } catch (err) {
      setError(err?.message || "Could not create asset.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(asset) {
    setError("");
    setFeedback("");
    try {
      const updated = await cateringApi.updateAsset(asset.id, {
        is_active: !asset.is_active,
      });
      setAssets((prev) =>
        prev.map((item) => (item.id === asset.id ? updated : item))
      );
      setFeedback(
        `"${updated.name}" is now ${updated.is_active ? "active" : "inactive"}.`
      );
      if (onAssetsChanged) {
        await onAssetsChanged();
      }
    } catch (err) {
      setError(err?.message || "Could not update asset status.");
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <section
        className="gk-card border p-3.5 sm:p-5 space-y-4 min-w-0"
        style={{
          backgroundColor: "var(--gk-white)",
          borderColor: "var(--gk-border)",
        }}
      >
        <div>
          <h2>Add Company Asset</h2>
          <p className="gk-muted-text mt-0.5">
            Register inventory items so they appear in event allocation checkboxes with per-event quantity fields.
          </p>
        </div>

        <form
          onSubmit={handleCreateAsset}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <label className="space-y-1 text-xs font-bold lg:col-span-2">
            <span style={{ color: "var(--gk-text-heading)" }}>Asset Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g., Dinner Plates"
              style={fieldStyle}
              className="w-full border px-3 py-2 text-xs"
              required
            />
          </label>

          <label className="space-y-1 text-xs font-bold">
            <span style={{ color: "var(--gk-text-heading)" }}>Asset Code</span>
            <input
              type="text"
              value={form.code}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, code: e.target.value }))
              }
              placeholder="AST-PLT-01"
              style={fieldStyle}
              className="w-full border px-3 py-2 text-xs"
            />
          </label>

          <label className="space-y-1 text-xs font-bold">
            <span style={{ color: "var(--gk-text-heading)" }}>Category</span>
            <input
              type="text"
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, category: e.target.value }))
              }
              placeholder="Tableware"
              style={fieldStyle}
              className="w-full border px-3 py-2 text-xs"
            />
          </label>

          <label className="space-y-1 text-xs font-bold">
            <span style={{ color: "var(--gk-text-heading)" }}>
              Available Quantity
            </span>
            <input
              type="number"
              min="0"
              value={form.quantity_available}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  quantity_available: e.target.value,
                }))
              }
              style={fieldStyle}
              className="w-full border px-3 py-2 text-xs tabular-nums"
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-bold sm:col-span-2 lg:col-span-3">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, is_active: e.target.checked }))
              }
              className="w-4 h-4"
              style={{ accentColor: "var(--gk-red)" }}
            />
            <span>Active in event allocation list</span>
          </label>

          <div className="sm:col-span-2 lg:col-span-2 lg:justify-self-end">
            <button
              type="submit"
              disabled={saving}
              className="gk-btn gk-btn-red"
            >
              {saving ? "Saving Asset..." : "Add Company Asset"}
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="rounded-lg border p-2.5 text-xs font-bold"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              borderColor: "var(--gk-red)",
              color: "var(--gk-black)",
            }}
          >
            {error}
          </div>
        )}
        {feedback && (
          <p
            role="status"
            className="text-xs font-bold"
            style={{ color: "var(--gk-text-heading)" }}
          >
            {feedback}
          </p>
        )}
      </section>

      <section
        className="gk-card border p-3.5 sm:p-5 space-y-3 min-w-0"
        style={{
          backgroundColor: "var(--gk-white)",
          borderColor: "var(--gk-border)",
        }}
      >
        <h3>Company Asset Inventory ({assets.length})</h3>

        {loading ? (
          <LoadingSpinner label="Loading assets..." />
        ) : assets.length === 0 ? (
          <p className="gk-muted-text">No company assets found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr
                  className="border-b text-left"
                  style={{
                    borderColor: "var(--gk-border)",
                    color: "var(--gk-text-heading)",
                  }}
                >
                  <th className="py-2 pr-3 font-extrabold">Asset</th>
                  <th className="py-2 pr-3 font-extrabold">Code</th>
                  <th className="py-2 pr-3 font-extrabold">Category</th>
                  <th className="py-2 pr-3 font-extrabold">Available Qty</th>
                  <th className="py-2 pr-3 font-extrabold">Status</th>
                  <th className="py-2 text-right font-extrabold">Action</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr
                    key={asset.id}
                    className="border-b"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
                    <td className="py-2 pr-3 font-bold">{asset.name}</td>
                    <td
                      className="py-2 pr-3"
                      style={{ color: "var(--gk-text-muted)" }}
                    >
                      {asset.code || "—"}
                    </td>
                    <td
                      className="py-2 pr-3"
                      style={{ color: "var(--gk-text-muted)" }}
                    >
                      {asset.category || "—"}
                    </td>
                    <td className="py-2 pr-3 tabular-nums font-bold">
                      {asset.quantity_available ?? 0}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={
                          asset.is_active ? "gk-badge-black" : "gk-badge-red"
                        }
                      >
                        {asset.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(asset)}
                        className="gk-btn gk-btn-white"
                      >
                        {asset.is_active ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}