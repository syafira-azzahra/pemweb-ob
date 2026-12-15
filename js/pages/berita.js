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
const refreshButton = document.querySelector("[data-refresh-public]");

const calGrid = document.querySelector("[data-cal-grid]");
const calMonthLabel = document.querySelector("[data-cal-month-label]");
const calPrevBtn = document.querySelector("[data-cal-prev]");
const calNextBtn = document.querySelector("[data-cal-next]");
const calTodayBtn = document.querySelector("[data-cal-today]");

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const role = getCurrentRole();

let allAnnouncements = [];
const now = new Date();
let viewYear = now.getFullYear();
let viewMonth = now.getMonth();
let selectedDateKey = null;

function normalizeAnnouncements(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.items)) return raw.items;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

function toDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getItemDateKey(item) {
  const raw = item?.eventDate || item?.event_date || item?.createdAt || item?.created_at;
  if (!raw) return "";
  return String(raw).slice(0, 10);
}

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
  if (!newsList) return;
  const list = Array.isArray(items) ? items : [];
  if (!list.length) {
    newsList.innerHTML = '<article class="panel news-placeholder">Belum ada berita untuk ditampilkan.</article>';
    return;
  }

  const fallbackCover = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f4c5c"/><stop offset="100%" stop-color="#1b7f8e"/></linearGradient></defs>' +
    '<rect width="800" height="420" fill="url(#g)"/>' +
    '<path d="M0 290 Q200 250 400 290 T800 290 L800 420 L0 420 Z" fill="rgba(255,255,255,0.12)"/>' +
    '<path d="M0 330 Q200 295 400 330 T800 330 L800 420 L0 420 Z" fill="rgba(255,255,255,0.18)"/>' +
    '<text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Poppins,sans-serif" font-size="26" font-weight="600">SiJaga Tambak · Kabar Akuakultur</text>' +
    '</svg>'
  );

  newsList.innerHTML = list.map((item) => {
    const date = item.publishedAt ? new Date(item.publishedAt) : null;
    const dateLabel = date && !Number.isNaN(date.getTime())
      ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date)
      : "Terbaru";
    const coverSrc = item.imageUrl ? safeUrl(item.imageUrl) : fallbackCover;

    return `
      <article class="panel news-card">
        <div class="news-cover-wrap">
          <img class="news-cover" src="${escapeHTML(coverSrc)}" alt="${escapeHTML(item.title)}" loading="lazy" decoding="async" fetchpriority="low" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackCover}'">
        </div>
        <span class="news-category">${escapeHTML(item.category || "AKUAKULTUR & PERIKANAN")}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description || "Informasi terbaru dari sumber berita publik.")}</p>
        <div class="news-card-footer">
          <span>${escapeHTML(item.source)} · ${escapeHTML(dateLabel)}</span>
          <a href="${escapeHTML(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">Baca berita ↗</a>
        </div>
      </article>`;
  }).join("");
}

function renderWeather(weather) {
  const { current, daily, location } = weather;
  const setText = (selector, text) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = text;
  };

  const locContainer = document.querySelector(".weather-location");
  if (locContainer && location?.label) {
    const modeTag = location.isAuto ? "GPS" : "DEFAULT";
    locContainer.innerHTML = `<i class="ph-duotone ph-navigation-arrow" style="color:#5eead4;"></i> ${escapeHTML(location.label)} <span class="live-pill"><i></i> LIVE · ${escapeHTML(modeTag)}</span>`;
  }

  const forecastSubtitle = document.querySelector(".forecast-panel .panel-heading p");
  if (forecastSubtitle && location?.label) {
    forecastSubtitle.textContent = `Perkiraan cuaca sekitar ${location.label.toLowerCase()}`;
  }

  setText("[data-weather-symbol]", weatherSymbol(current.weather_code));
  setText("[data-weather-temperature]", `${number.format(current.temperature_2m)}°C`);
  setText("[data-weather-description]", getWeatherDescription(current.weather_code));
  setText("[data-weather-feels]", `${number.format(current.apparent_temperature)}°C`);
  setText("[data-weather-humidity]", `${number.format(current.relative_humidity_2m)}%`);
  setText("[data-weather-wind]", `${number.format(current.wind_speed_10m)} km/j`);
  setText("[data-weather-rain]", `${number.format(current.precipitation)} mm`);
  setText("[data-weather-updated]", `Diperbarui pukul ${new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date())} WITA`);

  const forecastList = document.querySelector("[data-forecast-list]");
  if (forecastList && Array.isArray(daily?.time)) {
    forecastList.innerHTML = daily.time.map((dateStr, idx) => {
      const label = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(new Date(dateStr));
      const code = daily.weather_code[idx];
      const maxT = number.format(daily.temperature_2m_max[idx]);
      const minT = number.format(daily.temperature_2m_min[idx]);
      const rainProb = number.format(daily.precipitation_probability_max?.[idx] ?? 0);
      const conditionText = getWeatherDescription(code);
      return `
        <div class="forecast-item">
          <div class="forecast-day-col">
            <strong class="forecast-date">${escapeHTML(label)}</strong>
            <span class="forecast-cond">${weatherSymbol(code)} ${escapeHTML(conditionText)}</span>
          </div>
          <div class="forecast-meta-col">
            <span class="forecast-temp">${minT}°–${maxT}°C</span>
            <span class="forecast-rain"><i class="ph-duotone ph-drop"></i> ${rainProb}%</span>
          </div>
        </div>`;
    }).join("");
  }
}

function renderCalendar() {
  if (!calGrid || !calMonthLabel) return;

  const list = Array.isArray(allAnnouncements) ? allAnnouncements : [];
  const monthTitle = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(viewYear, viewMonth, 1));
  calMonthLabel.textContent = monthTitle.charAt(0).toUpperCase() + monthTitle.slice(1);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayKey = toDateKey(new Date());
  const eventDates = new Set(list.map(getItemDateKey).filter(Boolean));

  let cells = "";
  for (let i = 0; i < firstDay; i++) {
    cells += '<div class="cal-day is-empty" aria-hidden="true"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const isToday = dateKey === todayKey ? " is-today" : "";
    const isSelected = dateKey === selectedDateKey ? " is-selected" : "";
    const hasEvent = eventDates.has(dateKey);
    const dot = hasEvent ? '<span class="cal-dot" title="Ada jadwal"></span>' : "";
    cells += `<button type="button" class="cal-day${isToday}${isSelected}" data-cal-date="${dateKey}"><span>${day}</span>${dot}</button>`;
  }

  calGrid.innerHTML = cells;
}

function renderAnnouncementItems() {
  if (!announcementList) return;

  const list = Array.isArray(allAnnouncements) ? allAnnouncements : [];
  const filtered = selectedDateKey
    ? list.filter((item) => getItemDateKey(item) === selectedDateKey)
    : list;

  if (!filtered.length) {
    if (selectedDateKey) {
      const label = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${selectedDateKey}T00:00:00`));
      announcementList.innerHTML = `<p class="empty-cell">Tidak ada agenda khusus pada tanggal ${escapeHTML(label)}. <button type="button" class="button button-outline" style="margin-left:0.5rem;padding:0.2rem 0.6rem;font-size:0.8rem;" data-cal-reset>Tampilkan semua</button></p>`;
    } else {
      announcementList.innerHTML = '<p class="empty-cell">Kalender aktif. Klik tanggal mana saja untuk melihat atau memfilter jadwal tambak.</p>';
    }
    return;
  }

  const canManage = ["admin", "owner"].includes(role);
  const headerBar = selectedDateKey
    ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;"><small>Menampilkan jadwal tanggal <strong>${escapeHTML(selectedDateKey)}</strong></small><button type="button" class="button button-outline" style="padding:0.2rem 0.6rem;font-size:0.8rem;" data-cal-reset>Semua jadwal</button></div>`
    : "";

  announcementList.innerHTML = headerBar + filtered.map((item) => {
    const rawDate = getItemDateKey(item);
    const date = rawDate ? new Date(`${rawDate}T00:00:00`) : null;
    const dateLabel = date && !Number.isNaN(date.getTime())
      ? new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(date)
      : "Terjadwal";
    const categoryLabel = escapeHTML(item.category || "Umum");
    const deleteBtn = canManage
      ? `<button type="button" class="button button-outline" data-delete-announcement="${escapeHTML(String(item.id))}">Hapus</button>`
      : "";
    return `
      <article class="announcement-item">
        <div>
          <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.35rem;flex-wrap:wrap;">
            <span class="news-category" style="margin:0;">📅 ${escapeHTML(dateLabel)}</span>
            <span class="role-pill">${categoryLabel}</span>
          </div>
          <strong>${escapeHTML(item.title)}</strong>
          <p>${escapeHTML(item.content)}</p>
        </div>
        ${deleteBtn}
      </article>`;
  }).join("");
}

async function loadAnnouncements() {
  renderCalendar();
  if (!announcementList) return;
  try {
    const raw = await announcementService.getAll();
    allAnnouncements = normalizeAnnouncements(raw);
  } catch {
    allAnnouncements = [];
  }
  renderCalendar();
  renderAnnouncementItems();
}

if (calGrid) {
  calGrid.addEventListener("click", (event) => {
    const dayBtn = event.target.closest("[data-cal-date]");
    if (!dayBtn) return;
    const clickedDate = dayBtn.getAttribute("data-cal-date");
    selectedDateKey = selectedDateKey === clickedDate ? null : clickedDate;

    const dateInput = document.querySelector("#announcement-date");
    if (dateInput && selectedDateKey) dateInput.value = selectedDateKey;

    renderCalendar();
    renderAnnouncementItems();
  });
}

if (calPrevBtn) {
  calPrevBtn.addEventListener("click", () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendar();
  });
}

if (calNextBtn) {
  calNextBtn.addEventListener("click", () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendar();
  });
}

if (calTodayBtn) {
  calTodayBtn.addEventListener("click", () => {
    const t = new Date();
    viewYear = t.getFullYear();
    viewMonth = t.getMonth();
    selectedDateKey = toDateKey(t);
    renderCalendar();
    renderAnnouncementItems();
  });
}

if (announcementForm) {
  if (!["admin", "owner"].includes(role)) {
    announcementForm.hidden = true;
  } else {
    announcementForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearFieldErrors(announcementForm);

      const formData = new FormData(announcementForm);
      const title = String(formData.get("title") ?? "").trim();
      const eventDate = String(formData.get("eventDate") ?? "").trim();
      const category = String(formData.get("category") ?? "Umum").trim();
      const content = String(formData.get("content") ?? "").trim();

      let valid = true;
      if (!title) {
        setFieldError(announcementForm, "title", "Judul kegiatan wajib diisi.");
        valid = false;
      }
      if (!eventDate) {
        setFieldError(announcementForm, "eventDate", "Tanggal kegiatan wajib dipilih.");
        valid = false;
      }
      if (!content) {
        setFieldError(announcementForm, "content", "Catatan kegiatan wajib diisi.");
        valid = false;
      }
      if (!valid) return;

      try {
        await announcementService.create({ title, eventDate, category, content });
        announcementForm.reset();
        if (announcementFeedback) showFeedback(announcementFeedback, "Jadwal & pengumuman berhasil disimpan.", "success");
        await loadAnnouncements();
      } catch (err) {
        if (announcementFeedback) showFeedback(announcementFeedback, err.message, "error");
      }
    });
  }
}

if (announcementList) {
  announcementList.addEventListener("click", async (event) => {
    if (event.target.closest("[data-cal-reset]")) {
      selectedDateKey = null;
      renderCalendar();
      renderAnnouncementItems();
      return;
    }

    const btn = event.target.closest("[data-delete-announcement]");
    if (!btn) return;
    const id = btn.getAttribute("data-delete-announcement");
    try {
      await announcementService.delete(id);
      await loadAnnouncements();
    } catch (err) {
      if (announcementFeedback) showFeedback(announcementFeedback, err.message, "error");
    }
  });
}

async function loadPublicData(forceSync = false) {
  if (refreshButton) refreshButton.disabled = true;
  try {
    await Promise.allSettled([
      getAquacultureNews(forceSync)
        .then((res) => {
          renderNews(res?.items);
          if (newsError) {
            newsError.hidden = !res?.warning;
            newsError.textContent = res?.warning || "";
          }
        })
        .catch((err) => {
          if (newsError) {
            newsError.hidden = false;
            newsError.textContent = err.message;
          }
          if (newsList) newsList.innerHTML = "";
        }),
      getCoastalWeather()
        .then((weather) => {
          renderWeather(weather);
          if (weatherError) weatherError.hidden = true;
          if (forecastError) forecastError.hidden = true;
        })
        .catch((err) => {
          if (weatherError) {
            weatherError.hidden = false;
            weatherError.textContent = err.message;
          }
          if (forecastError) {
            forecastError.hidden = false;
            forecastError.textContent = err.message;
          }
        })
    ]);
  } finally {
    if (refreshButton) refreshButton.disabled = false;
  }
}

if (refreshButton) {
  refreshButton.addEventListener("click", () => loadPublicData(true));
}

const scheduleIdle = window.requestIdleCallback
  ? (cb) => window.requestIdleCallback(cb, { timeout: 500 })
  : (cb) => setTimeout(cb, 120);

loadPublicData(false);
scheduleIdle(() => {
  loadAnnouncements();
});