import { INPUT_STYLE, MEDIA_TABS } from "./catalogConfig";
import MediaFieldGroup from "./MediaFieldGroup";

export default function CatalogItemForm({
  activeTab,
  currentTab,
  form,
  previewUrl,
  editingId,
  saving,
  onFieldChange,
  onFileChange,
  onUrlChange,
  onReset,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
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
            onClick={onReset}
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
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Subtitle</span>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => onFieldChange("subtitle", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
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
                value={form.price_kes}
                onChange={(e) => onFieldChange("price_kes", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
                style={INPUT_STYLE}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Min Guests</span>
              <input
                type="number"
                min="1"
                value={form.min_guests}
                onChange={(e) => onFieldChange("min_guests", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Features (One per line)</span>
            <textarea
              rows={4}
              value={form.featuresText}
              onChange={(e) => onFieldChange("featuresText", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="flex flex-wrap gap-4 text-xs font-bold pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.per_guest}
                onChange={(e) => onFieldChange("per_guest", e.target.checked)}
              />
              Per Guest
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => onFieldChange("is_featured", e.target.checked)}
              />
              Featured
            </label>
          </div>
        </>
      )}

      {activeTab === "menus" && (
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">Dish Name</span>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Category</span>
              <input
                type="text"
                value={form.category}
                onChange={(e) => onFieldChange("category", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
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
                onChange={(e) => onFieldChange("price_kes", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm tabular-nums"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => onFieldChange("description", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Serving Info</span>
              <input
                type="text"
                value={form.serving_info}
                onChange={(e) => onFieldChange("serving_info", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Dietary Notes</span>
              <input
                type="text"
                value={form.dietary_notes}
                onChange={(e) => onFieldChange("dietary_notes", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => onFieldChange("is_available", e.target.checked)}
            />
            Available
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
              onChange={(e) => onFieldChange("title", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Summary</span>
            <textarea
              rows={3}
              value={form.summary}
              onChange={(e) => onFieldChange("summary", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Service Overview</span>
            <input
              type="text"
              value={form.overview}
              onChange={(e) => onFieldChange("overview", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Who For</span>
              <input
                type="text"
                value={form.who_for}
                onChange={(e) => onFieldChange("who_for", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Where</span>
              <input
                type="text"
                value={form.where}
                onChange={(e) => onFieldChange("where", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Included</span>
              <input
                type="text"
                value={form.included}
                onChange={(e) => onFieldChange("included", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Pricing</span>
              <input
                type="text"
                value={form.pricing_summary}
                onChange={(e) =>
                  onFieldChange("pricing_summary", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Next Step</span>
            <input
              type="text"
              value={form.next_step}
              onChange={(e) => onFieldChange("next_step", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Primary Action</span>
              <input
                type="text"
                value={form.cta_primary}
                onChange={(e) => onFieldChange("cta_primary", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Secondary Action</span>
              <input
                type="text"
                value={form.cta_secondary}
                onChange={(e) => onFieldChange("cta_secondary", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>
          </div>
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
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Slug</span>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => onFieldChange("slug", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => onFieldChange("description", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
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
              onChange={(e) => onFieldChange("title", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Occasion</span>
              <select
                value={form.category}
                onChange={(e) => onFieldChange("category", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm font-semibold"
                style={INPUT_STYLE}
              >
                <option value="wedding">Wedding</option>
                <option value="corporate">Corporate</option>
                <option value="birthday">Birthday</option>
                <option value="graduation">Graduation</option>
                <option value="family">Family &amp; Social</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Event Date</span>
              <input
                type="date"
                value={form.event_date}
                onChange={(e) => onFieldChange("event_date", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Location</span>
            <input
              type="text"
              value={form.location}
              onChange={(e) => onFieldChange("location", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Caption</span>
            <input
              type="text"
              value={form.caption}
              onChange={(e) => onFieldChange("caption", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => onFieldChange("is_featured", e.target.checked)}
            />
            Featured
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
              value={form.title}
              onChange={(e) => onFieldChange("title", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold">Author</span>
              <input
                type="text"
                value={form.author}
                onChange={(e) => onFieldChange("author", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold">Slug</span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => onFieldChange("slug", e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={INPUT_STYLE}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Excerpt</span>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => onFieldChange("excerpt", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">Article Body</span>
            <textarea
              rows={5}
              required
              value={form.content}
              onChange={(e) => onFieldChange("content", e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={INPUT_STYLE}
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => onFieldChange("is_published", e.target.checked)}
            />
            Published
          </label>
        </>
      )}

      {MEDIA_TABS.has(activeTab) && (
        <MediaFieldGroup
          imageUrl={form.image_url}
          imageFile={form.imageFile}
          previewUrl={previewUrl}
          onFileChange={onFileChange}
          onUrlChange={onUrlChange}
        />
      )}

      <label className="block space-y-1">
        <span className="text-xs font-bold">Sort Order</span>
        <input
          type="number"
          value={form.sort_order}
          onChange={(e) =>
            onFieldChange("sort_order", Number(e.target.value || 0))
          }
          className="w-28 rounded-lg border px-3 py-2 text-sm tabular-nums"
          style={INPUT_STYLE}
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
  );
}
