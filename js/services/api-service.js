import { APP_CONFIG } from "../config.js";

async function request(endpoint, options = {}) {
  const url = `${APP_CONFIG.apiBaseUrl}/${endpoint}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    ...options
  });
  if (res.status === 204) return null;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || `HTTP Error ${res.status}`);
  return json.data ?? json;
}

export function getConsumption(log) {
  const given = Number(log.feedGiven);
  const left = Number(log.feedLeft);
  if (!given || given <= 0) return 0;
  return Math.max(0, Math.min(100, ((given - left) / given) * 100));
}

export function getHealthStatus(log) {
  const consumption = getConsumption(log);
  if (consumption >= 85) return "Optimal";
  if (consumption >= 70) return "Waspada";
  return "Kritis";
}

export const dataService = {
  // KOLAM
  getPools: () => request(APP_CONFIG.endpoints.pools),
  createPool: (data) => request(APP_CONFIG.endpoints.pools, { method: "POST", body: JSON.stringify(data) }),
  updatePool: (id, data) => request(`${APP_CONFIG.endpoints.pools}?id=${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) }),
  deletePool: (id) => request(`${APP_CONFIG.endpoints.pools}?id=${encodeURIComponent(id)}`, { method: "DELETE" }),

  // PENGAJUAN KOLAM
  getPoolRequests: () => request(APP_CONFIG.endpoints.poolRequests),
  createPoolRequest: (data) => request(APP_CONFIG.endpoints.poolRequests, { method: "POST", body: JSON.stringify(data) }),
  reviewPoolRequest: (id, status) => request(`${APP_CONFIG.endpoints.poolRequests}?id=${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ status }) }),

  // PENCATATAN PAKAN
  getLogs: () => request(APP_CONFIG.endpoints.logs),
  createLog: (data) => request(APP_CONFIG.endpoints.logs, { method: "POST", body: JSON.stringify(data) }),
  updateLog: (id, data) => request(`${APP_CONFIG.endpoints.logs}?id=${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteLog: (id) => request(`${APP_CONFIG.endpoints.logs}?id=${encodeURIComponent(id)}`, { method: "DELETE" })
};