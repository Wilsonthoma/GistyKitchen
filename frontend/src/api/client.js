const DEFAULT_API_BASE =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? `http://${window.location.hostname}:8000/api`
    : "";

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  DEFAULT_API_BASE;

function getCookie(name) {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : "";
}

export async function ensureCsrfCookie() {
  const res = await fetch(`${API_BASE}/auth/csrf/`, {
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error("Could not initialize CSRF token from backend.");
  }
  const data = await res.json();
  return data.csrftoken || getCookie("csrftoken");
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const needsCsrf = !["GET", "HEAD", "OPTIONS"].includes(method);

  let csrfToken = getCookie("csrftoken");
  if (needsCsrf && !csrfToken) {
    csrfToken = await ensureCsrfCookie();
  }

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (needsCsrf && csrfToken) {
    headers["X-CSRFToken"] = csrfToken;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      payload.detail ||
      (typeof payload === "object"
        ? JSON.stringify(payload)
        : `Request failed (${response.status})`);
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

export const authApi = {
  csrf: ensureCsrfCookie,
  async me() {
    try {
      return await apiRequest("/auth/me/");
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        return null;
      }
      throw err;
    }
  },
  login: async (username, password) => {
    await ensureCsrfCookie();
    return apiRequest("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },
  logout: async () => {
    try {
      return await apiRequest("/auth/logout/", {
        method: "POST",
      });
    } catch {
      return null;
    }
  },
};

export const cateringApi = {
  dashboardSummary: () => apiRequest("/dashboard/summary/"),
  analytics: () => apiRequest("/analytics/"),
  catalog: () => apiRequest("/catalog/"),
  listEvents: () => apiRequest("/events/"),
  listMenuItems: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set("category", params.category);
    if (params.service_slug) query.set("service_slug", params.service_slug);
    const suffix = query.toString() ? `?${query}` : "";
    return apiRequest(`/menu-items/${suffix}`);
  },
  listPackages: () => apiRequest("/packages/"),
  listServices: () => apiRequest("/services/"),
  listBlogPosts: () => apiRequest("/blog-posts/"),
  listGallery: (params = {}) => {
    const query = new URLSearchParams();
    if (params.service_slug) query.set("service_slug", params.service_slug);
    const suffix = query.toString() ? `?${query}` : "";
    return apiRequest(`/gallery-items/${suffix}`);
  },
  createEvent: (data) =>
    apiRequest("/events/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateEvent: (eventId, data) =>
    apiRequest(`/events/${eventId}/`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  updateEventAllocation: (eventId, data) =>
    apiRequest(`/events/${eventId}/allocation/`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  listInstallments: () => apiRequest("/installments/"),
  listInquiries: () => apiRequest("/inquiries/"),
  submitInquiry: (data) =>
    apiRequest("/inquiries/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateInquiryStatus: (inquiryId, status) =>
    apiRequest(`/inquiries/${inquiryId}/`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  convertInquiry: (inquiryId, payload) =>
    apiRequest(`/inquiries/${inquiryId}/convert/`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  requestStkPush: (installmentId, phone) =>
    apiRequest(`/payments/installments/${installmentId}/request-stk/`, {
      method: "POST",
      body: JSON.stringify(phone ? { phone } : {}),
    }),
  recordManualPayment: (installmentId, payload) =>
    apiRequest(`/payments/installments/${installmentId}/record-manual/`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const usersApi = {
  list: () => apiRequest("/users/"),
  create: (payload) =>
    apiRequest("/users/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateRole: (userId, payload) =>
    apiRequest(`/users/${userId}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};