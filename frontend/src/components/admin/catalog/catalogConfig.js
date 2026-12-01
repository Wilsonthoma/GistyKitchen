export const TABS = [
  { key: "packages", label: "Packages", endpoint: "/api/packages/" },
  { key: "menus", label: "Menu Items", endpoint: "/api/menu-items/" },
  { key: "services", label: "Services", endpoint: "/api/services/" },
  { key: "categories", label: "Categories", endpoint: "/api/event-categories/" },
  { key: "gallery", label: "Gallery", endpoint: "/api/gallery-items/" },
  { key: "blog", label: "Blog", endpoint: "/api/blog-posts/" },
];

export const MEDIA_TABS = new Set(["menus", "services", "gallery", "blog"]);

export const MENU_CATEGORY_OPTIONS = [
  { value: "main", label: "Main Dish" },
  { value: "appetizer", label: "Appetizer & Starter" },
  { value: "sides", label: "Sides & Accompaniments" },
  { value: "grill", label: "Grill & Nyama Choma" },
  { value: "dessert", label: "Dessert & Pastry" },
  { value: "beverage", label: "Drinks & Refreshments" },
];

export const SERVING_INFO_OPTIONS = [
  "Buffet tray service",
  "Plated individual serving",
  "Live station / chafing dish",
  "Family-style platter",
  "Per portion / takeaway pack",
];

export const DIETARY_OPTIONS = [
  "Standard",
  "Vegetarian friendly",
  "Vegan option available",
  "Gluten-free option",
  "Halal friendly",
  "Contains nuts / dairy",
];

export const WHO_FOR_OPTIONS = [
  "Weddings & Receptions",
  "Corporate Events & Conferences",
  "Birthdays & Celebrations",
  "Graduations & Family Gatherings",
  "Private Dinners & VIP Hosts",
];

export const WHERE_OPTIONS = [
  "Nakuru & Subukia / Bahati / Gilgil",
  "Nairobi & Greater Metro",
  "Rift Valley Region",
  "Nationwide (By Arrangement)",
  "Client Venue or Outdoor Setup",
];

export const INCLUDED_OPTIONS = [
  "Chef prep, serving staff & chafing equipment",
  "Buffet setup, serving utensils & table dressing",
  "Full catering team, setup & post-event cleanup",
  "Custom menu tasting & delivery coordination",
  "Drop-off & setup only",
];

export const PRICING_SUMMARY_OPTIONS = [
  "Custom quote based on guest count",
  "Per-guest package pricing (KES)",
  "Flat event service rate (KES)",
  "Tiered packages available",
];

export const NEXT_STEP_OPTIONS = [
  "Submit an event inquiry with guest count and date",
  "Book a menu consultation or tasting",
  "Request a tailored quote",
  "Call our events desk to confirm availability",
];

export const CTA_PRIMARY_OPTIONS = [
  "Request a Quote",
  "Book This Service",
  "Get Custom Pricing",
  "Inquire Now",
];

export const CTA_SECONDARY_OPTIONS = [
  "Call Now",
  "View Menus",
  "See Packages",
  "Chat on WhatsApp",
];

export const GALLERY_CATEGORY_OPTIONS = [
  { value: "wedding", label: "Wedding" },
  { value: "corporate", label: "Corporate" },
  { value: "birthday", label: "Birthday" },
  { value: "graduation", label: "Graduation" },
  { value: "family", label: "Family & Social" },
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

export const BLOG_AUTHOR_OPTIONS = [
  "GistyKitchen Culinary Team",
  "Head Chef — GistyKitchen",
  "Events & Hospitality Desk",
];

export const INPUT_STYLE = {
  borderColor: "var(--gk-border)",
  backgroundColor: "var(--gk-white)",
};

export function slugify(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function extractListPayload(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export function resolveItemImage(item) {
  if (!item || typeof item !== "object") return "";
  return item.image || item.image_file || item.photo || "";
}

export const EMPTY_FORMS = {
  packages: {
    name: "",
    subtitle: "",
    price_kes: "",
    per_guest: false,
    min_guests: "",
    featuresText: "",
    is_featured: false,
    sort_order: 0,
  },
  menus: {
    name: "",
    category: "main",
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
    summary: "",
    overview: "",
    who_for: WHO_FOR_OPTIONS[0],
    where: WHERE_OPTIONS[0],
    included: INCLUDED_OPTIONS[0],
    pricing_summary: PRICING_SUMMARY_OPTIONS[0],
    next_step: NEXT_STEP_OPTIONS[0],
    cta_primary: CTA_PRIMARY_OPTIONS[0],
    cta_secondary: CTA_SECONDARY_OPTIONS[0],
    imageFile: null,
    existingImage: "",
    sort_order: 0,
  },
  categories: {
    name: "",
    slug: "",
    description: "",
    sort_order: 0,
  },
  gallery: {
    title: "",
    caption: "",
    category: "wedding",
    location: GALLERY_LOCATION_OPTIONS[0],
    event_date: "",
    imageFile: null,
    existingImage: "",
    is_featured: false,
    sort_order: 0,
  },
  blog: {
    title: "",
    slug: "",
    author: BLOG_AUTHOR_OPTIONS[0],
    excerpt: "",
    content: "",
    imageFile: null,
    existingImage: "",
    is_published: true,
    sort_order: 0,
  },
};

export function itemToForm(tabKey, item) {
  const base = EMPTY_FORMS[tabKey] || EMPTY_FORMS.packages;
  if (!item) return base;

  if (tabKey === "packages") {
    return {
      ...base,
      name: item.name || "",
      subtitle: item.subtitle || "",
      price_kes: item.price_kes ?? "",
      per_guest: Boolean(item.per_guest),
      min_guests: item.min_guests ?? "",
      featuresText: Array.isArray(item.features) ? item.features.join("\n") : "",
      is_featured: Boolean(item.is_featured),
      sort_order: item.sort_order ?? 0,
    };
  }

  if (tabKey === "menus") {
    return {
      ...base,
      name: item.name || "",
      category: item.category || "main",
      description: item.description || "",
      serving_info: item.serving_info || SERVING_INFO_OPTIONS[0],
      dietary_notes: item.dietary_notes || DIETARY_OPTIONS[0],
      price_kes: item.price_kes ?? "",
      is_available: item.is_available !== false,
      imageFile: null,
      existingImage: resolveItemImage(item),
      sort_order: item.sort_order ?? 0,
    };
  }

  if (tabKey === "services") {
    return {
      ...base,
      title: item.title || "",
      summary: item.summary || "",
      overview: item.overview || "",
      who_for: item.who_for || WHO_FOR_OPTIONS[0],
      where: item.where || WHERE_OPTIONS[0],
      included: item.included || INCLUDED_OPTIONS[0],
      pricing_summary: item.pricing_summary || PRICING_SUMMARY_OPTIONS[0],
      next_step: item.next_step || NEXT_STEP_OPTIONS[0],
      cta_primary: item.cta_primary || CTA_PRIMARY_OPTIONS[0],
      cta_secondary: item.cta_secondary || CTA_SECONDARY_OPTIONS[0],
      imageFile: null,
      existingImage: resolveItemImage(item),
      sort_order: item.sort_order ?? 0,
    };
  }

  if (tabKey === "categories") {
    return {
      ...base,
      name: item.name || "",
      slug: item.slug || "",
      description: item.description || "",
      sort_order: item.sort_order ?? 0,
    };
  }

  if (tabKey === "blog") {
    return {
      ...base,
      title: item.title || "",
      slug: item.slug || "",
      author: item.author || BLOG_AUTHOR_OPTIONS[0],
      excerpt: item.excerpt || "",
      content: item.content || "",
      imageFile: null,
      existingImage: resolveItemImage(item),
      is_published: item.is_published !== false,
      sort_order: item.sort_order ?? 0,
    };
  }

  return {
    ...base,
    title: item.title || "",
    caption: item.caption || "",
    category: item.category || "wedding",
    location: item.location || GALLERY_LOCATION_OPTIONS[0],
    event_date: item.event_date || "",
    imageFile: null,
    existingImage: resolveItemImage(item),
    is_featured: Boolean(item.is_featured),
    sort_order: item.sort_order ?? 0,
  };
}

export function buildCatalogPayload(tabKey, form) {
  const sortOrder = Number(form.sort_order || 0);

  if (form.imageFile) {
    const fd = new FormData();
    fd.append("sort_order", String(sortOrder));
    fd.append("image", form.imageFile);

    if (tabKey === "menus") {
      fd.append("name", form.name);
      fd.append("category", form.category);
      fd.append("description", form.description);
      fd.append("serving_info", form.serving_info);
      fd.append("dietary_notes", form.dietary_notes);
      fd.append("price_kes", String(Number(form.price_kes || 0)));
      fd.append("is_available", String(Boolean(form.is_available)));
    } else if (tabKey === "services") {
      fd.append("title", form.title);
      fd.append("summary", form.summary);
      fd.append("overview", form.overview);
      fd.append("who_for", form.who_for);
      fd.append("where", form.where);
      fd.append("included", form.included);
      fd.append("pricing_summary", form.pricing_summary);
      fd.append("next_step", form.next_step);
      fd.append("cta_primary", form.cta_primary);
      fd.append("cta_secondary", form.cta_secondary);
    } else if (tabKey === "gallery") {
      fd.append("title", form.title);
      fd.append("caption", form.caption);
      fd.append("category", form.category);
      fd.append("location", form.location);
      if (form.event_date) fd.append("event_date", form.event_date);
      fd.append("is_featured", String(Boolean(form.is_featured)));
    } else if (tabKey === "blog") {
      fd.append("title", form.title);
      fd.append("slug", form.slug || slugify(form.title));
      fd.append("author", form.author);
      fd.append("excerpt", form.excerpt);
      fd.append("content", form.content);
      fd.append("is_published", String(Boolean(form.is_published)));
    }
    return fd;
  }

  const payload = { ...form, sort_order: sortOrder };
  delete payload.imageFile;
  delete payload.existingImage;

  if (tabKey === "packages") {
    payload.price_kes = Number(form.price_kes || 0);
    payload.min_guests = form.min_guests ? Number(form.min_guests) : null;
    payload.features = String(form.featuresText || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    delete payload.featuresText;
  } else if (tabKey === "menus") {
    payload.price_kes = Number(form.price_kes || 0);
  } else if (tabKey === "gallery" && !payload.event_date) {
    payload.event_date = null;
  } else if (tabKey === "blog" && !payload.slug) {
    payload.slug = slugify(form.title);
  }

  return payload;
}