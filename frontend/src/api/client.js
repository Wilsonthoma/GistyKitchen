// frontend/src/api/client.js

const DEFAULT_API_BASE =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? `http://${window.location.hostname}:8000`
    : "";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  import.meta.env.VITE_API_BASE_URL ||
  DEFAULT_API_BASE
).replace(/\/+$/, "");

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let _csrfToken = null;
let _csrfPromise = null;

export function setCsrfToken(token) {
  _csrfToken = token || null;
}

export function getCsrfToken() {
  return _csrfToken || "";
}

/**
 * Always fetches CSRF token from JSON response and caches in memory.
 * Never relies on document.cookie — cross-domain cannot read the backend cookie.
 */
export async function ensureCsrfCookie(force = false) {
  if (_csrfToken && !force) return _csrfToken;
  if (_csrfPromise && !force) return _csrfPromise;

  const csrfUrl = API_BASE.endsWith("/api")
    ? `${API_BASE}/auth/csrf/`
    : `${API_BASE}/api/auth/csrf/`;

  _csrfPromise = (async () => {
    try {
      const response = await fetch(csrfUrl, {
        credentials: "include",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Could not initialize CSRF token.");
      }
      const data = await response.json().catch(() => ({}));
      if (data && data.csrftoken) {
        _csrfToken = data.csrftoken;
        return _csrfToken;
      }
      return _csrfToken || "";
    } catch {
      return _csrfToken || "";
    } finally {
      _csrfPromise = null;
    }
  })();

  return _csrfPromise;
}

function resolveApiUrl(path) {
  const cleanPath = path.startsWith("/api/")
    ? path
    : `/api/${String(path || "").replace(/^\/+/, "")}`;

  if (!API_BASE) return cleanPath;

  if (API_BASE.endsWith("/api") && cleanPath.startsWith("/api/")) {
    return `${API_BASE}${cleanPath.slice(4)}`;
  }
  return `${API_BASE}${cleanPath}`;
}

export function invalidateCatalogCache() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("gk:catalog-invalidated"));
  try {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith("gk_catalog_"))
      .forEach((key) => sessionStorage.removeItem(key));
  } catch {
    // ignore
  }
}

export async function apiRequest(
  path,
  { method = "GET", body, headers = {}, _retriedCsrf = false } = {}
) {
  const upperMethod = String(method || "GET").toUpperCase();
  const url = resolveApiUrl(path);
  const requestHeaders = { ...headers };
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const isMutating = MUTATING_METHODS.has(upperMethod);

  if (body !== undefined && !isFormData && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (isMutating && !requestHeaders["X-CSRFToken"]) {
    let csrfToken = getCsrfToken();
    if (!csrfToken) {
      csrfToken = await ensureCsrfCookie();
    }
    if (csrfToken) {
      requestHeaders["X-CSRFToken"] = csrfToken;
    }
  }

  const response = await fetch(url, {
    method: upperMethod,
    credentials: "include",
    headers: requestHeaders,
    ...(body !== undefined
      ? {
          body: isFormData
            ? body
            : typeof body === "string"
            ? body
            : JSON.stringify(body),
        }
      : {}),
  });

  if (response.status === 403 && isMutating && !_retriedCsrf) {
    await ensureCsrfCookie(true);
    return apiRequest(path, {
      method: upperMethod,
      body,
      headers,
      _retriedCsrf: true,
    });
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.toLowerCase().includes("application/json");
  const rawText = await response.text();

  let data = null;
  if (rawText) {
    if (isJson) {
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Invalid JSON response from ${url}`);
      }
    } else {
      data = rawText;
    }
  }

  if (!response.ok) {
    if (data && typeof data === "object") {
      const message =
        data.detail ||
        data.error ||
        data.message ||
        Object.entries(data)
          .map(
            ([field, val]) =>
              `${field}: ${Array.isArray(val) ? val.join(", ") : String(val)}`
          )
          .join(" | ");
      const err = new Error(message || `Request failed (${response.status})`);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    const err = new Error(`Request failed (${response.status}) for ${url}`);
    err.status = response.status;
    throw err;
  }

  if (rawText && !isJson) {
    throw new Error(`Expected a JSON response from ${url}.`);
  }

  return data;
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
    await ensureCsrfCookie(true);
    const result = await apiRequest("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    // Prefer the rotated token returned in the login response
    if (result && result.csrftoken) {
      _csrfToken = result.csrftoken;
    } else {
      // Fetch a fresh token as fallback (post-login Django rotates it)
      _csrfToken = null;
      await ensureCsrfCookie(true);
    }
    return result;
  },

  verifyOtp: async (sessionToken, otp) => {
    await ensureCsrfCookie();
    return apiRequest("/auth/verify-otp/", {
      method: "POST",
      body: JSON.stringify({ session_token: sessionToken, otp }),
    });
  },

  resendOtp: async (sessionToken) => {
    await ensureCsrfCookie();
    return apiRequest("/auth/resend-otp/", {
      method: "POST",
      body: JSON.stringify({ session_token: sessionToken }),
    });
  },

  logout: async () => {
    try {
      await ensureCsrfCookie();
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
  listAssets: () => apiRequest("/assets/"),
  createAsset: (payload) =>
    apiRequest("/assets/", { method: "POST", body: payload }),
  updateAsset: (assetId, payload) =>
    apiRequest(`/assets/${assetId}/`, { method: "PATCH", body: payload }),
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
    apiRequest("/events/", { method: "POST", body: data }),
  updateEvent: (eventId, data) =>
    apiRequest(`/events/${eventId}/`, { method: "PATCH", body: data }),
  deleteEvent: (eventId) =>
    apiRequest(`/events/${eventId}/`, { method: "DELETE" }),
  updateEventAllocation: (eventId, data) =>
    apiRequest(`/events/${eventId}/allocation/`, {
      method: "PATCH",
      body: data,
    }),
  deleteEventAllocation: (eventId) =>
    apiRequest(`/events/${eventId}/allocation/`, { method: "DELETE" }),
  listAllocationItems: (eventId) =>
    apiRequest(`/events/${eventId}/allocation-items/`),
  addAllocationItem: (eventId, payload) =>
    apiRequest(`/events/${eventId}/allocation-items/`, {
      method: "POST",
      body: payload,
    }),
  uploadAllocationCsv: (eventId, formData) =>
    apiRequest(`/events/${eventId}/allocation-items/upload-csv/`, {
      method: "POST",
      body: formData,
    }),
  uploadAllocationDocument: (eventId, formData) =>
    apiRequest(`/events/${eventId}/allocation-documents/`, {
      method: "POST",
      body: formData,
    }),
  listInstallments: () => apiRequest("/installments/"),
  listInquiries: () => apiRequest("/inquiries/"),
  submitInquiry: (data) =>
    apiRequest("/inquiries/", { method: "POST", body: data }),
  updateInquiryStatus: (inquiryId, status) =>
    apiRequest(`/inquiries/${inquiryId}/`, {
      method: "PATCH",
      body: { status },
    }),
  convertInquiry: (inquiryId, payload) =>
    apiRequest(`/inquiries/${inquiryId}/convert/`, {
      method: "POST",
      body: payload,
    }),
  requestStkPush: (installmentId, phone, amount) =>
    apiRequest(`/payments/installments/${installmentId}/request-stk/`, {
      method: "POST",
      body: {
        ...(phone ? { phone } : {}),
        ...(amount != null ? { amount } : {}),
      },
    }),
  recordManualPayment: (installmentId, payload) =>
    apiRequest(`/payments/installments/${installmentId}/record-manual/`, {
      method: "POST",
      body: payload,
    }),
};

export const usersApi = {
  list: () => apiRequest("/users/"),
  create: (payload) =>
    apiRequest("/users/", { method: "POST", body: payload }),
  updateRole: (userId, payload) =>
    apiRequest(`/users/${userId}/`, { method: "PATCH", body: payload }),
  resetPassword: (userId, payload) =>
    apiRequest(`/users/${userId}/reset-password/`, {
      method: "POST",
      body: payload,
    }),
  delete: (userId) => apiRequest(`/users/${userId}/`, { method: "DELETE" }),
};