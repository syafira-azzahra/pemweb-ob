import { APP_CONFIG } from "../config.js";
import { clearFieldErrors, setFieldError, showFeedback } from "../ui/dom.js";

const form = document.querySelector("[data-login-form]");
const feedback = document.querySelector("[data-login-feedback]");

function enterAsDemo(role) {
  const name = form.elements.namedItem("email").value.trim().split("@")[0] || ({
    admin: "Admin Tambak",
    owner: "Pemilik Tambak",
    keeper: "Penjaga Tambak"
  })[role];
  try {
    localStorage.setItem(APP_CONFIG.storageKeys.role, role);
    localStorage.setItem(APP_CONFIG.storageKeys.userName, name);
    window.location.assign("index.html");
  } catch (error) {
    showFeedback(feedback, `Sesi tidak dapat disimpan di browser: ${error.message}`);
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
  enterAsDemo(form.elements.namedItem("role").value);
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
  enterAsDemo(form.elements.namedItem("role").value);
});
