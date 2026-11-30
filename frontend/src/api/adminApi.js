import { invalidateCatalogCache } from "../hooks/useCatalog";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function getToken() {
  return (
    localStorage.getItem("access") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("gk_access_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

export function buildHeaders(isMultipart = false, extraHeaders = {}) {
  const headers = { ...extraHeaders };
  const token = getToken();
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!isMultipart && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

export async function apiRequest(path, { method = "GET", body, params, isMultipart = false, headers } = {}) {
  const url = new URL(`${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`);
  if (params && typeof params === "object") {
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && String(val).trim() !== "") {
        url.searchParams.set(key, String(val));
      }
    });
  }

  const res = await fetch(url.toString(), {
    method,
    headers: buildHeaders(isMultipart, headers),
    credentials: "include",
    body: isMultipart
      ? body
      : body !== undefined && typeof body !== "string"
      ? JSON.stringify(body)
      : body,
  });

  if (res.status === 204) {
    return null;
  }

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json().catch(() => ({}))
    : await res.text().catch(() => "");

  if (!res.ok) {
    const message =
      typeof data === "string" && data
        ? data
        : data?.detail
        ? data.detail
        : typeof data === "object" && data !== null
        ? JSON.stringify(data)
        : `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function formatKes(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "KES 0.00";
  return `KES ${num.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNairobiDate(dateStr, includeTime = false) {
  if (!dateStr) return "—";
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return String(dateStr);
  return dt.toLocaleString("en-KE", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "short",
    day: "2-digit",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export { invalidateCatalogCache };