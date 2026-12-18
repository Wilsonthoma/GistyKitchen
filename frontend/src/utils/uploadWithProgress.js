// frontend/src/utils/uploadWithProgress.js

let _csrfToken = null;

/**
 * Always fetches the CSRF token from /api/auth/csrf/ as JSON and caches it
 * in memory. Never relies on document.cookie (which cannot read the backend's
 * cookie when frontend and backend are on different domains).
 */
export async function ensureCsrf(apiBase) {
  if (_csrfToken) return _csrfToken;

  const base = String(apiBase || "").replace(/\/+$/, "");
  if (!base) return null;

  const csrfUrl = base.endsWith("/api")
    ? `${base}/auth/csrf/`
    : `${base}/api/auth/csrf/`;

  try {
    const res = await fetch(csrfUrl, {
      credentials: "include",
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      if (data && data.csrftoken) {
        _csrfToken = data.csrftoken;
        return _csrfToken;
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export function setCsrfToken(token) {
  _csrfToken = token || null;
}

export function invalidateCsrf() {
  _csrfToken = null;
}

/**
 * Upload FormData via XHR with real progress events.
 * Retries once with a freshly fetched CSRF token on 403.
 */
export async function uploadWithProgress(
  url,
  method,
  formData,
  onProgress,
  csrfToken = null
) {
  let token = csrfToken || _csrfToken;
  if (!token) {
    try {
      const u = new URL(url, window.location.origin);
      token = await ensureCsrf(`${u.protocol}//${u.host}`);
    } catch {
      token = null;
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
      // Refresh token from JSON and retry once
      invalidateCsrf();
      let retryToken = null;
      try {
        const u = new URL(url, window.location.origin);
        retryToken = await ensureCsrf(`${u.protocol}//${u.host}`);
      } catch {
        retryToken = null;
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