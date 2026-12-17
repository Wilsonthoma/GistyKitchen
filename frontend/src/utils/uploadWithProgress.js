// frontend/src/utils/uploadWithProgress.js

/**
 * Read the csrftoken cookie value, or fetch /api/auth/csrf/ if missing.
 * Returns the token string, or null if it could not be obtained.
 */
export async function ensureCsrf(apiBase) {
  const readCookie = () => {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  };

  const existing = readCookie();
  if (existing) return existing;

  try {
    await fetch(`${apiBase}/api/auth/csrf/`, {
      credentials: "include",
    });
  } catch {
    // ignore; uploadWithProgress will surface the real error
  }

  return readCookie();
}

/**
 * Upload FormData via XHR with real progress events.
 * Retries once with a refreshed CSRF token if the server returns 403.
 *
 * @param {string} url
 * @param {"POST"|"PATCH"|"PUT"} method
 * @param {FormData} formData
 * @param {(pct: number) => void} onProgress
 * @param {string|null} [csrfToken]
 * @returns {Promise<any>}
 */
export async function uploadWithProgress(
  url,
  method,
  formData,
  onProgress,
  csrfToken = null
) {
  let token = csrfToken;
  if (!token) {
    // Derive API base from the url so ensureCsrf hits the right backend.
    try {
      const u = new URL(url, window.location.origin);
      const base = `${u.protocol}//${u.host}`;
      token = await ensureCsrf(base);
    } catch {
      const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
      token = match ? decodeURIComponent(match[1]) : null;
    }
  }

  const attempt = (t) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, url, true);
      xhr.withCredentials = true;

      if (t) xhr.setRequestHeader("X-CSRFToken", t);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        let data = null;
        try {
          data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        } catch {
          data = xhr.responseText;
        }

        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          const msg =
            extractApiError(data) || `Upload failed (${xhr.status})`;
          const err = new Error(msg);
          err.status = xhr.status;
          err.data = data;
          reject(err);
        }
      };

      xhr.onerror = () => reject(new Error("Network error during upload"));
      xhr.onabort = () => reject(new Error("Upload cancelled"));

      xhr.send(formData);
    });

  try {
    return await attempt(token);
  } catch (err) {
    if (err?.status === 403) {
      // Retry once with a freshly fetched CSRF token
      let retryToken = null;
      try {
        const u = new URL(url, window.location.origin);
        const base = `${u.protocol}//${u.host}`;
        // Force re-fetch by clearing local token first
        retryToken = await ensureCsrf(base);
      } catch {
        retryToken = null;
      }
      // If ensureCsrf returned the same stale value, force refetch
      if (!retryToken || retryToken === token) {
        try {
          await fetch(`${new URL(url, window.location.origin).origin}/api/auth/csrf/`, {
            credentials: "include",
          });
          const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
          retryToken = match ? decodeURIComponent(match[1]) : null;
        } catch {
          // ignore
        }
      }
      if (retryToken) {
        if (onProgress) onProgress(0);
        return await attempt(retryToken);
      }
    }
    throw err;
  }
}

export function extractApiError(data) {
  if (!data) return "";
  if (typeof data === "string") return data;
  if (data.media) return data.media;
  if (data.detail) {
    return Array.isArray(data.detail) ? data.detail[0] : data.detail;
  }
  if (typeof data === "object") {
    for (const v of Object.values(data)) {
      if (Array.isArray(v) && v.length) return String(v[0]);
      if (typeof v === "string") return v;
    }
  }
  return "";
}