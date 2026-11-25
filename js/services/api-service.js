import { APP_CONFIG } from "../config.js";

const today = new Date();
const dateKey = (offset = 0) => {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const seedPools = [
  { id: 1, name: "Kolam 1", commodity: "Udang Vaname", createdAt: dateKey(-88) },
  { id: 2, name: "Kolam 2", commodity: "Ikan Bandeng", createdAt: dateKey(-62) },
  { id: 3, name: "Kolam 3", commodity: "Udang Vaname", createdAt: dateKey(-31) },
  { id: 4, name: "Kolam 4", commodity: "Ikan Bandeng", createdAt: dateKey(-12) }
];

const seedLogs = [
  { id: 101, poolId: 1, date: dateKey(), feedGiven: 50, feedLeft: 5 },
  { id: 102, poolId: 2, date: dateKey(), feedGiven: 40, feedLeft: 15 },
  { id: 103, poolId: 3, date: dateKey(), feedGiven: 60, feedLeft: 3 },
  { id: 104, poolId: 4, date: dateKey(), feedGiven: 45, feedLeft: 7 },
  { id: 105, poolId: 1, date: dateKey(-1), feedGiven: 48, feedLeft: 4 },
  { id: 106, poolId: 2, date: dateKey(-1), feedGiven: 38, feedLeft: 9 },
  { id: 107, poolId: 3, date: dateKey(-1), feedGiven: 58, feedLeft: 4 },
  { id: 108, poolId: 4, date: dateKey(-1), feedGiven: 44, feedLeft: 8 },
  { id: 109, poolId: 1, date: dateKey(-2), feedGiven: 49, feedLeft: 3 },
  { id: 110, poolId: 2, date: dateKey(-2), feedGiven: 39, feedLeft: 10 },
  { id: 111, poolId: 3, date: dateKey(-2), feedGiven: 60, feedLeft: 4 }
];
const seedPoolRequests = [];

function readLocal(key, initial) {
  const saved = localStorage.getItem(key);
  if (!saved) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  try {
    const value = JSON.parse(saved);
    if (!Array.isArray(value)) throw new TypeError("Format penyimpanan demo tidak valid.");
    return value;
  } catch (error) {
    throw new Error(`Data demo tidak dapat dibaca: ${error.message}`);
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw new Error(`Data tidak dapat disimpan di browser: ${error.message}`);
  }
}

function normalizePool(item) {
  return {
    id: item.id,
    name: item.name ?? item.nama_kolam ?? item.nama ?? "",
    commodity: item.commodity ?? item.komoditas ?? "",
    createdAt: item.createdAt ?? item.created_at ?? item.tanggal_dibuat ?? dateKey()
  };
}

function normalizeLog(item, pools) {
  const pool = pools.find((candidate) => String(candidate.id) === String(item.poolId ?? item.pool_id ?? item.kolam_id));
  const poolName = item.poolName ?? item.nama_kolam ?? pool?.name ?? "";
  const matchedPool = pools.find((candidate) => candidate.name === poolName);
  return {
    id: item.id,
    poolId: item.poolId ?? item.pool_id ?? item.kolam_id ?? matchedPool?.id,
    poolName,
    date: item.date ?? item.record_date ?? item.tanggal ?? "",
    feedGiven: Number(item.feedGiven ?? item.feed_given ?? item.pakan_diberikan ?? 0),
    feedLeft: Number(item.feedLeft ?? item.feed_left ?? item.sisa_pakan ?? 0),
    status: item.status ?? ""
  };
}

async function request(endpoint, options = {}) {
  const response = await fetch(`${APP_CONFIG.apiBaseUrl}/${endpoint}`, {
    ...options,
    headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }
  });
  if (response.status === 204) return null;
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Respons API tidak berisi JSON yang valid.");
  }
  if (!response.ok) throw new Error(payload.message ?? payload.error ?? `Permintaan API gagal (${response.status}).`);
  return payload;
}

function unwrap(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  throw new Error("Format data API tidak sesuai. Respons harus berupa array atau object dengan properti data.");
}

async function apiOrLocal(apiTask, localTask) {
  if (!APP_CONFIG.apiEnabled) return localTask();
  return apiTask();
}

export const dataService = {
  get isDemoMode() { return !APP_CONFIG.apiEnabled; },

  async getPools() {
    return apiOrLocal(async () => unwrap(await request(APP_CONFIG.endpoints.pools)).map(normalizePool), () => readLocal(APP_CONFIG.storageKeys.pools, seedPools));
  },

  async createPool(input) {
    return apiOrLocal(async () => normalizePool((await request(APP_CONFIG.endpoints.pools, { method: "POST", body: JSON.stringify(input) })).data), () => {
      const pools = readLocal(APP_CONFIG.storageKeys.pools, seedPools);
      if (pools.some((pool) => pool.name.toLowerCase() === input.name.toLowerCase())) throw new Error("Nama kolam sudah digunakan.");
      const pool = { ...input, id: Date.now(), createdAt: dateKey() };
      writeLocal(APP_CONFIG.storageKeys.pools, [...pools, pool]);
      return pool;
    });
  },

  async updatePool(id, input) {
    return apiOrLocal(async () => normalizePool((await request(`${APP_CONFIG.endpoints.pools}?id=${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(input) })).data), () => {
      const pools = readLocal(APP_CONFIG.storageKeys.pools, seedPools);
      if (pools.some((pool) => String(pool.id) !== String(id) && pool.name.toLowerCase() === input.name.toLowerCase())) throw new Error("Nama kolam sudah digunakan.");
      const updated = pools.map((pool) => String(pool.id) === String(id) ? { ...pool, ...input } : pool);
      if (!updated.some((pool) => String(pool.id) === String(id))) throw new Error("Kolam tidak ditemukan.");
      writeLocal(APP_CONFIG.storageKeys.pools, updated);
    });
  },

  async deletePool(id) {
    return apiOrLocal(() => request(`${APP_CONFIG.endpoints.pools}?id=${encodeURIComponent(id)}`, { method: "DELETE" }), () => {
      const pools = readLocal(APP_CONFIG.storageKeys.pools, seedPools);
      const logs = readLocal(APP_CONFIG.storageKeys.logs, seedLogs);
      if (!pools.some((pool) => String(pool.id) === String(id))) throw new Error("Kolam tidak ditemukan.");
      writeLocal(APP_CONFIG.storageKeys.pools, pools.filter((pool) => String(pool.id) !== String(id)));
      writeLocal(APP_CONFIG.storageKeys.logs, logs.filter((log) => String(log.poolId) !== String(id)));
    });
  },

  async getPoolRequests() {
    return apiOrLocal(async () => unwrap(await request(APP_CONFIG.endpoints.poolRequests)), () => readLocal(APP_CONFIG.storageKeys.poolRequests, seedPoolRequests));
  },

  async createPoolRequest(input) {
    return apiOrLocal(async () => (await request(APP_CONFIG.endpoints.poolRequests, { method: "POST", body: JSON.stringify(input) })).data, () => {
      const requests = readLocal(APP_CONFIG.storageKeys.poolRequests, seedPoolRequests);
      const requestItem = { ...input, id: Date.now(), status: "Menunggu persetujuan", createdAt: dateKey() };
      writeLocal(APP_CONFIG.storageKeys.poolRequests, [requestItem, ...requests]);
      return requestItem;
    });
  },

  async reviewPoolRequest(id, status) {
    if (!["Disetujui", "Ditolak"].includes(status)) throw new Error("Status pengajuan tidak dikenal.");
    return apiOrLocal(async () => (await request(`${APP_CONFIG.endpoints.poolRequests}?id=${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ status }) })).data, async () => {
      const requests = readLocal(APP_CONFIG.storageKeys.poolRequests, seedPoolRequests);
      const selected = requests.find((item) => String(item.id) === String(id));
      if (!selected) throw new Error("Pengajuan kolam tidak ditemukan.");
      if (selected.status !== "Menunggu persetujuan") throw new Error("Pengajuan ini sudah ditinjau.");
      if (status === "Disetujui") await this.createPool({ name: selected.name, commodity: selected.commodity });
      writeLocal(APP_CONFIG.storageKeys.poolRequests, requests.map((item) => String(item.id) === String(id) ? { ...item, status, reviewedAt: dateKey() } : item));
    });
  },

  async getLogs() {
    const pools = await this.getPools();
    const logs = await apiOrLocal(async () => unwrap(await request(APP_CONFIG.endpoints.logs)).map((item) => normalizeLog(item, pools)), () => readLocal(APP_CONFIG.storageKeys.logs, seedLogs).map((item) => normalizeLog(item, pools)));
    return logs.map((log) => ({ ...log, poolName: log.poolName || pools.find((pool) => String(pool.id) === String(log.poolId))?.name || "Kolam tidak diketahui" }));
  },

  async createLog(input) {
    return apiOrLocal(async () => (await request(APP_CONFIG.endpoints.logs, { method: "POST", body: JSON.stringify(input) })).data, () => {
      const logs = readLocal(APP_CONFIG.storageKeys.logs, seedLogs);
      const log = { ...input, id: Date.now() };
      writeLocal(APP_CONFIG.storageKeys.logs, [log, ...logs]);
      return log;
    });
  },

  async updateLog(id, input) {
    return apiOrLocal(async () => (await request(`${APP_CONFIG.endpoints.logs}?id=${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(input) })).data, () => {
      const logs = readLocal(APP_CONFIG.storageKeys.logs, seedLogs);
      if (!logs.some((log) => String(log.id) === String(id))) throw new Error("Catatan pakan tidak ditemukan.");
      writeLocal(APP_CONFIG.storageKeys.logs, logs.map((log) => String(log.id) === String(id) ? { ...log, ...input } : log));
    });
  },

  async deleteLog(id) {
    return apiOrLocal(() => request(`${APP_CONFIG.endpoints.logs}?id=${encodeURIComponent(id)}`, { method: "DELETE" }), () => {
      const logs = readLocal(APP_CONFIG.storageKeys.logs, seedLogs);
      writeLocal(APP_CONFIG.storageKeys.logs, logs.filter((log) => String(log.id) !== String(id)));
    });
  }
};

export function getConsumption(log) {
  if (Number(log.feedGiven) <= 0) return 0;
  return Math.max(0, ((Number(log.feedGiven) - Number(log.feedLeft)) / Number(log.feedGiven)) * 100);
}

export function getHealthStatus(log) {
  const consumption = getConsumption(log);
  if (consumption < 50) return "Kritis";
  if (consumption < 70) return "Waspada";
  return "Optimal";
}
