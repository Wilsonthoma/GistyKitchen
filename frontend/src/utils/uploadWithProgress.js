// frontend/src/utils/uploadWithProgress.js

export function uploadWithProgress(url, method, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.withCredentials = true;

    const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    if (match) {
      xhr.setRequestHeader("X-CSRFToken", decodeURIComponent(match[1]));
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
        const msg = extractApiError(data) || `Upload failed (${xhr.status})`;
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