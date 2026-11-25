export function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

export function showFeedback(element, message, kind = "error") {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("feedback-success", kind === "success");
}

export function clearFieldErrors(form) {
  form.querySelectorAll(".field-error").forEach((item) => { item.textContent = ""; });
  form.querySelectorAll("[aria-invalid='true']").forEach((item) => item.removeAttribute("aria-invalid"));
}

export function setFieldError(form, name, message) {
  const input = form.elements.namedItem(name);
  const error = form.querySelector(`[data-error="${name}"]`);
  if (input) input.setAttribute("aria-invalid", "true");
  if (error) error.textContent = message;
}
