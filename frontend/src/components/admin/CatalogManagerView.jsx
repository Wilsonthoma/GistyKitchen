import { useCallback, useEffect, useState } from "react";
import { apiRequest, invalidateCatalogCache } from "../../api/adminApi";
import {
  buildCatalogPayload,
  EMPTY_FORMS,
  extractListPayload,
  itemToForm,
  resolveItemImage,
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
      setItems(extractListPayload(data));
    } catch (err) {
      setItems([]);
      setError(err?.message || "Could not load items.");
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

      if (!editingId) {
        if (activeTab === "categories" && field === "name") {
          next.slug = slugify(value);
        } else if (activeTab === "blog" && field === "title") {
          next.slug = slugify(value);
        } else if (activeTab === "services" && field === "service_slug") {
          next.slug = value;
        } else if (activeTab === "menus" && field === "service_slug") {
          next.category = value;
        }
      }

      return next;
    });
  }

  function handleFileChange(file, nextPreview) {
    setForm((prev) => ({ ...prev, imageFile: file }));
    setPreviewUrl(nextPreview);
  }

  function handleClearFile() {
    setForm((prev) => ({ ...prev, imageFile: null, existingImage: "" }));
    setPreviewUrl("");
  }

  function startEdit(item) {
    setEditingId(item.id);
    setFeedback("");
    setError("");
    setPreviewUrl(resolveItemImage(item));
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
      setFeedback(editingId ? "Updated." : "Saved.");
      resetForm();
      await loadItems();
    } catch (err) {
      setError(err?.message || "Could not save.");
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
      setError(err?.message || "Could not delete.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Catalog sections" className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={
                  isActive
                    ? "gk-btn gk-btn-red text-xs py-2.5 px-4 rounded-xl"
                    : "gk-btn gk-btn-black text-xs py-2.5 px-4 rounded-xl opacity-80 hover:opacity-100"
                }
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <span
          className="rounded-full border px-3 py-1 text-xs font-extrabold tabular-nums"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-surface)",
          }}
        >
          {items.length}
        </span>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl px-4 py-3 text-xs font-bold border"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-black)",
          }}
        >
          {feedback}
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
          onClearFile={handleClearFile}
          onReset={resetForm}
          onSubmit={handleSave}
        />

        <CatalogItemList
          activeTab={activeTab}
          currentTab={currentTab}
          items={items}
          searchQuery={searchQuery}
          loading={loading}
          error={error}
          onSearchChange={setSearchQuery}
          onRetry={loadItems}
          onEdit={startEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}