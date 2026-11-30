import { useCallback, useEffect, useState } from "react";
import { apiRequest, formatKes, invalidateCatalogCache } from "../../api/adminApi";
import LoadingSpinner from "../shared/LoadingSpinner";

const TABS = [
  { key: "packages", label: "Packages (KES)", endpoint: "/packages/" },
  { key: "menus", label: "Menu Items (KES)", endpoint: "/menu-items/" },
  { key: "services", label: "Services", endpoint: "/services/" },
  { key: "categories", label: "Event Categories", endpoint: "/event-categories/" },
  { key: "gallery", label: "Gallery", endpoint: "/gallery-items/" },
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
    video_url: "",
    sort_order: 0,
    imageFile: null,
    videoFile: null,
  },
};

export default function CatalogManagerView() {
  const [activeTab, setActiveTab] = useState("packages");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORMS.packages);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const currentTab = TABS.find((t) => t.key === activeTab) || TABS[0];

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest(currentTab.endpoint);
      setItems(Array.isArray(data) ? data : data?.results || []);
    } catch (err) {
      setError(err.message || "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }, [currentTab]);

  useEffect(() => {
    setEditingId(null);
    setForm(EMPTY_FORMS[activeTab]);
    setNotice("");
    loadItems();
  }, [activeTab, loadItems]);

  const startEdit = (item) => {
    setEditingId(item.id);
    setNotice("");
    setError("");
    if (activeTab === "packages") {
      setForm({
        name: item.name || "",
        subtitle: item.subtitle || "",
        price_kes: item.price_kes ?? "",
        per_guest: Boolean(item.per_guest),
        min_guests: item.min_guests ?? "",
        featuresText: Array.isArray(item.features) ? item.features.join("\n") : "",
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
    } else if (activeTab === "gallery") {
      setForm({
        title: item.title || "",
        caption: item.caption || "",
        image_url: item.image_url || "",
        video_url: item.video_url || "",
        sort_order: item.sort_order ?? 0,
        imageFile: null,
        videoFile: null,
      });
    }
  };

  const handleDelete = async (id) => {
    setError("");
    setNotice("");
    try {
      await apiRequest(`${currentTab.endpoint}${id}/`, {
        method: "DELETE",
      });
      invalidateCatalogCache();
      setNotice("Record deleted and catalog cache cleared.");
      await loadItems();
    } catch (err) {
      setError(err.message || "Failed to delete record.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const isMultipart = activeTab === "gallery";
      let body;

      if (activeTab === "packages") {
        body = {
          name: form.name.trim(),
          subtitle: form.subtitle.trim(),
          price_kes: Number(form.price_kes),
          per_guest: Boolean(form.per_guest),
          min_guests: form.min_guests === "" ? null : Number(form.min_guests),
          features: form.featuresText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          is_featured: Boolean(form.is_featured),
          sort_order: Number(form.sort_order) || 0,
        };
      } else if (activeTab === "menus") {
        body = {
          name: form.name.trim(),
          category: form.category,
          description: form.description.trim(),
          price_kes: form.price_kes === "" ? null : Number(form.price_kes),
          sort_order: Number(form.sort_order) || 0,
        };
      } else if (activeTab === "services") {
        body = {
          title: form.title.trim(),
          summary: form.summary.trim(),
          icon_key: form.icon_key.trim(),
          sort_order: Number(form.sort_order) || 0,
        };
      } else if (activeTab === "categories") {
        const cleanName = form.name.trim();
        body = {
          name: cleanName,
          slug: (form.slug || slugify(cleanName)).trim(),
          description: form.description.trim(),
          sort_order: Number(form.sort_order) || 0,
        };
      } else if (activeTab === "gallery") {
        const fd = new FormData();
        fd.append("title", form.title.trim());
        fd.append("caption", form.caption.trim());
        fd.append("image_url", form.image_url.trim());
        fd.append("video_url", form.video_url.trim());
        fd.append("sort_order", String(Number(form.sort_order) || 0));
        if (form.imageFile) fd.append("image", form.imageFile);
        if (form.videoFile) fd.append("video", form.videoFile);
        body = fd;
      }

      const url = editingId
        ? `${currentTab.endpoint}${editingId}/`
        : currentTab.endpoint;
      const method = editingId ? "PATCH" : "POST";

      await apiRequest(url, {
        method,
        body,
        isMultipart,
      });

      invalidateCatalogCache();
      setEditingId(null);
      setForm(EMPTY_FORMS[activeTab]);
      setNotice(
        editingId
          ? "Updated record and refreshed catalog cache."
          : "Created record and refreshed catalog cache."
      );
      await loadItems();
    } catch (err) {
      setError(err.message || "Unable to save record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      className="w-full min-w-0 max-w-full space-y-6 px-4 py-6 sm:px-6"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="gk-page-title">Catalog &amp; Gallery Manager</h1>
          <p className="text-xs opacity-80">
            Changes sync directly with PostgreSQL and power the public pages (KES / Africa/Nairobi).
          </p>
        </div>
        <button
          type="button"
          onClick={loadItems}
          className="gk-btn gk-btn-surface"
        >
          Refresh List
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`gk-btn ${active ? "gk-btn-primary" : "gk-btn-surface"}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="gk-card p-4 text-sm font-bold"
          style={{ borderColor: "var(--gk-red)", color: "var(--gk-red)" }}
        >
          {error}
        </div>
      )}

      {notice && (
        <div className="gk-card p-4 text-sm font-semibold">
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="gk-card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">
            {editingId ? `Edit ${currentTab.label}` : `Add ${currentTab.label}`}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORMS[activeTab]);
              }}
              className="gk-btn gk-btn-surface text-xs"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {activeTab === "packages" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              required
              placeholder="Package Name (e.g., Classic Buffet)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="gk-input"
            />
            <input
              placeholder="Subtitle / Summary"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="gk-input"
            />
            <input
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="Price (KES)"
              value={form.price_kes}
              onChange={(e) => setForm({ ...form, price_kes: e.target.value })}
              className="gk-input"
            />
            <input
              type="number"
              min="1"
              placeholder="Minimum Guests (optional)"
              value={form.min_guests}
              onChange={(e) => setForm({ ...form, min_guests: e.target.value })}
              className="gk-input"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              className="gk-input"
            />
            <div className="flex flex-wrap items-center gap-6 px-1">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.per_guest}
                  onChange={(e) => setForm({ ...form, per_guest: e.target.checked })}
                />
                Per Guest
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                />
                Featured on Home
              </label>
            </div>
            <textarea
              rows={3}
              placeholder="Features (one per line)"
              value={form.featuresText}
              onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
              className="gk-input md:col-span-2"
            />
          </div>
        )}

        {activeTab === "menus" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              required
              placeholder="Dish / Item Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="gk-input"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="gk-input"
            >
              <option value="main">Main Dish</option>
              <option value="side">Side &amp; Accompaniment</option>
              <option value="drink">Drink &amp; Beverage</option>
              <option value="dessert">Dessert</option>
            </select>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Price (KES, optional)"
              value={form.price_kes}
              onChange={(e) => setForm({ ...form, price_kes: e.target.value })}
              className="gk-input"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              className="gk-input"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="gk-input md:col-span-2"
            />
          </div>
        )}

        {activeTab === "services" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              required
              placeholder="Service Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="gk-input"
            />
            <input
              placeholder="Icon Key (optional)"
              value={form.icon_key}
              onChange={(e) => setForm({ ...form, icon_key: e.target.value })}
              className="gk-input"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              className="gk-input"
            />
            <textarea
              required
              rows={2}
              placeholder="Service Summary"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="gk-input md:col-span-2"
            />
          </div>
        )}

        {activeTab === "categories" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              required
              placeholder="Event Category Name (e.g., Corporate Events)"
              value={form.name}
              onChange={(e) => {
                const nextName = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name: nextName,
                  slug: prev.slug ? prev.slug : slugify(nextName),
                }));
              }}
              className="gk-input"
            />
            <input
              required
              placeholder="Slug (e.g., corporate-events)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="gk-input"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              className="gk-input"
            />
            <textarea
              rows={2}
              placeholder="Highlight Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="gk-input md:col-span-2"
            />
          </div>
        )}

        {activeTab === "gallery" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              required
              placeholder="Gallery Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="gk-input"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              className="gk-input"
            />
            <div className="space-y-1">
              <label className="block text-xs font-semibold">Upload Image File</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setForm({ ...form, imageFile: e.target.files?.[0] || null })
                }
                className="gk-input"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold">Upload Video File</label>
              <input
                type="file"
                accept="video/*"
                onChange={(e) =>
                  setForm({ ...form, videoFile: e.target.files?.[0] || null })
                }
                className="gk-input"
              />
            </div>
            <input
              placeholder="Fallback Image URL (https://...)"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              className="gk-input"
            />
            <input
              placeholder="Fallback Video URL (https://...)"
              value={form.video_url}
              onChange={(e) => setForm({ ...form, video_url: e.target.value })}
              className="gk-input"
            />
            <textarea
              rows={2}
              placeholder="Caption"
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              className="gk-input md:col-span-2"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="gk-btn gk-btn-primary"
        >
          {saving ? "Saving..." : editingId ? "Update Record" : "Create Record"}
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label={`Loading ${currentTab.label}...`} />
      ) : items.length === 0 ? (
        <div className="gk-card p-6 text-center text-sm">
          No items found in {currentTab.label}.
        </div>
      ) : (
        <div className="gk-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-3">Title / Name</th>
                <th className="p-3">Details</th>
                <th className="p-3">Order</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-white/5">
                  <td className="p-3 font-semibold">{item.name || item.title}</td>
                  <td className="p-3 text-xs opacity-85">
                    {activeTab === "packages" &&
                      `${formatKes(item.price_kes)}${
                        item.per_guest ? " / guest" : ""
                      }${item.is_featured ? " • Featured" : ""}`}
                    {activeTab === "menus" &&
                      `${item.category_label || item.category}${
                        item.price_kes ? ` • ${formatKes(item.price_kes)}` : ""
                      }`}
                    {activeTab === "services" && (item.summary || "—")}
                    {activeTab === "categories" &&
                      `${item.slug}${item.description ? ` — ${item.description}` : ""}`}
                    {activeTab === "gallery" &&
                      (item.resolved_image_url
                        ? "Image ready"
                        : item.resolved_video_url
                        ? "Video ready"
                        : item.caption || "No media")}
                  </td>
                  <td className="p-3">{item.sort_order ?? 0}</td>
                  <td className="p-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="gk-btn gk-btn-surface text-xs"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="gk-btn gk-btn-surface text-xs"
                        style={{ color: "var(--gk-red)" }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}