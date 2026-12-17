// frontend/src/utils/uploadWithProgress.js

/**
 * Ensure a csrftoken cookie exists on the backend domain.
 * Returns the token value (string) or null if it could not be obtained.
 */
export async function ensureCsrf(apiBase) {
  const readCookie = () => {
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
    // ignore — uploadWithProgress will surface any real error
  }

  return readCookie();
}

/**
 * Upload FormData via XHR so we get real progress events.
 * Works for POST, PATCH, PUT.
 *
 * @param {string} url
 * @param {"POST"|"PATCH"|"PUT"} method
 * @param {FormData} formData
 * @param {(pct: number) => void} onProgress
 * @param {string|null} [csrfToken] optional — pass the value from ensureCsrf()
 * @returns {Promise<any>}
 */
export function uploadWithProgress(
  url,
  method,
  formData,
  onProgress,
  csrfToken = null
) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.withCredentials = true;

    // Prefer the token passed in; otherwise read the cookie directly.
    let token = csrfToken;
    if (!token) {
      const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
      token = match ? decodeURIComponent(match[1]) : null;
    }
    if (token) {
      xhr.setRequestHeader("X-CSRFToken", token);
    }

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