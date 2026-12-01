import { useCallback, useEffect, useState } from "react";
import { apiRequest, invalidateCatalogCache } from "../../api/adminApi";
import { formatKes } from "../../utils/formatters";
import LoadingSpinner from "../shared/LoadingSpinner";

const TABS = [
  { key: "packages", label: "Packages", endpoint: "/api/packages/" },
  { key: "menus", label: "Menu Items", endpoint: "/api/menu-items/" },
  { key: "services", label: "Services", endpoint: "/api/services/" },
  { key: "categories", label: "Categories", endpoint: "/api/event-categories/" },
  { key: "gallery", label: "Gallery", endpoint: "/api/gallery-items/" },
];

function slugify(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const EMPTY_FORMS = {
  packages: {
    name: "",
    subtitle: "",
    price_kes: "",
    per_guest: false,
    min_guests: "",
    featuresText: "",
    is_featured: false,
    sort_order: 0,
  },
  menus: {
    name: "",
    category: "main",
    description: "",
    price_kes: "",
    sort_order: 0,
  },
  services: {
    title: "",
    summary: "",
    icon_key: "",
    sort_order: 0,
  },
  categories: {
    name: "",
    slug: "",
    description: "",
    sort_order: 0,
  },
  gallery: {
    title: "",
    caption: "",
    image_url: "",
    sort_order: 0,
  },
};

export default function CatalogManagerView() {
  const [activeTab, setActiveTab] = useState("packages");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORMS.packages);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const currentTab = TABS.find((t) => t.key === activeTab) || TABS[0];

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest(currentTab.endpoint);
      setItems(Array.isArray(data) ? data : data?.results || []);
    } catch (err) {
      setItems([]);
      setError(err?.message || "Failed to load items.");
    } finally {
      setLoading(false);
    }
  }, [currentTab.endpoint]);

  useEffect(() => {
    setForm(EMPTY_FORMS[activeTab]);
    setEditingId(null);
    setFeedback("");
    setSearchQuery("");
    loadItems();
  }, [activeTab, loadItems]);

  function handleFieldChange(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (activeTab === "categories" && field === "name" && !editingId) {
        next.slug = slugify(value);
      }
      return next;
    });
  }

  function startEdit(item) {
    setEditingId(item.id);
    setFeedback("");
    setError("");
    if (activeTab === "packages") {
      setForm({
        name: item.name || "",
        subtitle: item.subtitle || "",
        price_kes: item.price_kes ?? "",
        per_guest: Boolean(item.per_guest),
        min_guests: item.min_guests ?? "",
        featuresText: Array.isArray(item.features)
          ? item.features.join("\n")
          : "",
        is_featured: Boolean(item.is_featured),
        sort_order: item.sort_order ?? 0,
      });
    } else if (activeTab === "menus") {
      setForm({
        name: item.name || "",
        category: item.category || "main",
        description: item.description || "",
        price_kes: item.price_kes ?? "",
        sort_order: item.sort_order ?? 0,
      });
    } else if (activeTab === "services") {
      setForm({
        title: item.title || "",
        summary: item.summary || "",
        icon_key: item.icon_key || "",
        sort_order: item.sort_order ?? 0,
      });
    } else if (activeTab === "categories") {
      setForm({
        name: item.name || "",
        slug: item.slug || "",
        description: item.description || "",
        sort_order: item.sort_order ?? 0,
      });
    } else {
      setForm({
        title: item.title || "",
        caption: item.caption || "",
        image_url: item.image_url || "",
        sort_order: item.sort_order ?? 0,
      });
    }
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORMS[activeTab]);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback("");
    setError("");

    const payload = { ...form };
    payload.sort_order = Number(form.sort_order || 0);

    if (activeTab === "packages") {
      payload.price_kes = Number(form.price_kes || 0);
      payload.min_guests = form.min_guests ? Number(form.min_guests) : null;
      payload.features = String(form.featuresText || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      delete payload.featuresText;
    } else if (activeTab === "menus") {
      payload.price_kes = Number(form.price_kes || 0);
    }

    try {
      const url = editingId
        ? `${currentTab.endpoint}${editingId}/`
        : currentTab.endpoint;
      const method = editingId ? "PATCH" : "POST";
      await apiRequest(url, { method, body: payload });
      invalidateCatalogCache();
      setFeedback(editingId ? "Updated." : "Added.");
      resetForm();
      await loadItems();
    } catch (err) {
      setError(err?.message || "Could not save item.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    setFeedback("");
    try {
      await apiRequest(`${currentTab.endpoint}${id}/`, { method: "DELETE" });
      invalidateCatalogCache();
      if (editingId === id) resetForm();
      setFeedback("Deleted.");
      await loadItems();
    } catch (err) {
      setError(err?.message || "Could not delete item.");
    }
  }

  const filteredItems = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const label = `${item.name || ""} ${item.title || ""} ${
      item.subtitle || ""
    } ${item.category || ""}`.toLowerCase();
    return label.includes(q);
  });

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Catalog tabs" className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={
                  isActive
                    ? "gk-btn gk-btn-red text-xs py-2 px-4"
                    : "gk-btn gk-btn-black text-xs py-2 px-4 opacity-75 hover:opacity-100"
                }
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <span className="text-xs font-bold tabular-nums opacity-70">
          {items.length} items
        </span>
      </div>

      {feedback && (
        <div
          className="rounded-lg px-4 py-2.5 text-xs font-bold border"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-black)",
          }}
        >
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg px-4 py-2.5 text-xs font-bold border"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 gk-card p-6 space-y-4 lg:sticky lg:top-20"
        >
          <div
            className="flex items-center justify-between pb-3 border-b"
            style={{ borderColor: "var(--gk-border)" }}
          >
            <h3 className="text-base font-extrabold">
              {editingId ? `Edit ${currentTab.label}` : `New ${currentTab.label}`}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold underline"
              >
                Cancel
              </button>
            )}
          </div>

          {activeTab === "packages" && (
            <>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Subtitle</span>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => handleFieldChange("subtitle", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Price (KES)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price_kes}
                    onChange={(e) =>
                      handleFieldChange("price_kes", e.target.value)
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
                    style={inputStyle}
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold">Min Guests</span>
                  <input
                    type="number"
                    min="1"
                    value={form.min_guests}
                    onChange={(e) =>
                      handleFieldChange("min_guests", e.target.value)
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
                    style={inputStyle}
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Features (One per line)</span>
                <textarea
                  rows={4}
                  value={form.featuresText}
                  onChange={(e) =>
                    handleFieldChange("featuresText", e.target.value)
                  }
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <div className="flex flex-wrap gap-4 text-xs font-bold pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.per_guest}
                    onChange={(e) =>
                      handleFieldChange("per_guest", e.target.checked)
                    }
                  />
                  Per Guest
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      handleFieldChange("is_featured", e.target.checked)
                    }
                  />
                  Featured
                </label>
              </div>
            </>
          )}

          {activeTab === "menus" && (
            <>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Category</span>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) =>
                      handleFieldChange("category", e.target.value)
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold">Price (KES)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price_kes}
                    onChange={(e) =>
                      handleFieldChange("price_kes", e.target.value)
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
                    style={inputStyle}
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Description</span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    handleFieldChange("description", e.target.value)
                  }
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>
            </>
          )}

          {activeTab === "services" && (
            <>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Title</span>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => handleFieldChange("title", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Summary</span>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => handleFieldChange("summary", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>
            </>
          )}

          {activeTab === "categories" && (
            <>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Slug</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => handleFieldChange("slug", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Description</span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    handleFieldChange("description", e.target.value)
                  }
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>
            </>
          )}

          {activeTab === "gallery" && (
            <>
              <label className="block space-y-1">
                <span className="text-xs font-bold">Title</span>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => handleFieldChange("title", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Image URL</span>
                <input
                  type="url"
                  required
                  value={form.image_url}
                  onChange={(e) =>
                    handleFieldChange("image_url", e.target.value)
                  }
                  placeholder="https://..."
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Caption</span>
                <input
                  type="text"
                  value={form.caption}
                  onChange={(e) => handleFieldChange("caption", e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </label>
            </>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-bold">Sort Order</span>
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) =>
                handleFieldChange("sort_order", Number(e.target.value || 0))
              }
              className="w-28 rounded-lg border px-3 py-2 text-sm tabular-nums"
              style={inputStyle}
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="gk-btn gk-btn-red w-full py-2.5 text-xs font-extrabold"
          >
            {saving ? "Saving..." : editingId ? "Update" : "Save"}
          </button>
        </form>

        <section className="lg:col-span-7 space-y-4">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${currentTab.label.toLowerCase()}...`}
            className="w-full rounded-xl border px-4 py-2.5 text-sm"
            style={inputStyle}
          />

          {loading ? (
            <LoadingSpinner />
          ) : filteredItems.length === 0 ? (
            <div
              className="gk-card p-8 text-center text-sm border border-dashed opacity-75"
              style={{ borderColor: "var(--gk-border)" }}
            >
              No items found.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="gk-card p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 max-w-md">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-extrabold text-base">
                        {item.name || item.title}
                      </h4>
                      {item.is_featured && (
                        <span className="gk-badge-red">Featured</span>
                      )}
                      {item.category && (
                        <span className="gk-badge-black">{item.category}</span>
                      )}
                    </div>

                    {(item.subtitle ||
                      item.summary ||
                      item.description ||
                      item.caption) && (
                      <p className="text-xs opacity-75 line-clamp-2">
                        {item.subtitle ||
                          item.summary ||
                          item.description ||
                          item.caption}
                      </p>
                    )}

                    {item.price_kes !== undefined && item.price_kes !== null && (
                      <p
                        className="text-sm font-extrabold tabular-nums pt-0.5"
                        style={{ color: "var(--gk-red)" }}
                      >
                        {formatKes(item.price_kes)}
                        {item.per_guest ? " / guest" : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="gk-btn gk-btn-black text-xs py-1.5 px-3"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="gk-btn gk-btn-red text-xs py-1.5 px-3"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}