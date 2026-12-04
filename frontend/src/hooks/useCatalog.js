import { useCallback, useEffect, useState } from "react";
import { cateringApi } from "../api/client";

let cachedCatalog = null;

export function invalidateCatalogCache() {
  cachedCatalog = null;
}

if (typeof window !== "undefined") {
  window.addEventListener("gk:catalog-invalidated", invalidateCatalogCache);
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

  const fetchCatalog = useCallback(async (force = false) => {
    if (!force && cachedCatalog) {
      return cachedCatalog;
    }

    try {
      const data = await cateringApi.catalog();
      const normalized = normalizeCatalog(data);
      cachedCatalog = normalized;
      setCatalog(normalized);
      setLoading(false);
      setError("");
      return normalized;
    } catch (err) {
      setError(err?.message || "Unable to load catalog.");
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => fetchCatalog());
  }, [fetchCatalog]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleInvalidation = () => {
      setLoading(true);
      setError("");
      fetchCatalog(true);
    };
    window.addEventListener("gk:catalog-invalidated", handleInvalidation);
    return () =>
      window.removeEventListener("gk:catalog-invalidated", handleInvalidation);
  }, [fetchCatalog]);

  const refreshCatalog = useCallback(() => {
    invalidateCatalogCache();
    setLoading(true);
    setError("");
    return fetchCatalog(true);
  }, [fetchCatalog]);

  return { ...catalog, loading, error, refreshCatalog };
}