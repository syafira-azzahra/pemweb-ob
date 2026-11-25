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
    return `<article class="panel news-card"><span class="news-category">${escapeHTML(item.category || "AKUAKULTUR & PERIKANAN")}</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description || "Informasi terbaru dari sumber berita publik.")}</p><div class="news-card-footer"><span>${escapeHTML(item.source)} · ${escapeHTML(dateLabel)}</span><a href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">Baca berita ↗</a></div></article>`;
  }).join("");
}

function renderWeather(data) {
  const { current, daily } = data;
  document.querySelector("[data-weather-temperature]").textContent = `${number.format(current.temperature_2m)}°`;
  document.querySelector("[data-weather-description]").textContent = getWeatherDescription(current.weather_code);
  document.querySelector("[data-weather-symbol]").textContent = weatherSymbol(current.weather_code);
  document.querySelector("[data-weather-feels]").textContent = `${number.format(current.apparent_temperature)}°`;
  document.querySelector("[data-weather-humidity]").textContent = `${number.format(current.relative_humidity_2m)}%`;
  document.querySelector("[data-weather-wind]").textContent = `${number.format(current.wind_speed_10m)} km/j`;
  document.querySelector("[data-weather-rain]").textContent = `${number.format(current.precipitation)} mm`;
  const currentDate = current.time ? new Date(current.time) : new Date();
  document.querySelector("[data-weather-updated]").textContent = `Pembaruan ${new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" }).format(currentDate)} WITA · Open-Meteo`;
  document.querySelector("[data-forecast-list]").innerHTML = daily.time.map((date, index) => {
    const dateValue = new Date(`${date}T12:00:00`);
    const day = index === 0 ? "Hari ini" : new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(dateValue);
    const condition = getWeatherDescription(daily.weather_code[index]);
    return `<div class="forecast-row"><span class="forecast-day">${escapeHTML(day)}</span><span class="forecast-condition"><i>${weatherSymbol(daily.weather_code[index])}</i>${escapeHTML(condition)}</span><span class="forecast-rain">☂ ${number.format(daily.precipitation_probability_max[index] ?? 0)}%</span><strong>${number.format(daily.temperature_2m_max[index])}° <small>${number.format(daily.temperature_2m_min[index])}°</small></strong></div>`;
  }).join("");
}

function renderAnnouncements() {
  try {
    const items = announcementService.getAll();
    if (!items.length) {
      announcementList.innerHTML = '<p class="empty-cell">Belum ada pengumuman.</p>';
      return;
    }
    announcementList.innerHTML = items.map((item) => {
      const date = new Date(item.createdAt);
      const dateLabel = Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
      return `<article class="announcement-item"><div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.content)}</p><small>${escapeHTML(dateLabel)}</small></div><button class="table-action danger" type="button" data-delete-announcement="${escapeHTML(item.id)}" aria-label="Hapus pengumuman ${escapeHTML(item.title)}">Hapus</button></article>`;
    }).join("");
  } catch (error) {
    announcementList.innerHTML = `<p class="public-error">Pengumuman gagal dimuat: ${escapeHTML(error.message)}</p>`;
  }
}

async function loadWeather() {
  weatherError.hidden = true;
  forecastError.hidden = true;
  try {
    renderWeather(await getCoastalWeather());
  } catch (error) {
    weatherError.hidden = false;
    weatherError.textContent = `Cuaca terkini gagal dimuat: ${error.message}`;
    forecastError.hidden = false;
    forecastError.textContent = "Prakiraan belum tersedia. Periksa koneksi internet lalu coba lagi.";
    document.querySelector("[data-weather-description]").textContent = "Data tidak tersedia";
  }
}

async function loadNews() {
  newsError.hidden = true;
  newsList.innerHTML = '<article class="panel news-placeholder">Mengambil berita terbaru...</article>';
  try {
    const result = await getAquacultureNews();
    renderNews(result.items);
    if (result.fallback) {
      newsError.hidden = false;
      newsError.textContent = result.warning;
    }
  } catch (error) {
    newsList.innerHTML = "";
    newsError.hidden = false;
    newsError.textContent = `Berita publik gagal dimuat: ${error.message}`;
  }
}

document.querySelector("[data-refresh-public]").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await Promise.all([loadWeather(), loadNews()]);
  } finally {
    button.disabled = false;
  }
});

if (announcementForm) {
  announcementForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFieldErrors(announcementForm);
    announcementFeedback.textContent = "";
    const title = announcementForm.elements.namedItem("title").value.trim();
    const content = announcementForm.elements.namedItem("content").value.trim();
    let valid = true;
    if (!title) { setFieldError(announcementForm, "title", "Judul wajib diisi."); valid = false; }
    if (!content) { setFieldError(announcementForm, "content", "Isi pengumuman wajib diisi."); valid = false; }
    if (!valid) return;
    try {
      announcementService.create({ title, content });
      announcementForm.reset();
      showFeedback(announcementFeedback, "Pengumuman berhasil diterbitkan.", "success");
      renderAnnouncements();
    } catch (error) {
      showFeedback(announcementFeedback, `Pengumuman gagal disimpan: ${error.message}`);
    }
  });

  announcementList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-announcement]");
    if (!button || role !== "admin" || !window.confirm("Hapus pengumuman ini?")) return;
    try {
      announcementService.delete(button.dataset.deleteAnnouncement);
      renderAnnouncements();
    } catch (error) {
      showFeedback(announcementFeedback, `Pengumuman gagal dihapus: ${error.message}`);
    }
  });
  renderAnnouncements();
}

loadWeather();
loadNews();
