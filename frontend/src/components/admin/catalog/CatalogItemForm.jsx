import {
  DIETARY_OPTIONS,
  GALLERY_LOCATION_OPTIONS,
  INPUT_STYLE,
  MEDIA_TABS,
  PRICING_SUMMARY_OPTIONS,
  SERVICE_INCLUDED_OPTIONS,
  SERVING_INFO_OPTIONS,
  SERVICE_SLUG_OPTIONS,
  WHO_FOR_OPTIONS,
} from "./catalogConfig";
import MediaFieldGroup from "./MediaFieldGroup";

function ensureOption(options, currentValue) {
  if (!currentValue) return options;
  const exists = options.some((opt) =>
    typeof opt === "string" ? opt === currentValue : opt.value === currentValue
  );
  return exists
    ? options
    : [
        {
          value: currentValue,
          label: currentValue
            .replace(/[-_]/g, " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase()),
        },
        ...options,
      ];
}

function toSelectOptions(list) {
  return list.map((opt) =>
    typeof opt === "string"
      ? { value: opt, label: opt }
      : { value: opt.value, label: opt.label }
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  rows = 3,
  min,
  step,
  maxWords,
  className = "",
}) {
  const wordCount = String(value ?? "").trim().split(/\s+/).filter(Boolean).length;
  const handleChange = (nextValue) => {
    const nextWordCount = nextValue.trim().split(/\s+/).filter(Boolean).length;
    if (maxWords && nextWordCount > maxWords) return;
    onChange(nextValue);
  };

  return (
    <label className={`block space-y-1 ${className} min-w-0`}>
      <span className="block text-[10px] sm:text-xs font-bold break-words">
        {label}
      </span>
      {type === "textarea" ? (
        <textarea
          rows={rows}
          required={required}
          value={value ?? ""}
          onChange={(e) => handleChange(e.target.value)}
          className="w-full min-w-0 rounded-xl border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm"
          style={INPUT_STYLE}
        />
      ) : (
        <input
          type={type}
          min={min}
          step={step}
          required={required}
          value={value ?? ""}
          onChange={(e) => handleChange(e.target.value)}
          className={`w-full min-w-0 rounded-xl border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm ${
            type === "number" ? "tabular-nums" : ""
          }`}
          style={INPUT_STYLE}
        />
      )}
      {maxWords && (
        <span className="block text-right text-[10px] sm:text-[11px] opacity-65">
          {wordCount}/{maxWords} words
        </span>
      )}
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  required = false,
  className = "",
}) {
  return (
    <label className={`block space-y-1 ${className} min-w-0`}>
      <span className="block text-[10px] sm:text-xs font-bold break-words">
        {label}
      </span>
      <select
        required={required}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 rounded-xl border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm font-semibold"
        style={INPUT_STYLE}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function IncludedField({ values, options, onChange }) {
  const selectedValues = Array.isArray(values)
    ? values
    : values
    ? [values]
    : [];

  const toggleOption = (option) => {
    onChange(
      selectedValues.includes(option)
        ? selectedValues.filter((value) => value !== option)
        : [...selectedValues, option]
    );
  };

  return (
    <fieldset className="space-y-1 min-w-0">
      <legend className="text-[10px] sm:text-xs font-bold break-words">
        What's Included
      </legend>
      <details className="group">
        <summary
          className="flex list-none cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm font-semibold min-w-0"
          style={INPUT_STYLE}
        >
          <span className="min-w-0 break-words">
            {selectedValues.length
              ? `${selectedValues.length} selected`
              : "Choose included services"}
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 transition-transform group-open:rotate-180"
          >
            ▾
          </span>
        </summary>
        <div
          role="group"
          aria-label="Included services"
          className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 rounded-xl border p-2 min-w-0"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          {options.map((option) => (
            <label
              key={option}
              className="flex min-w-0 cursor-pointer items-start gap-1.5 rounded-lg px-1.5 sm:px-2 py-1.5 text-[10px] sm:text-xs font-medium"
            >
              <input
                type="checkbox"
                checked={selectedValues.includes(option)}
                onChange={() => toggleOption(option)}
                className="mt-0.5 shrink-0"
              />
              <span className="min-w-0 break-words leading-snug">{option}</span>
            </label>
          ))}
        </div>
      </details>
      {selectedValues.length > 0 && (
        <p className="break-words text-[10px] sm:text-xs opacity-70">
          {selectedValues.join(", ")}
        </p>
      )}
    </fieldset>
  );
}

function FlagsGroup({ flags }) {
  return (
    <div
      className="flex flex-wrap gap-2 sm:gap-4 rounded-xl border p-2.5 sm:p-3 text-[10px] sm:text-xs font-bold min-w-0"
      style={{
        borderColor: "var(--gk-border)",
        backgroundColor: "var(--gk-surface)",
      }}
    >
      {flags.map(({ key, label, checked, onChange }) => (
        <label
          key={key}
          className="inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer min-w-0"
        >
          <input
            type="checkbox"
            checked={Boolean(checked)}
            onChange={(e) => onChange(e.target.checked)}
            className="shrink-0"
          />
          <span className="break-words">{label}</span>
        </label>
      ))}
    </div>
  );
}

export default function CatalogItemForm({
  activeTab,
  currentTab,
  form,
  previewUrl,
  videoPreviewUrl,
  editingId,
  saving,
  uploadProgress = 0,
  error,
  localError,
  onLocalError,
  onFieldChange,
  onFileChange,
  onClearFile,
  onReset,
  onSubmit,
}) {
  const setField = (key) => (val) => onFieldChange(key, val);

  const servingOptions = toSelectOptions(
    ensureOption(SERVING_INFO_OPTIONS, form.serving_info)
  );
  const dietaryOptions = toSelectOptions(
    ensureOption(DIETARY_OPTIONS, form.dietary_notes)
  );
  const whoForOptions = toSelectOptions(
    ensureOption(WHO_FOR_OPTIONS, form.who_for)
  );
  const pricingOptions = toSelectOptions(
    ensureOption(PRICING_SUMMARY_OPTIONS, form.pricing_summary)
  );
  const galleryLocations = toSelectOptions(
    ensureOption(GALLERY_LOCATION_OPTIONS, form.location)
  );
  const serviceOptions = toSelectOptions(
    ensureOption(
      SERVICE_SLUG_OPTIONS,
      activeTab === "services" ? form.slug : form.service_slug
    )
  );
  const includedValues = Array.isArray(form.included)
    ? form.included
    : form.included
    ? [form.included]
    : [];
  const includedOptions = [
    ...SERVICE_INCLUDED_OPTIONS,
    ...includedValues.filter(
      (value) => !SERVICE_INCLUDED_OPTIONS.includes(value)
    ),
  ];

  const activeFlag = {
    key: "is_active",
    label: "Published",
    checked: form.is_active !== false,
    onChange: setField("is_active"),
  };

  const featuredFlag = {
    key: "is_featured",
    label: "Featured",
    checked: Boolean(form.is_featured),
    onChange: setField("is_featured"),
  };

  const effectivePreview =
    previewUrl || (form.removeImage ? "" : form.existingImage) || "";
  const effectiveVideoPreview =
    videoPreviewUrl || (form.removeVideo ? "" : form.existingVideo) || "";
  const itemLabel =
    activeTab === "blog"
      ? "Blog Post"
      : activeTab === "gallery"
        ? "Media"
        : currentTab.label.replace(/s$/, "");

  return (
    <form
      onSubmit={onSubmit}
      className="w-full min-w-0 flex flex-col"
      style={{
        maxHeight: "calc(100dvh - 2rem)",
      }}
    >
      {/* Sticky header */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-5 py-3 border-b shrink-0"
        style={{
          backgroundColor: "var(--gk-white)",
          borderColor: "var(--gk-border)",
        }}
      >
        <h3
          id="catalog-form-title"
          className="text-sm sm:text-base font-extrabold break-words min-w-0"
        >
          {editingId ? `Edit ${itemLabel}` : `New ${itemLabel}`}
        </h3>
        <button
          type="button"
          onClick={onReset}
          disabled={saving}
          className="gk-btn gk-btn-sm gk-btn-surface rounded-lg cursor-pointer disabled:opacity-60 shrink-0"
        >
          {editingId ? "Cancel" : "Close"}
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 sm:py-4 space-y-3 sm:space-y-4">
        {(error || localError) && (
          <div
            role="alert"
            className="rounded-xl border px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm font-semibold break-words"
            style={{
              borderColor: "var(--gk-red)",
              backgroundColor: "var(--gk-red-soft)",
              color: "var(--gk-text-body)",
            }}
          >
            {localError || error}
          </div>
        )}

        {activeTab === "packages" && (
          <>
            <TextField
              label="Package Name"
              required
              value={form.name}
              onChange={setField("name")}
            />
            <TextField
              label="Subtitle"
              value={form.subtitle}
              onChange={setField("subtitle")}
            />
            <SelectField
              label="Related service"
              required
              value={form.service_slug}
              onChange={setField("service_slug")}
              options={serviceOptions}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
              <TextField
                label="Price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price_kes}
                onChange={setField("price_kes")}
              />
              <TextField
                label="Min Guests"
                type="number"
                min="1"
                value={form.min_guests}
                onChange={setField("min_guests")}
              />
            </div>
            <TextField
              label="Highlights (One per line)"
              type="textarea"
              rows={3}
              value={form.featuresText}
              onChange={setField("featuresText")}
            />
            <FlagsGroup
              flags={[
                {
                  key: "per_guest",
                  label: "Per guest",
                  checked: Boolean(form.per_guest),
                  onChange: setField("per_guest"),
                },
                featuredFlag,
                activeFlag,
              ]}
            />
          </>
        )}

        {activeTab === "menus" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
              <TextField
                label="Dish Name"
                required
                value={form.name}
                onChange={setField("name")}
              />
              <SelectField
                label="Related service"
                required
                value={form.service_slug}
                onChange={setField("service_slug")}
                options={serviceOptions}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 min-w-0">
              <TextField
                label="Price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price_kes}
                onChange={setField("price_kes")}
              />
              <SelectField
                label="Serving"
                value={form.serving_info}
                onChange={setField("serving_info")}
                options={servingOptions}
              />
              <SelectField
                label="Dietary"
                value={form.dietary_notes}
                onChange={setField("dietary_notes")}
                options={dietaryOptions}
              />
            </div>
            <TextField
              label="Description"
              type="textarea"
              rows={2}
              value={form.description}
              onChange={setField("description")}
            />
            <FlagsGroup
              flags={[
                {
                  key: "is_available",
                  label: "Available",
                  checked: form.is_available !== false,
                  onChange: setField("is_available"),
                },
              ]}
            />
          </>
        )}

        {activeTab === "services" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
              <TextField
                label="Service Title"
                required
                value={form.title}
                onChange={setField("title")}
              />
              <SelectField
                label="Service category"
                required
                value={form.slug}
                onChange={setField("slug")}
                options={serviceOptions}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
              <SelectField
                label="Who For"
                value={form.who_for}
                onChange={setField("who_for")}
                options={whoForOptions}
              />
              <SelectField
                label="Pricing Summary"
                value={form.pricing_summary}
                onChange={setField("pricing_summary")}
                options={pricingOptions}
              />
            </div>
            <TextField
              label="Overview"
              type="textarea"
              rows={3}
              maxWords={100}
              value={form.overview}
              onChange={setField("overview")}
            />
            <TextField
              label="Service Area"
              maxWords={12}
              value={form.where}
              onChange={setField("where")}
            />
            <IncludedField
              values={includedValues}
              options={includedOptions}
              onChange={setField("included")}
            />
            <FlagsGroup flags={[activeFlag]} />
          </>
        )}

        {activeTab === "blog" && (
          <>
            <TextField
              label="Post Title"
              required
              value={form.title}
              onChange={setField("title")}
            />
            <TextField
              label="Short Summary"
              type="textarea"
              rows={3}
              required
              value={form.summary}
              onChange={setField("summary")}
            />
            <TextField
              label="Article Content"
              type="textarea"
              rows={12}
              required
              value={form.content}
              onChange={setField("content")}
            />
            <FlagsGroup flags={[activeFlag]} />
          </>
        )}

        {activeTab === "gallery" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
              <TextField
                label="Media Title"
                required
                value={form.title}
                onChange={setField("title")}
              />
              <SelectField
                label="Related service"
                required
                value={form.service_slug}
                onChange={setField("service_slug")}
                options={serviceOptions}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
              <SelectField
                label="Location"
                value={form.location}
                onChange={setField("location")}
                options={galleryLocations}
              />
              <TextField
                label="Event Date"
                type="date"
                value={form.event_date}
                onChange={setField("event_date")}
              />
            </div>
            <TextField
              label="Caption"
              maxWords={40}
              value={form.caption}
              onChange={setField("caption")}
            />
            <FlagsGroup flags={[featuredFlag, activeFlag]} />
          </>
        )}

        {MEDIA_TABS.has(activeTab) && (
          <MediaFieldGroup
            imageLabel={
              activeTab === "blog"
                ? "Cover Image"
                : activeTab === "gallery"
                  ? "Gallery Image"
                  : `${currentTab.label.replace(/s$/, "")} Image`
            }
            imageFile={form.imageFile}
            previewUrl={effectivePreview}
            onFileChange={onFileChange}
            onClearFile={onClearFile}
            allowVideo={activeTab === "services" || activeTab === "gallery"}
            videoFile={form.videoFile}
            videoPreviewUrl={effectiveVideoPreview}
            exclusiveMedia={activeTab === "gallery"}
            mediaType={form.mediaType}
            onMediaTypeChange={setField("mediaType")}
            onLocalError={onLocalError}
          />
        )}

        <details
          className="rounded-xl border p-2.5 sm:p-3"
          style={{ borderColor: "var(--gk-border)" }}
        >
          <summary className="cursor-pointer text-[11px] sm:text-xs font-bold">
            Display Order
          </summary>
          <div className="mt-2.5">
            <select
              aria-label="Display Order"
              value={String(form.sort_order ?? 0)}
              onChange={(e) =>
                onFieldChange("sort_order", Number(e.target.value))
              }
              className="w-full sm:w-32 rounded-xl border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm font-semibold tabular-nums"
              style={INPUT_STYLE}
            >
              {[0, 1, 2, 3, 4, 5, 10, 20, 50].map((num) => (
                <option key={num} value={String(num)}>
                  {num}
                </option>
              ))}
            </select>
          </div>
        </details>
      </div>

      {/* Sticky footer with Save button + progress */}
      <div
        className="sticky bottom-0 z-10 px-3 sm:px-5 py-3 border-t shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2"
        style={{
          backgroundColor: "var(--gk-white)",
          borderColor: "var(--gk-border)",
        }}
      >
        {saving && (
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1 text-[11px] sm:text-xs font-bold">
              <span>Uploading…</span>
              <span className="tabular-nums">{uploadProgress}%</span>
            </div>
            <div
              className="h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--gk-border)" }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-200"
                style={{
                  width: `${uploadProgress}%`,
                  backgroundColor: "var(--gk-red)",
                }}
              />
            </div>
          </div>
        )}
        <button
          type="submit"
          disabled={saving}
          className="gk-btn gk-btn-red w-full sm:w-auto rounded-xl font-extrabold cursor-pointer disabled:opacity-60 shrink-0"
        >
          {saving
            ? `Saving… ${uploadProgress}%`
            : editingId
            ? `Update ${itemLabel}`
            : `Save ${itemLabel}`}
        </button>
      </div>
    </form>
  );
}