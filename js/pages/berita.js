import "../ui/shell.js";
import { getAquacultureNews, getCoastalWeather, getWeatherDescription, announcementService } from "../services/news-service.js";
import { clearFieldErrors, escapeHTML, setFieldError, showFeedback } from "../ui/dom.js";
import { getCurrentRole } from "../ui/access.js";

const newsList = document.querySelector("[data-news-list]");
const newsError = document.querySelector("[data-news-error]");
const weatherError = document.querySelector("[data-weather-error]");
const forecastError = document.querySelector("[data-forecast-error]");
const announcementList = document.querySelector("[data-announcement-list]");
const announcementForm = document.querySelector("[data-announcement-form]");
const announcementFeedback = document.querySelector("[data-announcement-feedback]");
const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const role = getCurrentRole();

function safeUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl));
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "#";
  } catch {
    return "#";
  }
}

function weatherSymbol(code) {
  if ([0, 1].includes(code)) return "☀";
  if ([2, 3, 45, 48].includes(code)) return "☁";
  if (code >= 95) return "⛈";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧";
  return "◌";
}

function renderNews(items) {
  if (!items.length) {
    newsList.innerHTML = '<article class="panel news-placeholder">Belum ada berita untuk ditampilkan.</article>';
    return;
  }
  newsList.innerHTML = items.map((item) => {
    const date = item.publishedAt ? new Date(item.publishedAt) : null;
    const dateLabel = date && !Number.isNaN(date.getTime()) ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date) : "Terbaru";
    return `<article class="panel news-card"><span class="news-category">${escapeHTML(item.category || "AKUAKULTUR & PERIKANAN")}</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description || "Informasi terbaru dari sumber berita publik.")}</p><div class="news-card-footer"><span>${escapeHTML(item.source)} · ${escapeHTML(dateLabel)}</span><a href="${escapeHTML(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">Baca berita ↗</a></div></article>`;
  }).join("");
}
