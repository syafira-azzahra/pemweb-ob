import { APP_CONFIG } from "../config.js";
import "./access.js";

const formatter = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

document.querySelectorAll("[data-today]").forEach((element) => { element.textContent = formatter.format(new Date()); });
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
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });

export function setModeNotice() {
  const notice = document.querySelector("[data-mode-notice]");
  if (notice && document.body.dataset.page && !APP_CONFIG.apiEnabled) {
    notice.hidden = false;
    notice.textContent = "Mode demo data tersimpan di browser ini. Aktifkan konfigurasi API untuk menggunakan REST backend.";
  }
}

setModeNotice();
