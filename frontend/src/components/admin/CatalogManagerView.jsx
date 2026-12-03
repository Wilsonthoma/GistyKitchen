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
  const [formOpen, setFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [listError, setListError] = useState("");
  const [formError, setFormError] = useState("");

  const currentTab = TABS.find((t) => t.key === activeTab) || TABS[0];

  const fetchItems = useCallback(async () => {
    const data = await apiRequest(currentTab.endpoint);
    return extractListPayload(data);
  }, [currentTab.endpoint]);

  async function refreshItems() {
    setLoading(true);
    setListError("");
    try {
      setItems(await fetchItems());
    } catch (err) {
      setItems([]);
      setListError(err?.message || "Could not load items.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchItems()
      .then((nextItems) => {
        if (!active) return;
        setItems(nextItems);
        setListError("");
      })
      .catch((err) => {
        if (!active) return;
        setItems([]);
        setListError(err?.message || "Could not load items.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchItems]);

  function selectTab(tabKey) {
    if (tabKey === activeTab) return;
    setActiveTab(tabKey);
    setLoading(true);
    setListError("");
    setForm(EMPTY_FORMS[tabKey]);
    setPreviewUrl("");
    setEditingId(null);
    setFormOpen(false);
    setFeedback("");
    setFormError("");
    setSearchQuery("");
  }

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
    setListError("");
    setFormError("");
    setPreviewUrl(resolveItemImage(item));
    setForm(itemToForm(activeTab, item));
    setFormOpen(true);
  }

  const resetForm = useCallback(() => {
    setFormOpen(false);
    setEditingId(null);
    setPreviewUrl("");
    setForm(EMPTY_FORMS[activeTab]);
    setFormError("");
  }, [activeTab]);

  function startCreate() {
    setEditingId(null);
    setPreviewUrl("");
    setForm(EMPTY_FORMS[activeTab]);
    setFormError("");
    setFeedback("");
    setFormOpen(true);
  }

  useEffect(() => {
    if (!formOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event) {
      if (event.key === "Escape") resetForm();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [formOpen, resetForm]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback("");
    setFormError("");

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
      await refreshItems();
    } catch (err) {
      setFormError(err?.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setListError("");
    setFeedback("");
    try {
      await apiRequest(`${currentTab.endpoint}${id}/`, { method: "DELETE" });
      invalidateCatalogCache();
      if (editingId === id) resetForm();
      setFeedback("Deleted.");
      await refreshItems();
    } catch (err) {
      setListError(err?.message || "Could not delete.");
    }
  }

  return (
    <div className="space-y-5">
      <nav
        aria-label="Catalog sections"
        role="tablist"
        className="flex gap-2 overflow-x-auto rounded-2xl border p-2"
        style={{
          borderColor: "var(--gk-border)",
          backgroundColor: "var(--gk-white)",
        }}
      >
        {TABS.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => selectTab(tab.key)}
              aria-pressed={isActive}
              className={
                isActive
                  ? "gk-btn gk-btn-red text-xs py-2.5 px-4 rounded-xl whitespace-nowrap shrink-0"
                  : "gk-btn gk-btn-black text-xs py-2.5 px-4 rounded-xl opacity-80 hover:opacity-100 whitespace-nowrap shrink-0"
              }
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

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

      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">
            {currentTab.label}
          </h2>
          <p className="text-xs opacity-70">
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="gk-btn gk-btn-red rounded-xl px-4 py-2.5 text-xs font-extrabold"
        >
          Add item
        </button>
      </header>

      <CatalogItemList
        activeTab={activeTab}
        currentTab={currentTab}
        items={items}
        searchQuery={searchQuery}
        loading={loading}
        error={listError}
        onSearchChange={setSearchQuery}
        onRetry={refreshItems}
        onEdit={startEdit}
        onDelete={handleDelete}
      />

      {formOpen && (
        <div className="fixed inset-0 z-[70] flex items-stretch justify-center sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Close catalog editor"
            onClick={resetForm}
            className="absolute inset-0 h-full w-full cursor-default bg-black/60"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-form-title"
            className="relative z-10 max-h-[100dvh] w-full overflow-y-auto sm:max-h-[calc(100dvh-2rem)] sm:max-w-3xl"
          >
            <CatalogItemForm
              activeTab={activeTab}
              currentTab={currentTab}
              form={form}
              previewUrl={previewUrl}
              editingId={editingId}
              saving={saving}
              error={formError}
              onFieldChange={handleFieldChange}
              onFileChange={handleFileChange}
              onClearFile={handleClearFile}
              onReset={resetForm}
              onSubmit={handleSave}
            />
          </div>
        </div>
      )}
    </div>
  );
}