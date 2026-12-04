import {
  apiRequest,
  ensureCsrfCookie,
  invalidateCatalogCache,
} from "../../../api/adminApi";
import { buildCatalogPayload, extractListPayload, TABS } from "./catalogConfig";

const ENDPOINT_BY_TAB = Object.fromEntries(
  TABS.map((tab) => [tab.key, tab.endpoint])
);

function getEndpoint(tabKey) {
  const endpoint = ENDPOINT_BY_TAB[tabKey];
  if (!endpoint) {
    throw new Error(`Unknown catalog tab: ${tabKey}`);
  }
  return endpoint;
}

export async function fetchCatalogItems(tabKey) {
  const endpoint = getEndpoint(tabKey);
  const response = await apiRequest(endpoint);
  return extractListPayload(response);
}

export async function createCatalogItem(tabKey, form) {
  await ensureCsrfCookie();
  const endpoint = getEndpoint(tabKey);
  const payload = buildCatalogPayload(tabKey, form);
  const result = await apiRequest(endpoint, {
    method: "POST",
    body: payload instanceof FormData ? payload : JSON.stringify(payload),
  });
  invalidateCatalogCache();
  return result;
}

export async function updateCatalogItem(tabKey, id, form) {
  await ensureCsrfCookie();
  const endpoint = `${getEndpoint(tabKey)}${id}/`;
  const payload = buildCatalogPayload(tabKey, form);
  const result = await apiRequest(endpoint, {
    method: "PATCH",
    body: payload instanceof FormData ? payload : JSON.stringify(payload),
  });
  invalidateCatalogCache();
  return result;
}

export async function updatePackagePricing(id, pricing) {
  await ensureCsrfCookie();
  const endpoint = `${getEndpoint("packages")}${id}/`;
  const result = await apiRequest(endpoint, {
    method: "PATCH",
    body: JSON.stringify(pricing),
  });
  invalidateCatalogCache();
  return result;
}

export async function deleteCatalogItem(tabKey, id) {
  await ensureCsrfCookie();
  const endpoint = `${getEndpoint(tabKey)}${id}/`;
  const result = await apiRequest(endpoint, { method: "DELETE" });
  invalidateCatalogCache();
  return result;
}