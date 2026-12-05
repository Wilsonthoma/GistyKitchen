import {
  BLOG_AUTHOR_OPTIONS,
  CTA_PRIMARY_OPTIONS,
  CTA_SECONDARY_OPTIONS,
  DIETARY_OPTIONS,
  GALLERY_CATEGORY_OPTIONS,
  GALLERY_LOCATION_OPTIONS,
  INCLUDED_OPTIONS,
  INPUT_STYLE,
  MEDIA_TABS,
  MENU_CATEGORY_OPTIONS,
  NEXT_STEP_OPTIONS,
  PRICING_SUMMARY_OPTIONS,
  SERVING_INFO_OPTIONS,
  WHERE_OPTIONS,
  WHO_FOR_OPTIONS,
} from "./catalogConfig";
import MediaFieldGroup from "./MediaFieldGroup";

const SERVICE_SLUG_OPTIONS = [
  { value: "weddings-receptions", label: "Weddings & Receptions" },
  { value: "corporate-conferences", label: "Corporate & Conferences" },
  {
    value: "graduations-family-gatherings",
    label: "Graduations & Family Gatherings",
  },
  {
    value: "private-parties-milestones",
    label: "Private Parties & Milestones",
  },
  { slug: "tea-breaks-refreshments", value: "tea-breaks-refreshments", label: "Tea Breaks & Refreshments" },
  { value: "buffet-live-stations", label: "Buffet & Live Stations" },
  { value: "custom-dietary-menus", label: "Custom Dietary Menus" },
  { value: "onsite-crew-cleanup", label: "Onsite Crew & Cleanup" },
];

function ensureOption(options, currentValue) {
  if (!currentValue) return options;
  const exists = options.some((opt) =>
    typeof opt === "string" ? opt === currentValue : opt.value === currentValue
  );
  return exists
    ? options
    : [{ value: currentValue, label: currentValue }, ...options];
}

export default function CatalogItemForm({
  activeTab,
  currentTab,
  form,
  previewUrl,
  editingId,
  saving,
  onFieldChange,
  onFileChange,
  onClearFile,
  onReset,
  onSubmit,
}) {
  const serviceSlugOptions = ensureOption(
    SERVICE_SLUG_OPTIONS,
    form.service_slug || form.slug
  );
  const menuCategories = ensureOption(MENU_CATEGORY_OPTIONS, form.category);
  const servingOptions = ensureOption(SERVING_INFO_OPTIONS, form.serving_info);
  const dietaryOptions = ensureOption(DIETARY_OPTIONS, form.dietary_notes);
  const whoForOptions = ensureOption(WHO_FOR_OPTIONS, form.who_for);
  const whereOptions = ensureOption(WHERE_OPTIONS, form.where);
  const includedOptions = ensureOption(INCLUDED_OPTIONS, form.included);
  const pricingOptions = ensureOption(
    PRICING_SUMMARY_OPTIONS,
    form.pricing_summary
  );
  const nextStepOptions = ensureOption(NEXT_STEP_OPTIONS, form.next_step);
  const ctaPrimaryOptions = ensureOption(CTA_PRIMARY_OPTIONS, form.cta_primary);
  const ctaSecondaryOptions = ensureOption(
    CTA_SECONDARY_OPTIONS,
    form.cta_secondary
  );
  const galleryLocations = ensureOption(
    GALLERY_LOCATION_OPTIONS,
    form.location
  );
  const blogAuthors = ensureOption(BLOG_AUTHOR_OPTIONS, form.author);

  return (
    <form
      onSubmit={onSubmit}
      className="lg:col-span-5 rounded-2xl border p-6 space-y-4 lg:sticky lg:top-20 shadow-sm"
      style={{
        borderColor: "var(--gk-border)",
        backgroundColor: "var(--gk-white)",
      }}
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
            onClick={onReset}
            className="rounded-lg border px-2.5 py-1 text-xs font-bold"
            style={{ borderColor: "var(--gk-border)" }}
          >
            Cancel
          </button>
        )}
      </div>

      {activeTab === "packages" && (
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">Package Name</span>
            <input
              type="text"
              required
              value={form.name || ""}
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Tagline</span>
            <input
              type="text"
              value={form.subtitle || ""}
              onChange={(e) => onFieldChange("subtitle", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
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
                value={form.price_kes ?? ""}
                onChange={(e) => onFieldChange("price_kes", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm tabular-nums"
                style={INPUT_STYLE}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Min Guests</span>
              <input
                type="number"
                min="1"
                value={form.min_guests ?? ""}
                onChange={(e) => onFieldChange("min_guests", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm tabular-nums"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">
              Included Highlights (One per line)
            </span>
            <textarea
              rows={4}
              value={form.featuresText || ""}
              onChange={(e) => onFieldChange("featuresText", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div
            className="flex flex-wrap gap-4 rounded-xl border p-3 text-xs font-bold"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-surface)",
            }}
          >
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.per_guest)}
                onChange={(e) => onFieldChange("per_guest", e.target.checked)}
              />
              Price is per guest
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.is_featured)}
                onChange={(e) => onFieldChange("is_featured", e.target.checked)}
              />
              Featured package
            </label>
          </div>
        </>
      )}

      {activeTab === "menus" && (
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">Dish / Menu Item Name</span>
            <input
              type="text"
              required
              value={form.name || ""}
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Service Section</span>
              <select
                value={form.service_slug || form.category || ""}
                onChange={(e) => {
                  const nextSlug = e.target.value;
                  onFieldChange("service_slug", nextSlug);
                  onFieldChange("category", nextSlug);
                }}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {serviceSlugOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Menu Group / Category</span>
              <select
                value={form.category || ""}
                onChange={(e) => onFieldChange("category", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {menuCategories.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Price (KES)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={form.price_kes ?? ""}
              onChange={(e) => onFieldChange("price_kes", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm tabular-nums"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Serving Style</span>
              <select
                value={form.serving_info || ""}
                onChange={(e) => onFieldChange("serving_info", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {servingOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Dietary Profile</span>
              <select
                value={form.dietary_notes || ""}
                onChange={(e) => onFieldChange("dietary_notes", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {dietaryOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Description</span>
            <textarea
              rows={3}
              value={form.description || ""}
              onChange={(e) => onFieldChange("description", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.is_available !== false}
              onChange={(e) => onFieldChange("is_available", e.target.checked)}
            />
            Available on public menu and service pages
          </label>
        </>
      )}

      {activeTab === "services" && (
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">Service Title</span>
            <input
              type="text"
              required
              value={form.title || ""}
              onChange={(e) => onFieldChange("title", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Service Route Slug</span>
            <select
              value={form.service_slug || form.slug || ""}
              onChange={(e) => {
                const nextSlug = e.target.value;
                onFieldChange("service_slug", nextSlug);
                onFieldChange("slug", nextSlug);
              }}
              className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
              style={INPUT_STYLE}
            >
              {serviceSlugOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({opt.value})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Best For</span>
              <select
                value={form.who_for || ""}
                onChange={(e) => onFieldChange("who_for", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {whoForOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Service Area</span>
              <select
                value={form.where || ""}
                onChange={(e) => onFieldChange("where", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {whereOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">What Is Included</span>
              <select
                value={form.included || ""}
                onChange={(e) => onFieldChange("included", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {includedOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Pricing Structure</span>
              <select
                value={form.pricing_summary || ""}
                onChange={(e) =>
                  onFieldChange("pricing_summary", e.target.value)
                }
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {pricingOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Booking Next Step</span>
            <select
              value={form.next_step || ""}
              onChange={(e) => onFieldChange("next_step", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
              style={INPUT_STYLE}
            >
              {nextStepOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Primary Button</span>
              <select
                value={form.cta_primary || ""}
                onChange={(e) => onFieldChange("cta_primary", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {ctaPrimaryOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Secondary Button</span>
              <select
                value={form.cta_secondary || ""}
                onChange={(e) => onFieldChange("cta_secondary", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {ctaSecondaryOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Short Summary</span>
            <textarea
              rows={2}
              value={form.summary || ""}
              onChange={(e) => onFieldChange("summary", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Detailed Overview</span>
            <textarea
              rows={3}
              value={form.overview || ""}
              onChange={(e) => onFieldChange("overview", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>
        </>
      )}

      {activeTab === "categories" && (
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">Category Name</span>
            <input
              type="text"
              required
              value={form.name || ""}
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Slug</span>
            <input
              type="text"
              value={form.slug || ""}
              onChange={(e) => onFieldChange("slug", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Description</span>
            <textarea
              rows={3}
              value={form.description || ""}
              onChange={(e) => onFieldChange("description", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>
        </>
      )}

      {activeTab === "gallery" && (
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">Photo Title</span>
            <input
              type="text"
              required
              value={form.title || ""}
              onChange={(e) => onFieldChange("title", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Occasion</span>
              <select
                value={form.category || ""}
                onChange={(e) => onFieldChange("category", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {GALLERY_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Location</span>
              <select
                value={form.location || ""}
                onChange={(e) => onFieldChange("location", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {galleryLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Event Date</span>
            <input
              type="date"
              value={form.event_date || ""}
              onChange={(e) => onFieldChange("event_date", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Caption</span>
            <input
              type="text"
              value={form.caption || ""}
              onChange={(e) => onFieldChange("caption", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={Boolean(form.is_featured)}
              onChange={(e) => onFieldChange("is_featured", e.target.checked)}
            />
            Featured in gallery
          </label>
        </>
      )}

      {activeTab === "blog" && (
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">Headline</span>
            <input
              type="text"
              required
              value={form.title || ""}
              onChange={(e) => onFieldChange("title", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Author</span>
              <select
                value={form.author || ""}
                onChange={(e) => onFieldChange("author", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                {blogAuthors.map((author) => (
                  <option key={author} value={author}>
                    {author}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Slug</span>
              <input
                type="text"
                value={form.slug || ""}
                onChange={(e) => onFieldChange("slug", e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Excerpt</span>
            <textarea
              rows={2}
              value={form.excerpt || ""}
              onChange={(e) => onFieldChange("excerpt", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Article Body</span>
            <textarea
              rows={5}
              required
              value={form.content || ""}
              onChange={(e) => onFieldChange("content", e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={Boolean(form.is_published)}
              onChange={(e) => onFieldChange("is_published", e.target.checked)}
            />
            Publish immediately
          </label>
        </>
      )}

      {MEDIA_TABS.has(activeTab) && (
        <MediaFieldGroup
          imageFile={form.imageFile}
          previewUrl={previewUrl}
          onFileChange={onFileChange}
          onClearFile={onClearFile}
        />
      )}

      <label className="block space-y-1">
        <span className="text-xs font-bold">Display Order</span>
        <select
          value={String(form.sort_order ?? 0)}
          onChange={(e) => onFieldChange("sort_order", Number(e.target.value))}
          className="w-36 rounded-xl border px-3.5 py-2 text-sm font-semibold tabular-nums"
          style={INPUT_STYLE}
        >
          {[0, 1, 2, 3, 4, 5, 10, 20, 50].map((num) => (
            <option key={num} value={String(num)}>
              {num}
            </option>
          ))}
        </select>
      </label>

      <button
        type="submit"
        disabled={saving}
        className="gk-btn gk-btn-red w-full py-3 text-xs font-extrabold rounded-xl"
      >
        {saving
          ? "Saving..."
          : editingId
          ? `Update ${currentTab.label}`
          : `Save ${currentTab.label}`}
      </button>
    </form>
  );
}