import { APP_CONFIG } from "../config.js";
import "./access.js";

/* 1. Muat Pustaka Ikon Vektor Phosphor Icons secara global */
if (!document.querySelector('script[data-phosphor-icons]')) {
  const iconScript = document.createElement("script");
  iconScript.src = "https://unpkg.com/@phosphor-icons/web@2.1.1";
  iconScript.setAttribute("data-phosphor-icons", "true");
  document.head.appendChild(iconScript);
}

/* 2. Sistem Tema Terang & Gelap (Light / Dark Mode) */
const THEME_KEY = "sijaga_theme";
const savedTheme = localStorage.getItem(THEME_KEY) || "light";
document.documentElement.setAttribute("data-theme", savedTheme);

function updateThemeButtonUI(btn, theme) {
  if (!btn) return;
  const isDark = theme === "dark";
  btn.innerHTML = isDark
    ? `<i class="ph-duotone ph-sun" style="font-size:1.1rem;color:#fbbf24;"></i><span>Terang</span>`
    : `<i class="ph-duotone ph-moon-stars" style="font-size:1.1rem;color:#0d9488;"></i><span>Gelap</span>`;
  btn.setAttribute("aria-label", isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap");
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => updateThemeButtonUI(btn, next));
}

function mountThemeToggle() {
  const topbarActions = document.querySelector(".topbar-actions");
  const loginFormSide = document.querySelector(".login-form-side");

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "theme-toggle-btn";
  btn.setAttribute("data-theme-toggle", "true");
  updateThemeButtonUI(btn, document.documentElement.getAttribute("data-theme") || "light");
  btn.addEventListener("click", toggleTheme);

  if (topbarActions) {
    topbarActions.prepend(btn);
  } else if (loginFormSide) {
    btn.style.position = "absolute";
    btn.style.top = "1.25rem";
    btn.style.right = "1.25rem";
    loginFormSide.style.position = "relative";
    loginFormSide.prepend(btn);
  }
}

/* 3. Upgrade Ikon Sidebar (Ganti simbol lingkaran menjadi ikon vektor bertema tambak) */
function upgradeSidebarIcons() {
  const navIconMap = {
    "index.html": "ph-squares-four",
    "kolam.html": "ph-fish-simple",
    "pencatatan.html": "ph-waves",
    "berita.html": "ph-cloud-sun"
  };

  document.querySelectorAll(".side-nav .nav-link").forEach((link) => {
    const href = link.getAttribute("href") || "";
    const iconSpan = link.querySelector(".nav-icon");
    if (!iconSpan) return;
    for (const [page, iconClass] of Object.entries(navIconMap)) {
      if (href.includes(page) && !href.includes("#cctv")) {
        iconSpan.innerHTML = `<i class="ph-duotone ${iconClass}" style="font-size:1.2rem;"></i>`;
      }
    }
  });

  /* Tambahkan pintasan menu CCTV Kolam (Coming Soon) di Sidebar jika belum ada */
  const sideNav = document.querySelector(".side-nav");
  if (sideNav && !sideNav.querySelector('[href*="cctv-section"]')) {
    const cctvLink = document.createElement("a");
    cctvLink.className = "nav-link";
    cctvLink.href = "index.html#cctv-section";
    cctvLink.innerHTML = `
      <span class="nav-icon"><i class="ph-duotone ph-security-camera" style="font-size:1.2rem;"></i></span>
      <span>CCTV Kolam</span>
      <small style="margin-left:auto;font-size:0.65rem;background:rgba(245,158,11,0.18);color:#d97706;padding:2px 7px;border-radius:999px;font-weight:700;">Soon</small>
    `;
    sideNav.appendChild(cctvLink);
  }

  /* Perbarui ikon kartu bantuan & arahkan semua kontak bantuan ke WhatsApp */
  const helpIcon = document.querySelector(".help-icon");
  if (helpIcon) {
    helpIcon.innerHTML = `<i class="ph-duotone ph-headset" style="font-size:1.35rem;color:var(--accent-primary);"></i>`;
  }

  document.querySelectorAll('a[href^="mailto:info@sijagatambak.local"]').forEach((anchor) => {
    anchor.href = "https://wa.me/6282350125251?text=Halo%20Admin%20SiJaga%20Tambak%2C%20saya%20membutuhkan%20bantuan%20terkait%20operasional%20tambak.";
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  });
}

/* 4. Notifikasi Pengumuman Baru untuk Menu Berita & Cuaca */
const SEEN_ANNOUNCEMENT_KEY = "sijaga_last_seen_announcement_id";

function renderAnnouncementBadge(unreadCount) {
  const newsLink = document.querySelector('.side-nav a[href*="berita.html"]');
  if (newsLink) {
    newsLink.querySelector("[data-announcement-badge]")?.remove();
  }

  const menuBtn = document.querySelector(".menu-toggle");
  menuBtn?.querySelector("[data-mobile-notif-dot]")?.remove();

  const topbarActions = document.querySelector(".topbar-actions");
  topbarActions?.querySelector("[data-topbar-notif-pill]")?.remove();

  if (unreadCount <= 0) return;

  const label = unreadCount > 1 ? `${unreadCount} Baru` : "Baru";

  if (newsLink) {
    const badge = document.createElement("small");
    badge.setAttribute("data-announcement-badge", "true");
    badge.textContent = label;
    badge.style.cssText = "margin-left:auto;font-size:0.65rem;background:rgba(239,68,68,0.16);color:#dc2626;padding:2px 7px;border-radius:999px;font-weight:700;line-height:1.2;";
    newsLink.appendChild(badge);
  }

  if (menuBtn) {
    menuBtn.style.position = "relative";
    const dot = document.createElement("span");
    dot.setAttribute("data-mobile-notif-dot", "true");
    dot.style.cssText = "position:absolute;top:6px;right:6px;width:8px;height:8px;border-radius:50%;background:#ef4444;";
    menuBtn.appendChild(dot);
  }

  if (topbarActions) {
    const pill = document.createElement("a");
    pill.href = "berita.html";
    pill.setAttribute("data-topbar-notif-pill", "true");
    pill.title = "Ada pengumuman baru di Berita & Cuaca";
    pill.innerHTML = `<i class="ph-fill ph-bell-ringing"></i><span>${label}</span>`;
    pill.style.cssText = "display:inline-flex;align-items:center;gap:0.3rem;padding:0.28rem 0.65rem;border-radius:999px;font-size:0.75rem;font-weight:700;text-decoration:none;background:rgba(239,68,68,0.15);color:#dc2626;border:1px solid rgba(239,68,68,0.3);";
    topbarActions.prepend(pill);
  }
}

export function markAnnouncementsAsRead(latestId) {
  if (Number.isFinite(latestId) && latestId > 0) {
    localStorage.setItem(SEEN_ANNOUNCEMENT_KEY, String(latestId));
  }
  renderAnnouncementBadge(0);
}

async function syncAnnouncementNotification() {
  const role = localStorage.getItem(APP_CONFIG.storageKeys.role);
  if (!role) return;

  try {
    const baseUrl = APP_CONFIG.apiBaseUrl.endsWith("/")
      ? APP_CONFIG.apiBaseUrl
      : `${APP_CONFIG.apiBaseUrl}/`;
    const res = await fetch(`${baseUrl}announcements.php`, {
      credentials: "same-origin",
      headers: { Accept: "application/json" }
    });
    if (!res.ok) return;
    const json = await res.json().catch(() => null);
    const items = Array.isArray(json)
      ? json
      : Array.isArray(json?.items)
        ? json.items
        : Array.isArray(json?.data)
          ? json.data
          : [];

    if (!items.length) {
      renderAnnouncementBadge(0);
      return;
    }

    const numericIds = items
      .map((item) => Number(item?.id))
      .filter((id) => Number.isFinite(id) && id > 0);
    const maxId = numericIds.length ? Math.max(...numericIds) : items.length;

    if (document.body.dataset.page === "news") {
      markAnnouncementsAsRead(maxId);
      return;
    }

    const lastSeenRaw = localStorage.getItem(SEEN_ANNOUNCEMENT_KEY);
    if (lastSeenRaw === null) {
      localStorage.setItem(SEEN_ANNOUNCEMENT_KEY, String(maxId));
      renderAnnouncementBadge(0);
      return;
    }

    const lastSeenId = Number(lastSeenRaw) || 0;
    const unreadCount = numericIds.length
      ? numericIds.filter((id) => id > lastSeenId).length
      : (items.length > lastSeenId ? items.length - lastSeenId : 0);

    renderAnnouncementBadge(unreadCount);
  } catch (_) {
    // Abaikan jika gagal memuat notifikasi di latar belakang
  }
}

/* 5. Tanggal & Navigasi Mobile */
const formatter = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
document.querySelectorAll("[data-today]").forEach((element) => {
  element.textContent = formatter.format(new Date());
});

const menuButton = document.querySelector(".menu-toggle");
const closeMenu = () => {
  document.body.classList.remove("menu-open");
  menuButton?.setAttribute("aria-expanded", "false");
};
menuButton?.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("menu-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Tutup navigasi" : "Buka navigasi");
});
document.querySelector("[data-close-menu]")?.addEventListener("click", closeMenu);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

export function setModeNotice() {
  const notice = document.querySelector("[data-mode-notice]");
  if (notice && document.body.dataset.page && !APP_CONFIG.apiEnabled) {
    notice.hidden = false;
    notice.textContent = "Mode demo data tersimpan di browser ini. Aktifkan konfigurasi API untuk menggunakan REST backend.";
  }
}

mountThemeToggle();
upgradeSidebarIcons();
setModeNotice();
syncAnnouncementNotification();