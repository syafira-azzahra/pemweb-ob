import { APP_CONFIG } from "../config.js";

const feedUrl = "https://news.google.com/rss/search?q=budidaya+perikanan+akuakultur+Indonesia&hl=id&gl=ID&ceid=ID:id";
const feedProxy = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`;
const fallbackFeed = "https://www.antaranews.com/rss/ekonomi.xml";
const fallbackProxy = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(fallbackFeed)}`;
const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=3.30&longitude=117.60&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FMakassar&forecast_days=5";

async function getJSON(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Layanan publik merespons HTTP ${response.status}.`);
  return response.json();
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function stripMarkup(value) {
  const documentValue = new DOMParser().parseFromString(String(value ?? ""), "text/html");
  return (documentValue.body.textContent ?? "").replace(/\s+/g, " ").trim();
}

export async function getAquacultureNews() {
  try {
    const response = await getJSON(feedProxy);
    if (response.status !== "ok" || !Array.isArray(response.items)) {
      throw new Error(response.message || "Format berita tidak dikenali.");
    }
    return {
      fallback: false,
      items: response.items.slice(0, 9).map((item) => ({
        title: stripMarkup(item.title) || "Berita akuakultur",
        description: stripMarkup(item.description).slice(0, 220),
        publishedAt: item.pubDate || "",
        source: stripMarkup(item.author) || "Google News",
        url: safeUrl(item.link),
        category: "AKUAKULTUR & PERIKANAN"
      })).filter((item) => item.url)
    };
  } catch (primaryError) {
    try {
      const response = await getJSON(fallbackProxy);
      if (response.status !== "ok" || !Array.isArray(response.items)) {
        throw new Error(response.message || "Format berita cadangan tidak dikenali.");
      }
      const items = response.items.map((item) => {
        const title = stripMarkup(item.title);
        const description = stripMarkup(item.content_text || item.content_html || item.description).slice(0, 220);
        const combined = `${title} ${description}`.toLocaleLowerCase("id-ID");
        return {
          title: title || "Berita Indonesia",
          description,
          publishedAt: item.date_published || item.pubDate || "",
          source: "ANTARA Ekonomi",
          url: safeUrl(item.url || item.link),
          category: ["ikan", "perikanan", "akuakultur", "tambak", "udang", "pesisir", "kelautan"].some((word) => combined.includes(word))
            ? "PERIKANAN & PESISIR"
            : "BERITA EKONOMI INDONESIA"
        };
      }).filter((item) => item.url);
      return {
        fallback: true,
        warning: `RSS akuakultur sedang tidak tersedia (${primaryError.message}). Menampilkan berita cadangan ANTARA Ekonomi.`,
        items: items.slice(0, 9)
      };
    } catch (fallbackError) {
      throw new Error(`Berita akuakultur gagal dimuat: ${primaryError.message} Berita cadangan gagal dimuat: ${fallbackError.message}`);
    }
  }
}

export async function getCoastalWeather() {
  const data = await getJSON(weatherUrl);
  if (!data.current || !data.daily) throw new Error("Data cuaca dari Open-Meteo tidak lengkap.");
  return {
    current: data.current,
    daily: data.daily
  };
}

function readAnnouncements() {
  const saved = localStorage.getItem(APP_CONFIG.storageKeys.announcements);
  if (!saved) return [];
  const announcements = JSON.parse(saved);
  if (!Array.isArray(announcements)) throw new TypeError("Data pengumuman tidak sesuai format.");
  return announcements;
}

export const announcementService = {
  getAll() {
    return readAnnouncements().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  create(input) {
    const announcement = { ...input, id: Date.now(), createdAt: new Date().toISOString() };
    const announcements = [announcement, ...readAnnouncements()];
    localStorage.setItem(APP_CONFIG.storageKeys.announcements, JSON.stringify(announcements));
    return announcement;
  },

  delete(id) {
    const announcements = readAnnouncements();
    localStorage.setItem(APP_CONFIG.storageKeys.announcements, JSON.stringify(announcements.filter((item) => String(item.id) !== String(id))));
  }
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
