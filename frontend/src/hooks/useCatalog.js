import { useCallback, useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

let cachedCatalog = null;

export function invalidateCatalogCache() {
  cachedCatalog = null;
}

function normalizeCatalog(data) {
  return {
    currency: data?.currency || "KES",
    event_categories: Array.isArray(data?.event_categories) ? data.event_categories : [],
    services: Array.isArray(data?.services) ? data.services : [],
    menus: Array.isArray(data?.menus) ? data.menus : [],
    packages: Array.isArray(data?.packages) ? data.packages : [],
    gallery: Array.isArray(data?.gallery) ? data.gallery : [],
  };
}

export function useCatalog() {
  const [catalog, setCatalog] = useState(
    cachedCatalog || normalizeCatalog(null)
  );
  const [loading, setLoading] = useState(!cachedCatalog);
  const [error, setError] = useState("");

  const fetchCatalog = useCallback(async (force = false, signal) => {
    if (!force && cachedCatalog) {
      setCatalog(cachedCatalog);
      setLoading(false);
      return cachedCatalog;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/catalog/`, { signal });
      if (!res.ok) throw new Error(`Failed to load catalog (${res.status})`);
      const data = await res.json();
      const normalized = normalizeCatalog(data);
      cachedCatalog = normalized;
      setCatalog(normalized);
      setLoading(false);
      return normalized;
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Unable to load catalog.");
        setLoading(false);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchCatalog(false, controller.signal);
    return () => controller.abort();
  }, [fetchCatalog]);

  const refreshCatalog = useCallback(() => {
    invalidateCatalogCache();
    return fetchCatalog(true);
  }, [fetchCatalog]);

  return { ...catalog, loading, error, refreshCatalog };
}