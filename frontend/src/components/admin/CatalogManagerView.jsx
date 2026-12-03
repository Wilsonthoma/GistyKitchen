import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createCatalogItem,
  deleteCatalogItem,
  fetchCatalogItems,
  updateCatalogItem,
} from "./catalog/catalogApi";
import {
  EMPTY_FORMS,
  extractListPayload,
  itemToForm,
  TABS,
} from "./catalog/catalogConfig";
import CatalogItemForm from "./catalog/CatalogItemForm";
import CatalogItemList from "./catalog/CatalogItemList";

function getErrorMessage(err, fallback = "Something went wrong.") {
  if (!err) return fallback;
  if (typeof err === "string") return err.trim() || fallback;

  const data = err?.response?.data;
  if (data) {
    if (typeof data === "string" && data.trim()) return data.trim();
    if (typeof data?.detail === "string" && data.detail.trim()) {
      return data.detail.trim();
    }
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message.trim();
    }
    if (Array.isArray(data?.non_field_errors) && data.non_field_errors.length) {
      return String(data.non_field_errors[0]);
    }
    if (typeof data === "object") {
      for (const [field, messages] of Object.entries(data)) {
        if (Array.isArray(messages) && messages.length) {
          return `${field}: ${messages[0]}`;
        }
        if (typeof messages === "string" && messages.trim()) {
          return `${field}: ${messages.trim()}`;
        }
      }
    }
  }

  if (typeof err?.message === "string" && err.message.trim()) {
    return err.message.trim();
  }

  return fallback;
}

export default function CatalogManagerView() {
  const [activeTab, setActiveTab] = useState("packages");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(EMPTY_FORMS.packages);
  const [previewUrl, setPreviewUrl] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");
  const formPanelRef = useRef(null);

  const currentTab = useMemo(
    () => TABS.find((tab) => tab.key === activeTab) || TABS[0],
    [activeTab]
  );

  const resetFormState = useCallback(
    (tabKey = activeTab) => {
      setForm({ ...(EMPTY_FORMS[tabKey] || EMPTY_FORMS.packages) });
      setPreviewUrl("");
      setEditingId(null);
      setFormError("");
    },
    [activeTab]
  );

  const loadItems = useCallback(
    async (tabKey = activeTab) => {
      setLoading(true);
      setError("");
      try {
        const raw = await fetchCatalogItems(tabKey);
        setItems(extractListPayload(raw));
      } catch (err) {
        setError(getErrorMessage(err, `Failed to load ${tabKey}.`));
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [activeTab]
  );

  useEffect(() => {
    loadItems(activeTab);
    resetFormState(activeTab);
    setSearchQuery("");
  }, [activeTab, loadItems, resetFormState]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (file, objectUrl) => {
    setForm((prev) => ({ ...prev, imageFile: file }));
    setPreviewUrl(objectUrl || "");
  };

  const handleClearFile = () => {
    setForm((prev) => ({ ...prev, imageFile: null, existingImage: "" }));
    setPreviewUrl("");
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm(itemToForm(activeTab, item));
    setPreviewUrl("");
    setFormError("");
    formPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await deleteCatalogItem(activeTab, id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        resetFormState(activeTab);
      }
      setToast("Item removed.");
      setTimeout(() => setToast(""), 2500);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete item."));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      if (editingId) {
        await updateCatalogItem(activeTab, editingId, form);
        setToast(`${currentTab.label} updated.`);
      } else {
        await createCatalogItem(activeTab, form);
        setToast(`${currentTab.label} created.`);
      }
      await loadItems(activeTab);
      resetFormState(activeTab);
      setTimeout(() => setToast(""), 2500);
    } catch (err) {
      setFormError(
        getErrorMessage(
          err,
          `Unable to save ${currentTab.label.toLowerCase()}.`
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`gk-btn text-xs py-2 px-4 cursor-pointer ${
                activeTab === tab.key ? "gk-btn-red" : "gk-btn-black"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {toast && (
          <div
            role="status"
            className="rounded-xl border px-3.5 py-2 text-xs font-extrabold"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          >
            {toast}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div ref={formPanelRef} className="lg:col-span-5">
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
            onReset={() => resetFormState(activeTab)}
            onSubmit={handleSubmit}
          />
        </div>

        <div className="lg:col-span-7">
          <CatalogItemList
            activeTab={activeTab}
            currentTab={currentTab}
            items={items}
            searchQuery={searchQuery}
            loading={loading}
            error={error}
            onSearchChange={setSearchQuery}
            onRetry={() => loadItems(activeTab)}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
}