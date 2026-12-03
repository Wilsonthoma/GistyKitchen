export const TABS = [
  { key: "packages", label: "Packages", endpoint: "/api/packages/" },
  { key: "menus", label: "Menu Items", endpoint: "/api/menu-items/" },
  { key: "services", label: "Services", endpoint: "/api/services/" },
  { key: "gallery", label: "Gallery", endpoint: "/api/gallery-items/" },
];

export const MEDIA_TABS = new Set([
  "packages",
  "menus",
  "services",
  "gallery",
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
const DEFAULT_SERVICE_TYPE = SERVICE_TYPE_OPTIONS[0].value;

export function extractListPayload(data) {
  if (Array.isArray(data)) return data;
  for (const key of ["results", "items", "data"]) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
}

export function resolveItemImage(item) {
  if (!item || typeof item !== "object") return "";
  return (
    item.resolved_image_url ||
    item.image ||
    item.image_file ||
    item.photo ||
    ""
  );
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
    sort_order: 0,
  },
  services: {
    title: "",
    service_type: DEFAULT_SERVICE_TYPE,
    summary: "",
    who_for: WHO_FOR_OPTIONS[0],
    pricing_summary: PRICING_SUMMARY_OPTIONS[0],
    imageFile: null,
    existingImage: "",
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
    is_featured: false,
    is_active: true,
    sort_order: 0,
  },
};

export function itemToForm(tabKey, item) {
  const base = EMPTY_FORMS[tabKey] || EMPTY_FORMS.packages;
  if (!item) return { ...base };

  const shared = {
    ...base,
    imageFile: null,
    existingImage: resolveItemImage(item),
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
    return {
      ...shared,
      title: item.title || "",
      service_type: item.service_type || DEFAULT_SERVICE_TYPE,
      summary: item.summary || "",
      who_for: item.who_for || WHO_FOR_OPTIONS[0],
      pricing_summary: item.pricing_summary || PRICING_SUMMARY_OPTIONS[0],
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
    return {
      name: form.name,
      subtitle: form.subtitle || "",
      service_slug: form.service_slug || DEFAULT_SLUG,
      price_kes: form.price_kes ?? "",
      per_guest: Boolean(form.per_guest),
      min_guests: form.min_guests ?? "",
      features: form.featuresText || "",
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
      service_type: form.service_type || DEFAULT_SERVICE_TYPE,
      summary: form.summary || "",
      who_for: form.who_for || WHO_FOR_OPTIONS[0],
      pricing_summary: form.pricing_summary || PRICING_SUMMARY_OPTIONS[0],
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

  if (form.imageFile instanceof File) {
    const fd = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      fd.append(key, String(value));
    });
    fd.append("image", form.imageFile, form.imageFile.name);
    return fd;
  }

  return payload;
}