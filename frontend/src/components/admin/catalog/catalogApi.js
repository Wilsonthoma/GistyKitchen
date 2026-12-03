import * as clientModule from "../../../api/client";
import { buildCatalogPayload, extractListPayload, TABS } from "./catalogConfig";

const ENDPOINT_BY_TAB = Object.fromEntries(
  TABS.map((tab) => [tab.key, tab.endpoint])
);

function getHttpClient() {
  const candidates = [
    clientModule.api,
    clientModule.http,
    clientModule.client,
    clientModule.default,
    clientModule.cateringApi?.api,
    clientModule.cateringApi?.http,
    clientModule.authApi?.api,
    clientModule.usersApi?.api,
  ];

  const http = candidates.find(
    (inst) =>
      inst &&
      typeof inst.get === "function" &&
      typeof inst.post === "function" &&
      typeof inst.delete === "function"
  );

  if (!http) {
    throw new Error("HTTP client not found in ../../../api/client");
  }
  return http;
}

function getEndpoint(tabKey) {
  const endpoint = ENDPOINT_BY_TAB[tabKey];
  if (!endpoint) {
    throw new Error(`Unknown catalog tab: ${tabKey}`);
  }
  return endpoint;
}

function requestConfig(payload) {
  if (typeof FormData !== "undefined" && payload instanceof FormData) {
    return {
      headers: { "Content-Type": "multipart/form-data" },
    };
  }
  return undefined;
}

export async function fetchCatalogItems(tabKey) {
  const http = getHttpClient();
  const endpoint = getEndpoint(tabKey);
  const response = await http.get(endpoint);
  return extractListPayload(response?.data ?? response);
}

export async function createCatalogItem(tabKey, form) {
  const http = getHttpClient();
  const endpoint = getEndpoint(tabKey);
  const payload = buildCatalogPayload(tabKey, form);
  const response = await http.post(endpoint, payload, requestConfig(payload));
  return response?.data ?? response;
}

export async function updateCatalogItem(tabKey, id, form) {
  const http = getHttpClient();
  const endpoint = `${getEndpoint(tabKey)}${id}/`;
  const payload = buildCatalogPayload(tabKey, form);
  const updater = typeof http.patch === "function" ? http.patch.bind(http) : http.put.bind(http);
  const response = await updater(endpoint, payload, requestConfig(payload));
  return response?.data ?? response;
}

export async function deleteCatalogItem(tabKey, id) {
  const http = getHttpClient();
  const endpoint = `${getEndpoint(tabKey)}${id}/`;
  const response = await http.delete(endpoint);
  return response?.data ?? response;
}