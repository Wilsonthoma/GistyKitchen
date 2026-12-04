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

function getCsrfToken() {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrftoken="));
  return match ? decodeURIComponent(match.split("=")[1]) : "";
}

export async function ensureCsrfCookie() {
  const csrfUrl = API_BASE.endsWith("/api")
    ? `${API_BASE}/auth/csrf/`
    : `${API_BASE}/api/auth/csrf/`;
  const response = await fetch(csrfUrl, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Could not initialize CSRF token.");
  }
  const data = await response.json();
  return data.csrftoken || getCsrfToken();
}

function resolveApiUrl(path) {
  const cleanPath = path.startsWith("/api/")
    ? path
    : `/api/${String(path || "").replace(/^\/+/, "")}`;

  if (!API_BASE) {
    return cleanPath;
  }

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
    // Ignore storage access restrictions
  }
}

export async function apiRequest(
  path,
  { method = "GET", body, headers = {} } = {}
) {
  const upperMethod = String(method || "GET").toUpperCase();
  const url = resolveApiUrl(path);
  const requestHeaders = { ...headers };
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (
    ["POST", "PUT", "PATCH", "DELETE"].includes(upperMethod) &&
    !requestHeaders["X-CSRFToken"]
  ) {
    const csrfToken = getCsrfToken();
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

  if (response.status === 204) {
    return null;
  }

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
      throw new Error(message || `Request failed (${response.status})`);
    }

    throw new Error(`Request failed (${response.status}) for ${url}`);
  }

  if (rawText && !isJson) {
    throw new Error(`Expected a JSON response from ${url}.`);
  }

  return data;
}
