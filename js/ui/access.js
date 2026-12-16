import { APP_CONFIG } from "../config.js";

export const roleNames = Object.freeze({
  admin: "Admin",
  owner: "Pemilik Tambak",
  keeper: "Penjaga Tambak",
  demo: "Pengunjung Demo (Lihat Saja)"
});

const pageRoles = {
  dashboard: ["admin", "owner", "keeper", "demo"],
  pools: ["admin", "owner", "keeper", "demo"],
  logs: ["admin", "owner", "keeper", "demo"],
  news: ["admin", "owner", "keeper", "demo"]
};

const role = localStorage.getItem(APP_CONFIG.storageKeys.role);
const page = document.body.dataset.page;

if (page && (!Object.hasOwn(roleNames, role) || !pageRoles[page]?.includes(role))) {
  window.location.replace(roleNames[role] ? "index.html" : "login.html");
} else if (page) {
  document.body.dataset.role = role;
  document.querySelectorAll("[data-role-allow]").forEach((element) => {
    const permittedRoles = element.dataset.roleAllow.split(",").map((value) => value.trim());
    element.hidden = !permittedRoles.includes(role);
  });
  document.querySelectorAll("[data-current-role]").forEach((element) => {
    element.textContent = roleNames[role];
  });
  document.querySelectorAll("[data-current-user]").forEach((element) => {
    const userName = localStorage.getItem(APP_CONFIG.storageKeys.userName) || roleNames[role];
    element.textContent = userName;
  });

  // Kunci tampilan UI jika masuk sebagai Demo (Read-Only)
  if (role === "demo") {
    const lockDemoUI = () => {
      document.querySelectorAll("form button[type='submit'], [data-delete], [data-edit], [data-add], [data-approve], [data-reject]").forEach((btn) => {
        btn.disabled = true;
        btn.style.opacity = "0.5";
        btn.style.pointerEvents = "none";
        btn.title = "Mode Demo: hanya dapat melihat data";
      });
    };
    lockDemoUI();
    const observer = new MutationObserver(lockDemoUI);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // Tombol Logout memanggil POST ke api/logout.php
  document.querySelectorAll("[data-logout]").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await fetch(`${APP_CONFIG.apiBaseUrl}/logout.php`, {
          method: "POST",
          headers: { "Accept": "application/json" }
        });
      } catch (_) {
        // Tetap bersihkan sesi lokal meskipun jaringan terputus
      } finally {
        localStorage.removeItem(APP_CONFIG.storageKeys.role);
        localStorage.removeItem(APP_CONFIG.storageKeys.userName);
        window.location.assign("login.html");
      }
    });
  });
}

export function getCurrentRole() {
  return Object.hasOwn(roleNames, role) ? role : null;
}

export function requireRole(...roles) {
  return roles.includes(role);
}