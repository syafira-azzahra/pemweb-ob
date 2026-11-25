import { APP_CONFIG } from "../config.js";

export const roleNames = Object.freeze({
  admin: "Admin",
  owner: "Pemilik Tambak",
  keeper: "Penjaga Tambak"
});

const pageRoles = {
  dashboard: ["admin", "owner", "keeper"],
  pools: ["admin", "owner"],
  logs: ["admin", "owner", "keeper"],
  news: ["admin", "owner", "keeper"]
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
  document.querySelectorAll("[data-current-role]").forEach((element) => { element.textContent = roleNames[role]; });
  document.querySelectorAll("[data-current-user]").forEach((element) => {
    const userName = localStorage.getItem(APP_CONFIG.storageKeys.userName) || roleNames[role];
    element.textContent = userName;
  });
  document.querySelectorAll("[data-logout]").forEach((button) => button.addEventListener("click", () => {
    localStorage.removeItem(APP_CONFIG.storageKeys.role);
    localStorage.removeItem(APP_CONFIG.storageKeys.userName);
    window.location.assign("login.html");
  }));
}

export function getCurrentRole() {
  return Object.hasOwn(roleNames, role) ? role : null;
}

export function requireRole(...roles) {
  return roles.includes(role);
}
