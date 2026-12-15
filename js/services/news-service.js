import { dataService } from "./api-service.js";

const DEFAULT_LOCATION = Object.freeze({
  latitude: 3.3,
  longitude: 117.6,
  label: "TARAKAN",
  isAuto: false
});

function buildWeatherUrl(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "Asia/Makassar",
    forecast_days: "5"
  });
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
}

async function getJSON(url, timeoutMs = 6000) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      ...(controller ? { signal: controller.signal } : {})
    });
    if (!response.ok) throw new Error(`Layanan merespons HTTP ${response.status}.`);
    return response.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getDeviceCoordinates() {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position?.coords?.latitude);
        const lon = Number(position?.coords?.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          resolve({ latitude: lat, longitude: lon });
        } else {
          resolve(null);
        }
      },
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 300000 }
    );
  });
}

async function resolveLocationLabel(lat, lon) {
  try {
    const revUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=id`;
    const geo = await getJSON(revUrl, 4000);
    const place = geo?.locality || geo?.city || geo?.principalSubdivision || "";
    if (place) {
      return String(place).toUpperCase();
    }
  } catch (_) {
    // Gunakan fallback koordinat/label jika reverse geocode gagal
  }
  return `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
}

export async function getAquacultureNews(forceSync = false) {
  const endpoint = forceSync ? "api/news.php?sync=1" : "api/news.php";
  const response = await getJSON(endpoint);
  if (!response.success || !Array.isArray(response.items)) {
    throw new Error(response.error || "Gagal memuat berita dari database.");
  }
  return {
    fallback: Boolean(response.fallback),
    warning: response.warning || "",
    items: response.items
  };
}

export async function getCoastalWeather() {
  const coords = await getDeviceCoordinates();
  const activeLocation = coords
    ? {
        latitude: coords.latitude,
        longitude: coords.longitude,
        label: await resolveLocationLabel(coords.latitude, coords.longitude),
        isAuto: true
      }
    : { ...DEFAULT_LOCATION };

  const data = await getJSON(buildWeatherUrl(activeLocation.latitude, activeLocation.longitude));
  if (!data.current || !data.daily) throw new Error("Data cuaca dari Open-Meteo tidak lengkap.");

  return {
    current: data.current,
    daily: data.daily,
    location: activeLocation
  };
}

export function extractAnnouncementList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export const announcementService = {
  async getAll() {
    const raw = await dataService.getAnnouncements();
    return extractAnnouncementList(raw);
  },
  create: (input) => dataService.createAnnouncement(input),
  delete: (id) => dataService.deleteAnnouncement(id)
};

export function getWeatherDescription(code) {
  if (code === 0) return "Cerah";
  if ([1, 2].includes(code)) return "Cerah berawan";
  if (code === 3) return "Berawan";
  if ([45, 48].includes(code)) return "Berkabut";
  if ([51, 53, 55, 56, 57].includes(code)) return "Gerimis";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Hujan";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Hujan salju";
  if ([95, 96, 99].includes(code)) return "Hujan petir";
  return "Kondisi tidak diketahui";
}