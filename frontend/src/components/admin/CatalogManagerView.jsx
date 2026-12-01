import { useCallback, useEffect, useState } from "react";
import { apiRequest, invalidateCatalogCache } from "../../api/adminApi";
import {
  buildCatalogPayload,
  EMPTY_FORMS,
  itemToForm,
  slugify,
  TABS,
} from "./catalog/catalogConfig";
import CatalogItemForm from "./catalog/CatalogItemForm";
import CatalogItemList from "./catalog/CatalogItemList";

export default function CatalogManagerView() {
  const [activeTab, setActiveTab] = useState("packages");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORMS.packages);
  const [previewUrl, setPreviewUrl] = useState("");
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
    setPreviewUrl("");
    setEditingId(null);
    setFeedback("");
    setSearchQuery("");
    loadItems();
  }, [activeTab, loadItems]);

  function handleFieldChange(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (
        (activeTab === "categories" || activeTab === "blog") &&
        field === "title" &&
        !editingId
      ) {
        next.slug = slugify(value);
      }
      if (activeTab === "categories" && field === "name" && !editingId) {
        next.slug = slugify(value);
      }
      return next;
    });
  }

  function handleFileChange(file, nextPreview) {
    setForm((prev) => ({ ...prev, imageFile: file }));
    setPreviewUrl(nextPreview);
  }

  function handleUrlChange(urlValue, nextPreview) {
    setForm((prev) => ({ ...prev, image_url: urlValue }));
    setPreviewUrl(nextPreview);
  }

  function startEdit(item) {
    setEditingId(item.id);
    setFeedback("");
    setError("");
    setPreviewUrl(item.image_url || item.image || "");
    setForm(itemToForm(activeTab, item));
  }

  function resetForm() {
    setEditingId(null);
    setPreviewUrl("");
    setForm(EMPTY_FORMS[activeTab]);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback("");
    setError("");

    const url = editingId
      ? `${currentTab.endpoint}${editingId}/`
      : currentTab.endpoint;
    const method = editingId ? "PATCH" : "POST";

    try {
      await apiRequest(url, {
        method,
        body: buildCatalogPayload(activeTab, form),
      });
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
        <CatalogItemForm
          activeTab={activeTab}
          currentTab={currentTab}
          form={form}
          previewUrl={previewUrl}
          editingId={editingId}
          saving={saving}
          onFieldChange={handleFieldChange}
          onFileChange={handleFileChange}
          onUrlChange={handleUrlChange}
          onReset={resetForm}
          onSubmit={handleSave}
        />

        <CatalogItemList
          activeTab={activeTab}
          currentTab={currentTab}
          items={items}
          searchQuery={searchQuery}
          loading={loading}
          onSearchChange={setSearchQuery}
          onEdit={startEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
