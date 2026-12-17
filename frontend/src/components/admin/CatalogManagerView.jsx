import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  deleteCatalogItem,
  fetchCatalogItems,
  updatePackagePricing,
} from "./catalog/catalogApi";
import {
  EMPTY_FORMS,
  extractListPayload,
  itemToForm,
  TABS,
} from "./catalog/catalogConfig";
import CatalogItemForm from "./catalog/CatalogItemForm";
import CatalogItemList from "./catalog/CatalogItemList";
import {
  uploadWithProgress,
  extractApiError,
  ensureCsrf,
} from "../../utils/uploadWithProgress";

function getErrorMessage(err, fallback = "Something went wrong.") {
  if (!err) return fallback;
  if (typeof err === "string") return err.trim() || fallback;

  if (err?.message && !err?.response) {
    return err.message.trim() || fallback;
  }

  const data = err?.response?.data;
  if (data) {
    if (typeof data === "string" && data.trim()) return data.trim();
    if (typeof data?.detail === "string" && data.detail.trim()) {
      return data.detail.trim();
    }
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message.trim();
    }
    if (data?.media) return String(data.media);
    if (Array.isArray(data?.non_field_errors) && data.non_field_errors.length) {
      return String(data.non_field_errors[0]);
    }
    if (typeof data === "object") {
      for (const [field, messages] of Object.entries(data)) {
        const fieldLabel =
          field === "service_slug" || field === "slug"
            ? "Service"
            : field.replace(/_/g, " ");
        if (Array.isArray(messages) && messages.length) {
          return `${fieldLabel}: ${messages[0]}`;
        }
        if (typeof messages === "string" && messages.trim()) {
          return `${fieldLabel}: ${messages.trim()}`;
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
  const [videoPreviewUrl, setVideoPreviewUrl] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formError, setFormError] = useState("");
  const [localError, setLocalError] = useState("");
  const [toast, setToast] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [pricingItem, setPricingItem] = useState(null);
  const [pricingForm, setPricingForm] = useState({
    price_kes: "",
    per_guest: false,
    min_guests: "",
  });
  const [pricingSaving, setPricingSaving] = useState(false);
  const [pricingError, setPricingError] = useState("");

  const submittingRef = useRef(false);

  const currentTab = useMemo(
    () => TABS.find((tab) => tab.key === activeTab) || TABS[0],
    [activeTab]
  );

  const addItemLabel =
    activeTab === "blog"
      ? "Blog Post"
      : activeTab === "gallery"
      ? "Media"
      : activeTab === "menus"
      ? "Menu Item"
      : currentTab.label.replace(/s$/, "");

  const resetFormState = useCallback(
    (tabKey = activeTab) => {
      setForm({ ...(EMPTY_FORMS[tabKey] || EMPTY_FORMS.packages) });
      setPreviewUrl("");
      setVideoPreviewUrl("");
      setEditingId(null);
      setFormError("");
      setLocalError("");
      setUploadProgress(0);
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
    queueMicrotask(() => {
      loadItems(activeTab);
      resetFormState(activeTab);
      setSearchQuery("");
      setFormOpen(false);
    });
  }, [activeTab, loadItems, resetFormState]);

  useEffect(() => {
    if (!formOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) {
        setFormOpen(false);
        resetFormState(activeTab);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, formOpen, resetFormState, saving]);

  useEffect(() => {
    if (!pricingItem) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !pricingSaving) {
        setPricingItem(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pricingItem, pricingSaving]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (file, objectUrl, mediaType) => {
    const fileKey = mediaType === "video" ? "videoFile" : "imageFile";
    const removeKey = mediaType === "video" ? "removeVideo" : "removeImage";
    setForm((prev) => ({
      ...prev,
      [fileKey]: file,
      [removeKey]: false,
      ...(activeTab === "gallery" ? { mediaType } : {}),
    }));
    if (mediaType === "video") {
      setVideoPreviewUrl(objectUrl || "");
    } else {
      setPreviewUrl(objectUrl || "");
    }
  };

  const handleClearFile = (mediaType) => {
    const isVideo = mediaType === "video";
    const fileKey = isVideo ? "videoFile" : "imageFile";
    const existingKey = isVideo ? "existingVideo" : "existingImage";
    const removeKey = isVideo ? "removeVideo" : "removeImage";
    setForm((prev) => ({
      ...prev,
      [fileKey]: null,
      [removeKey]: Boolean(prev[existingKey]),
    }));
    if (isVideo) {
      setVideoPreviewUrl("");
    } else {
      setPreviewUrl("");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm(itemToForm(activeTab, item));
    setPreviewUrl("");
    setVideoPreviewUrl("");
    setFormError("");
    setLocalError("");
    setFormOpen(true);
  };

  const handleCreate = () => {
    resetFormState(activeTab);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    if (saving) return;
    setFormOpen(false);
    resetFormState(activeTab);
  };

  const handleOpenPricing = (item) => {
    setPricingItem(item);
    setPricingForm({
      price_kes: item.price_kes ?? "",
      per_guest: Boolean(item.per_guest),
      min_guests: item.min_guests ?? "",
    });
    setPricingError("");
  };

  const handleSavePricing = async (e) => {
    e.preventDefault();
    if (!pricingItem || pricingSaving) return;

    setPricingSaving(true);
    setPricingError("");
    try {
      await updatePackagePricing(pricingItem.id, {
        price_kes: pricingForm.price_kes,
        per_guest: pricingForm.per_guest,
        min_guests:
          pricingForm.min_guests === ""
            ? null
            : Number(pricingForm.min_guests),
      });
      if (editingId === pricingItem.id) {
        setForm((currentForm) => ({
          ...currentForm,
          price_kes: pricingForm.price_kes,
          per_guest: pricingForm.per_guest,
          min_guests: pricingForm.min_guests,
        }));
      }
      await loadItems("packages");
      setPricingItem(null);
      setToast("Package pricing updated.");
      setTimeout(() => setToast(""), 2500);
    } catch (err) {
      setPricingError(getErrorMessage(err, "Unable to update package pricing."));
    } finally {
      setPricingSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await deleteCatalogItem(activeTab, id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        resetFormState(activeTab);
        setFormOpen(false);
      }
      setToast("Item removed.");
      setTimeout(() => setToast(""), 2500);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete item."));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submittingRef.current || saving) return;

    if (activeTab === "gallery") {
      const hasSelectedMedia =
        form.mediaType === "video"
          ? Boolean(form.videoFile || (form.existingVideo && !form.removeVideo))
          : Boolean(form.imageFile || (form.existingImage && !form.removeImage));
      if (!hasSelectedMedia) {
        setFormError(
          `Select a ${
            form.mediaType === "video" ? "video" : "photo"
          } before saving.`
        );
        return;
      }
    }

    submittingRef.current = true;
    setSaving(true);
    setUploadProgress(0);
    setFormError("");
    setLocalError("");

    const itemLabel = activeTab === "blog" ? "Blog post" : currentTab.label;

    try {
      const formData = buildCatalogFormData(activeTab, form);

      const API_BASE =
        import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
        "https://gistykitchen.onrender.com";

      const endpoint = {
        packages: "packages",
        menus: "menu-items",
        services: "services",
        blog: "blog-posts",
        gallery: "gallery-items",
      }[activeTab];

      const url = editingId
        ? `${API_BASE}/api/${endpoint}/${editingId}/`
        : `${API_BASE}/api/${endpoint}/`;

      const method = editingId ? "PATCH" : "POST";

      // Ensure we have a valid csrftoken cookie before sending the upload
      const csrfToken = await ensureCsrf(API_BASE);

      await uploadWithProgress(
        url,
        method,
        formData,
        setUploadProgress,
        csrfToken
      );

      setToast(`${itemLabel} ${editingId ? "updated" : "created"}.`);
      await loadItems(activeTab);
      resetFormState(activeTab);
      setFormOpen(false);
      setTimeout(() => setToast(""), 2500);
    } catch (err) {
      const msg =
        extractApiError(err?.data) ||
        err?.message ||
        getErrorMessage(err, `Unable to save ${itemLabel.toLowerCase()}.`);
      setFormError(msg);
    } finally {
      submittingRef.current = false;
      setSaving(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <section
        className="space-y-4 sm:space-y-5 rounded-2xl border p-3 sm:p-6 min-w-0"
        style={{
          borderColor: "var(--gk-border)",
          backgroundColor: "var(--gk-white)",
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0">
          <div className="min-w-0">
            <h2 className="mt-0 text-base sm:text-xl font-extrabold break-words">
              {currentTab.label}
            </h2>
            <p className="mt-1 text-[11px] sm:text-sm opacity-70 break-words leading-snug">
              Manage the {currentTab.label.toLowerCase()} shown on public pages.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="gk-btn gk-btn-red shrink-0 rounded-xl px-3.5 py-2 sm:px-5 sm:py-3 text-[11px] sm:text-xs font-extrabold"
          >
            Add {addItemLabel}
          </button>
        </div>

        <div
          aria-label="Catalog sections"
          role="group"
          className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 border-b pb-3 sm:pb-4 min-w-0"
          style={{ borderColor: "var(--gk-border)" }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`gk-btn cursor-pointer px-2 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs min-w-0 break-words ${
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
            className="rounded-xl border px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-extrabold break-words"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-surface)",
            }}
          >
            {toast}
          </div>
        )}
      </section>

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
        onEditPricing={handleOpenPricing}
        onDelete={handleDelete}
      />

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-form-title"
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl shadow-xl"
            style={{
              backgroundColor: "var(--gk-white)",
              color: "var(--gk-text-body)",
            }}
          >
            <CatalogItemForm
              activeTab={activeTab}
              currentTab={currentTab}
              form={form}
              previewUrl={previewUrl}
              videoPreviewUrl={videoPreviewUrl}
              editingId={editingId}
              saving={saving}
              uploadProgress={uploadProgress}
              error={formError}
              localError={localError}
              onLocalError={setLocalError}
              onFieldChange={handleFieldChange}
              onFileChange={handleFileChange}
              onClearFile={handleClearFile}
              onReset={handleCloseForm}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      )}

      {pricingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !pricingSaving) {
              setPricingItem(null);
            }
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="package-pricing-title"
            onSubmit={handleSavePricing}
            className="w-full max-w-md space-y-4 sm:space-y-5 rounded-2xl border p-3 sm:p-6 shadow-xl min-w-0"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
              color: "var(--gk-text-body)",
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="package-pricing-title"
                  className="text-base sm:text-lg font-extrabold break-words"
                >
                  Edit Package Pricing
                </h2>
                <p className="mt-1 text-[11px] sm:text-sm opacity-75 break-words">
                  {pricingItem.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPricingItem(null)}
                disabled={pricingSaving}
                aria-label="Close pricing dialog"
                className="rounded-lg border px-2 py-1 sm:px-2.5 text-[11px] sm:text-xs font-bold disabled:opacity-60 shrink-0"
                style={{ borderColor: "var(--gk-border)" }}
              >
                Close
              </button>
            </div>

            {pricingError && (
              <div
                role="alert"
                className="rounded-xl border px-3 py-2 sm:px-3.5 sm:py-3 text-[11px] sm:text-sm font-semibold break-words"
                style={{
                  borderColor: "var(--gk-red)",
                  backgroundColor: "var(--gk-red-soft)",
                }}
              >
                {pricingError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
              <label className="block space-y-1 min-w-0 sm:col-span-1">
                <span className="text-[10px] sm:text-xs font-bold">
                  Price (KES)
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={pricingForm.price_kes}
                  onChange={(event) =>
                    setPricingForm((form) => ({
                      ...form,
                      price_kes: event.target.value,
                    }))
                  }
                  className="w-full min-w-0 rounded-xl border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm tabular-nums"
                  style={{
                    borderColor: "var(--gk-input-border)",
                    backgroundColor: "var(--gk-input-bg)",
                  }}
                />
              </label>

              <label className="block space-y-1 min-w-0 sm:col-span-1">
                <span className="text-[10px] sm:text-xs font-bold">
                  Minimum Guests
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={pricingForm.min_guests}
                  onChange={(event) =>
                    setPricingForm((form) => ({
                      ...form,
                      min_guests: event.target.value,
                    }))
                  }
                  className="w-full min-w-0 rounded-xl border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm tabular-nums"
                  style={{
                    borderColor: "var(--gk-input-border)",
                    backgroundColor: "var(--gk-input-bg)",
                  }}
                />
              </label>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] sm:text-sm font-semibold">
              <input
                type="checkbox"
                checked={pricingForm.per_guest}
                onChange={(event) =>
                  setPricingForm((form) => ({
                    ...form,
                    per_guest: event.target.checked,
                  }))
                }
              />
              Price per guest
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={pricingSaving}
                className="gk-btn gk-btn-red rounded-xl text-[11px] sm:text-xs font-extrabold disabled:opacity-60"
              >
                {pricingSaving ? "Saving..." : "Save Pricing"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Inline FormData builder
   Delete this and import from catalogApi if you already export one.
   ============================================================ */
export function buildCatalogFormData(activeTab, form) {
  const fd = new FormData();

  const appendIf = (key, value) => {
    if (value === undefined || value === null) return;
    if (typeof value === "boolean") {
      fd.append(key, value ? "true" : "false");
    } else {
      fd.append(key, String(value));
    }
  };

  if (activeTab === "packages") {
    appendIf("name", form.name);
    appendIf("subtitle", form.subtitle);
    appendIf("service_slug", form.service_slug);
    appendIf("price_kes", form.price_kes);
    appendIf("min_guests", form.min_guests);
    appendIf("per_guest", Boolean(form.per_guest));
    appendIf("is_featured", Boolean(form.is_featured));
    appendIf("is_active", form.is_active !== false);
    appendIf("sort_order", form.sort_order ?? 0);
    const features = String(form.featuresText || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    fd.append("features", JSON.stringify(features));
    if (form.imageFile) fd.append("image", form.imageFile);
    if (form.removeImage) fd.append("remove_image", "true");
  }

  if (activeTab === "menus") {
    appendIf("name", form.name);
    appendIf("service_slug", form.service_slug);
    appendIf("price_kes", form.price_kes);
    appendIf("serving_info", form.serving_info);
    appendIf("dietary_notes", form.dietary_notes);
    appendIf("description", form.description);
    appendIf("is_available", form.is_available !== false);
    appendIf("sort_order", form.sort_order ?? 0);
    if (form.imageFile) fd.append("image", form.imageFile);
    if (form.removeImage) fd.append("remove_image", "true");
  }

  if (activeTab === "services") {
    appendIf("title", form.title);
    appendIf("slug", form.slug);
    appendIf("who_for", form.who_for);
    appendIf("pricing_summary", form.pricing_summary);
    appendIf("overview", form.overview);
    appendIf("where", form.where);
    appendIf("is_active", form.is_active !== false);
    appendIf("sort_order", form.sort_order ?? 0);
    const included = Array.isArray(form.included) ? form.included : [];
    fd.append("included", included.join(", "));
    if (form.imageFile) fd.append("image", form.imageFile);
    if (form.videoFile) fd.append("video", form.videoFile);
    if (form.removeImage) fd.append("remove_image", "true");
    if (form.removeVideo) fd.append("remove_video", "true");
  }

  if (activeTab === "blog") {
    appendIf("title", form.title);
    appendIf("summary", form.summary);
    appendIf("content", form.content);
    appendIf("is_active", form.is_active !== false);
    appendIf("sort_order", form.sort_order ?? 0);
    if (form.imageFile) fd.append("image", form.imageFile);
    if (form.removeImage) fd.append("remove_image", "true");
  }

  if (activeTab === "gallery") {
    appendIf("title", form.title);
    appendIf("service_slug", form.service_slug);
    appendIf("location", form.location);
    appendIf("event_date", form.event_date);
    appendIf("caption", form.caption);
    appendIf("is_featured", Boolean(form.is_featured));
    appendIf("is_active", form.is_active !== false);
    appendIf("sort_order", form.sort_order ?? 0);
    if (form.mediaType === "video") {
      if (form.videoFile) fd.append("video", form.videoFile);
      if (form.removeVideo) fd.append("remove_video", "true");
    } else {
      if (form.imageFile) fd.append("image", form.imageFile);
      if (form.removeImage) fd.append("remove_image", "true");
    }
  }

  return fd;
}