export const TABS = [
  { key: "packages", label: "Packages", endpoint: "/api/packages/" },
  { key: "menus", label: "Menu Items", endpoint: "/api/menu-items/" },
  { key: "services", label: "Services", endpoint: "/api/services/" },
  { key: "gallery", label: "Gallery", endpoint: "/api/gallery-items/" },
  { key: "blog", label: "Blog Posts", endpoint: "/api/blog-posts/" },
];

export const MEDIA_TABS = new Set([
  "packages",
  "menus",
  "services",
  "gallery",
  "blog",
]);

export const SERVICE_SLUG_OPTIONS = [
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
  { value: "tea-breaks-refreshments", label: "Tea Breaks & Refreshments" },
  { value: "buffet-live-stations", label: "Buffet & Live Stations" },
  { value: "custom-dietary-menus", label: "Custom Dietary Menus" },
  { value: "onsite-crew-cleanup", label: "Onsite Crew & Cleanup" },
];

export const SERVICE_TYPE_OPTIONS = [
  { value: "full-service-catering", label: "Full-Service Event Catering" },
  { value: "buffet-station-setup", label: "Buffet & Live Station Setup" },
  { value: "tea-break-hospitality", label: "Tea Break & Refreshment Service" },
  { value: "custom-menu-consultation", label: "Custom & Dietary Menu Service" },
  { value: "onsite-crew-support", label: "Onsite Crew & Cleanup Support" },
];

export const GALLERY_CATEGORY_OPTIONS = [...SERVICE_SLUG_OPTIONS];

export const MENU_CATEGORY_OPTIONS = [
  { value: "main", label: "Main Dish" },
  { value: "side", label: "Side & Accompaniment" },
  { value: "drink", label: "Drink & Beverage" },
  { value: "dessert", label: "Dessert" },
];

export const SERVING_INFO_OPTIONS = [
  "Buffet tray service",
  "Plated individual serving",
  "Live station / chafing dish",
  "Family-style platter",
  "Break & refreshment service",
  "Per portion / takeaway pack",
];

export const DIETARY_OPTIONS = [
  "Standard",
  "Vegetarian friendly",
  "Vegan option available",
  "Gluten-free option",
  "Allergen-aware / Custom",
  "Halal friendly",
  "Contains nuts / dairy",
];

export const WHO_FOR_OPTIONS = [
  "Couples, families & reception planners",
  "Companies, NGOs, schools & conference organizers",
  "Families, parents & graduates",
  "Private hosts celebrating milestones",
  "Offices, schools & break-session organizers",
  "Events with space for food & live stations",
  "Hosts with dietary or custom menu needs",
  "Hosts needing onsite crew & post-event cleanup",
];

export const PRICING_SUMMARY_OPTIONS = [
  "Published menu & package rates",
  "Custom consultation quote",
  "Per-guest event pricing",
  "Tiered service options available",
];

export const SERVICE_INCLUDED_OPTIONS = [
  "Menu planning and consultation",
  "Food preparation",
  "Delivery and setup",
  "Buffet and serving station setup",
  "Plated meal service",
  "Live cooking station",
  "Professional serving staff",
  "Table setup and presentation",
  "Dietary accommodations",
  "Post-event cleanup",
];

export const GALLERY_LOCATION_OPTIONS = [
  "Nakuru",
  "Njoro",
  "Subukia",
  "Bahati",
  "Gilgil",
  "Naivasha",
  "Nairobi",
  "Eldoret",
];

export const INPUT_STYLE = {
  borderColor: "var(--gk-input-border)",
  backgroundColor: "var(--gk-input-bg)",
};

const DEFAULT_SLUG = SERVICE_SLUG_OPTIONS[0].value;

function getBackendOrigin() {
  if (typeof window !== "undefined" && ["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    return `http://${window.location.hostname}:8000`;
  }
  const envBase = (
    import.meta.env?.VITE_API_URL ||
    import.meta.env?.VITE_API_BASE ||
    import.meta.env?.VITE_API_BASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  if (!envBase) return "";
  return envBase.endsWith("/api") ? envBase.slice(0, -4) : envBase;
}

export function normalizeMediaUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:") ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  const origin = getBackendOrigin();
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return origin ? `${origin}${normalizedPath}` : normalizedPath;
}

export function extractListPayload(data) {
  if (Array.isArray(data)) return data;
  for (const key of ["results", "items", "data"]) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
}

export function resolveItemImage(item) {
  if (!item || typeof item !== "object") return "";
  const candidate =
    item.resolved_image_url ||
    item.image_url ||
    (typeof item.image === "string" ? item.image : item.image?.url) ||
    item.image_file ||
    item.thumbnail_url ||
    item.thumbnail ||
    item.photo ||
    item.cover_image ||
    "";
  return normalizeMediaUrl(candidate);
}

export function resolveItemVideo(item) {
  if (!item || typeof item !== "object") return "";
  const candidate =
    item.resolved_video_url || item.video_url || item.video || "";
  return normalizeMediaUrl(candidate);
}

export const EMPTY_FORMS = {
  packages: {
    name: "",
    subtitle: "",
    service_slug: DEFAULT_SLUG,
    price_kes: "",
    per_guest: false,
    min_guests: "",
    featuresText: "",
    imageFile: null,
    existingImage: "",
    removeImage: false,
    is_featured: false,
    is_active: true,
    sort_order: 0,
  },
  menus: {
    name: "",
    service_slug: DEFAULT_SLUG,
    description: "",
    serving_info: SERVING_INFO_OPTIONS[0],
    dietary_notes: DIETARY_OPTIONS[0],
    price_kes: "",
    is_available: true,
    imageFile: null,
    existingImage: "",
    removeImage: false,
    sort_order: 0,
  },
  services: {
    title: "",
    slug: DEFAULT_SLUG,
    summary: "",
    overview: "",
    who_for: WHO_FOR_OPTIONS[0],
    where: "",
    included: [],
    pricing_summary: PRICING_SUMMARY_OPTIONS[0],
    next_step: "",
    cta_primary: "",
    cta_secondary: "",
    imageFile: null,
    existingImage: "",
    removeImage: false,
    videoFile: null,
    existingVideo: "",
    removeVideo: false,
    mediaType: "image",
    is_active: true,
    sort_order: 0,
  },
  gallery: {
    title: "",
    caption: "",
    service_slug: DEFAULT_SLUG,
    location: GALLERY_LOCATION_OPTIONS[0],
    event_date: "",
    imageFile: null,
    existingImage: "",
    removeImage: false,
    videoFile: null,
    existingVideo: "",
    removeVideo: false,
    mediaType: "image",
    is_featured: false,
    is_active: true,
    sort_order: 0,
  },
  blog: {
    title: "",
    summary: "",
    content: "",
    imageFile: null,
    existingImage: "",
    removeImage: false,
    is_active: true,
    sort_order: 0,
  },
};

export function itemToForm(tabKey, item) {
  const base = EMPTY_FORMS[tabKey] || EMPTY_FORMS.packages;
  if (!item) return { ...base };

  const existingImage = resolveItemImage(item);
  const existingVideo = resolveItemVideo(item);

  const shared = {
    ...base,
    imageFile: null,
    existingImage,
    removeImage: false,
    videoFile: null,
    existingVideo,
    removeVideo: false,
    mediaType:
      (tabKey === "services" || tabKey === "gallery") && existingVideo
        ? "video"
        : "image",
    is_active: item.is_active !== false,
    sort_order: item.sort_order ?? 0,
  };

  if (tabKey === "packages") {
    return {
      ...shared,
      name: item.name || "",
      subtitle: item.subtitle || "",
      service_slug: item.service_slug || item.slug || DEFAULT_SLUG,
      price_kes: item.price_kes ?? "",
      per_guest: Boolean(item.per_guest),
      min_guests: item.min_guests ?? "",
      featuresText: Array.isArray(item.features) ? item.features.join("\n") : "",
      is_featured: Boolean(item.is_featured),
    };
  }

  if (tabKey === "menus") {
    return {
      ...shared,
      name: item.name || "",
      service_slug: item.service_slug || DEFAULT_SLUG,
      description: item.description || "",
      serving_info: item.serving_info || SERVING_INFO_OPTIONS[0],
      dietary_notes: item.dietary_notes || DIETARY_OPTIONS[0],
      price_kes: item.price_kes ?? "",
      is_available: item.is_available !== false,
    };
  }

  if (tabKey === "services") {
    const includedList = Array.isArray(item.included)
      ? item.included
      : typeof item.included === "string" && item.included.trim()
      ? item.included.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    return {
      ...shared,
      title: item.title || "",
      slug: item.slug || DEFAULT_SLUG,
      summary: item.summary || "",
      overview: item.overview || "",
      who_for: item.who_for || WHO_FOR_OPTIONS[0],
      where: item.where || "",
      included: includedList,
      pricing_summary: item.pricing_summary || PRICING_SUMMARY_OPTIONS[0],
      next_step: item.next_step || "",
      cta_primary: item.cta_primary || "",
      cta_secondary: item.cta_secondary || "",
    };
  }

  if (tabKey === "blog") {
    return {
      ...shared,
      title: item.title || "",
      summary: item.summary || "",
      content: item.content || "",
    };
  }

  return {
    ...shared,
    title: item.title || "",
    caption: item.caption || "",
    service_slug: item.service_slug || item.category || DEFAULT_SLUG,
    location: item.location || GALLERY_LOCATION_OPTIONS[0],
    event_date: item.event_date || "",
    is_featured: Boolean(item.is_featured),
  };
}

function serializeFields(tabKey, form) {
  if (tabKey === "packages") {
    const features = String(form.featuresText || "")
      .split("\n")
      .map((feature) => feature.trim())
      .filter(Boolean);
    return {
      name: form.name,
      subtitle: form.subtitle || "",
      service_slug: form.service_slug || DEFAULT_SLUG,
      price_kes: form.price_kes ?? "",
      per_guest: Boolean(form.per_guest),
      min_guests:
        form.min_guests === "" || form.min_guests == null
          ? null
          : Number(form.min_guests),
      features,
      is_featured: Boolean(form.is_featured),
      is_active: form.is_active !== false,
      sort_order: form.sort_order ?? 0,
    };
  }

  if (tabKey === "menus") {
    return {
      name: form.name,
      service_slug: form.service_slug || DEFAULT_SLUG,
      description: form.description || "",
      serving_info: form.serving_info || SERVING_INFO_OPTIONS[0],
      dietary_notes: form.dietary_notes || DIETARY_OPTIONS[0],
      price_kes: form.price_kes ?? "",
      is_available: form.is_available !== false,
      sort_order: form.sort_order ?? 0,
    };
  }

  if (tabKey === "services") {
    return {
      title: form.title,
      slug: form.slug || DEFAULT_SLUG,
      summary: form.summary || "",
      overview: form.overview || "",
      who_for: form.who_for || WHO_FOR_OPTIONS[0],
      where: form.where || "",
      included: Array.isArray(form.included)
        ? form.included.join(", ")
        : form.included || "",
      pricing_summary: form.pricing_summary || PRICING_SUMMARY_OPTIONS[0],
      next_step: form.next_step || "",
      cta_primary: form.cta_primary || "",
      cta_secondary: form.cta_secondary || "",
      is_active: form.is_active !== false,
      sort_order: form.sort_order ?? 0,
    };
  }

  if (tabKey === "blog") {
    return {
      title: form.title,
      summary: form.summary,
      content: form.content,
      is_active: form.is_active !== false,
      sort_order: form.sort_order ?? 0,
    };
  }

  return {
    title: form.title,
    caption: form.caption || "",
    service_slug: form.service_slug || DEFAULT_SLUG,
    location: form.location || GALLERY_LOCATION_OPTIONS[0],
    event_date: form.event_date || "",
    is_featured: Boolean(form.is_featured),
    is_active: form.is_active !== false,
    sort_order: form.sort_order ?? 0,
  };
}

export function buildCatalogPayload(tabKey, form) {
  const payload = serializeFields(tabKey, form);
  const supportsVideo = tabKey === "services" || tabKey === "gallery";
  const exclusiveMedia = tabKey === "gallery";
  const hasImageFile =
    (!exclusiveMedia || form.mediaType === "image") &&
    typeof File !== "undefined" &&
    form.imageFile instanceof File;
  const hasVideoFile =
    supportsVideo &&
    (!exclusiveMedia || form.mediaType === "video") &&
    typeof File !== "undefined" &&
    form.videoFile instanceof File;
  const removeImage =
    Boolean(form.removeImage) || (exclusiveMedia && form.mediaType === "video");
  const removeVideo =
    Boolean(form.removeVideo) || (exclusiveMedia && form.mediaType === "image");

  if (hasImageFile || hasVideoFile) {
    const fd = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      fd.append(
        key,
        typeof value === "object" ? JSON.stringify(value) : String(value)
      );
    });
    if (removeImage) fd.append("remove_image", "true");
    if (supportsVideo && removeVideo) {
      fd.append("remove_video", "true");
    }
    if (hasImageFile) {
      fd.append("image", form.imageFile, form.imageFile.name);
    }
    if (hasVideoFile) {
      fd.append("video", form.videoFile, form.videoFile.name);
    }
    return fd;
  }

  if (removeImage) payload.image = null;
  if (supportsVideo && removeVideo) payload.video = null;

  return payload;
}