import { APP_CONFIG } from "../config.js";
import { clearFieldErrors, setFieldError, showFeedback } from "../ui/dom.js";

const form = document.querySelector("[data-login-form]");
const feedback = document.querySelector("[data-login-feedback]");

const demoAccounts = {
  admin: { email: "admin@sijagatambak.local", password: "admin123" },
  owner: { email: "owner@sijagatambak.local", password: "owner123" },
  keeper: { email: "keeper@sijagatambak.local", password: "keeper123" }
};

async function performLogin(email, password) {
  try {
    const res = await fetch(`${APP_CONFIG.apiBaseUrl}/${APP_CONFIG.endpoints.login}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      showFeedback(feedback, json.message || "Email atau kata sandi salah.");
      return;
    }

    // Simpan info tampilan UI di browser (otorisasi asli tetap dijaga PHP $_SESSION)
    localStorage.setItem(APP_CONFIG.storageKeys.role, json.user.role);
    localStorage.setItem(APP_CONFIG.storageKeys.userName, json.user.nama);
    window.location.assign("index.html");
  } catch (error) {
    showFeedback(feedback, `Gagal terhubung ke server: ${error.message}`);
  }
}

document.querySelector("[data-toggle-password]").addEventListener("click", (event) => {
  const password = form.elements.namedItem("password");
  const isVisible = password.type === "text";
  password.type = isVisible ? "password" : "text";
  event.currentTarget.setAttribute("aria-label", isVisible ? "Tampilkan kata sandi" : "Sembunyikan kata sandi");
});

document.querySelector("[data-demo-login]").addEventListener("click", () => {
  clearFieldErrors(form);
  feedback.textContent = "";
  const selectedRole = form.elements.namedItem("role").value;
  const account = demoAccounts[selectedRole] || demoAccounts.admin;
  performLogin(account.email, account.password);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearFieldErrors(form);
  feedback.textContent = "";

  const email = form.elements.namedItem("email");
  const password = form.elements.namedItem("password");
  let valid = true;

  if (!email.value.trim() || !email.validity.valid) {
    setFieldError(form, "email", "Masukkan alamat email yang valid.");
    valid = false;
  }
  if (password.value.length < 6) {
    setFieldError(form, "password", "Kata sandi minimal 6 karakter.");
    valid = false;
  }
  if (!valid) return;

  performLogin(email.value.trim(), password.value);
});