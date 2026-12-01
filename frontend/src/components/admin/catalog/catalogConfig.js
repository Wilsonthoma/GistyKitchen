export const TABS = [
  { key: "packages", label: "Packages", endpoint: "/api/packages/" },
  { key: "menus", label: "Menu Items", endpoint: "/api/menu-items/" },
  { key: "services", label: "Services", endpoint: "/api/services/" },
  { key: "categories", label: "Categories", endpoint: "/api/event-categories/" },
  { key: "gallery", label: "Gallery", endpoint: "/api/gallery-items/" },
  { key: "blog", label: "Blog", endpoint: "/api/blog-posts/" },
];

export const MEDIA_TABS = new Set(["menus", "services", "gallery", "blog"]);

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
    serving_info: "",
    dietary_notes: "",
    price_kes: "",
    is_available: true,
    image_url: "",
    imageFile: null,
    sort_order: 0,
  },
  services: {
    title: "",
    summary: "",
    overview: "",
    who_for: "",
    where: "",
    included: "",
    pricing_summary: "",
    next_step: "",
    cta_primary: "Request a Quote",
    cta_secondary: "Call Now",
    image_url: "",
    imageFile: null,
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
    location: "",
    event_date: "",
    image_url: "",
    imageFile: null,
    is_featured: false,
    sort_order: 0,
  },
  blog: {
    title: "",
    slug: "",
    author: "",
    excerpt: "",
    content: "",
    image_url: "",
    imageFile: null,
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
      serving_info: item.serving_info || "",
      dietary_notes: item.dietary_notes || "",
      price_kes: item.price_kes ?? "",
      is_available: item.is_available !== false,
      image_url: item.image_url || item.image || "",
      imageFile: null,
      sort_order: item.sort_order ?? 0,
    };
  }

  if (tabKey === "services") {
    return {
      ...base,
      title: item.title || "",
      summary: item.summary || "",
      overview: item.overview || "",
      who_for: item.who_for || "",
      where: item.where || "",
      included: item.included || "",
      pricing_summary: item.pricing_summary || "",
      next_step: item.next_step || "",
      cta_primary: item.cta_primary || "Request a Quote",
      cta_secondary: item.cta_secondary || "Call Now",
      image_url: item.image_url || item.image || "",
      imageFile: null,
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
      author: item.author || "",
      excerpt: item.excerpt || "",
      content: item.content || "",
      image_url: item.image_url || item.image || "",
      imageFile: null,
      is_published: item.is_published !== false,
      sort_order: item.sort_order ?? 0,
    };
  }

  return {
    ...base,
    title: item.title || "",
    caption: item.caption || "",
    category: item.category || "wedding",
    location: item.location || "",
    event_date: item.event_date || "",
    image_url: item.image_url || item.image || "",
    imageFile: null,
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
    if (form.image_url) fd.append("image_url", form.image_url);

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
