import "../ui/shell.js";
import { dataService, getConsumption, getHealthStatus } from "../services/api-service.js";
import { clearFieldErrors, escapeHTML, setFieldError, showFeedback } from "../ui/dom.js";
import { getCurrentRole } from "../ui/access.js";
import { APP_CONFIG } from "../config.js";

const form = document.querySelector("[data-log-form]");
const rows = document.querySelector("[data-log-rows]");
const feedback = document.querySelector("[data-log-feedback]");
const search = document.querySelector("[data-log-search]");
const givenInput = form.elements.namedItem("feedGiven");
const leftInput = form.elements.namedItem("feedLeft");
const preview = document.querySelector("[data-preview-value]");
const submitButton = document.querySelector("[data-log-submit]");
const cancelEditButton = document.querySelector("[data-cancel-edit]");
const addPoolDialog = document.querySelector("[data-add-pool-dialog]");
const addPoolForm = document.querySelector("[data-add-pool-form]");
const addPoolFeedback = document.querySelector("[data-add-pool-feedback]");
const addPoolWhatsApp = document.querySelector("[data-whatsapp-link]");
const role = getCurrentRole();
const adminRoles = ["admin", "owner"];
let pools = [];
let logs = [];
let query = "";
const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const dateFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
form.elements.namedItem("date").value = today;
if (role === "owner") {
  document.querySelector("[data-log-form-title]").textContent = "Pilih atau Ajukan Kolam";
  document.querySelector("[data-log-form-description]").textContent = "Pilih kolam baru untuk menambahkannya ke daftar tambak.";
  form.elements.namedItem("date").disabled = true;
  givenInput.disabled = true;
  leftInput.disabled = true;
  submitButton.disabled = true;
  form.querySelector('button[type="reset"]').disabled = true;
  document.querySelector("[data-owner-log-hint]").hidden = false;
}

function renderPoolOptions() {
  const select = form.elements.namedItem("poolId");
  const selected = select.value;
  select.innerHTML = '<option value="">Pilih kolam</option>' + pools.map((pool) => `<option value="${escapeHTML(pool.id)}">${escapeHTML(pool.name)} — ${escapeHTML(pool.commodity)}</option>`).join("") + '<option value="__add_pool__">＋ Tambah Kolam Baru...</option>';
  select.value = selected;
}

function openAddPoolDialog() {
  addPoolForm.reset();
  clearFieldErrors(addPoolForm);
  addPoolFeedback.textContent = "";
  addPoolWhatsApp.hidden = true;
  const isKeeper = role === "keeper";
  document.querySelector("[data-add-pool-title]").textContent = isKeeper ? "Ajukan Kolam Baru" : "Tambah Kolam Baru";
  document.querySelector("[data-add-pool-eyebrow]").textContent = isKeeper ? "PENGAJUAN KOLAM" : "DATA TAMBAK";
  document.querySelector("[data-add-pool-description]").textContent = isKeeper
    ? "Kirim permintaan kepada Admin untuk menambahkan kolam."
    : "Kolam baru akan langsung ditambahkan ke daftar tambak.";
  document.querySelector("[data-request-note-field]").hidden = !isKeeper;
  addPoolForm.elements.namedItem("note").required = isKeeper;
  document.querySelector("[data-add-pool-submit]").textContent = isKeeper ? "Kirim Pengajuan" : "Simpan Kolam";
  addPoolDialog.showModal();
  addPoolForm.elements.namedItem("name").focus();
}

form.elements.namedItem("poolId").addEventListener("change", (event) => {
  if (event.currentTarget.value !== "__add_pool__") return;
  event.currentTarget.value = "";
  openAddPoolDialog();
});

document.querySelectorAll("[data-close-add-pool]").forEach((button) => button.addEventListener("click", () => addPoolDialog.close()));
addPoolDialog.addEventListener("click", (event) => { if (event.target === addPoolDialog) addPoolDialog.close(); });
addPoolForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrors(addPoolForm);
  addPoolFeedback.textContent = "";
  const name = addPoolForm.elements.namedItem("name").value.trim();
  const commodity = addPoolForm.elements.namedItem("commodity").value;
  const note = addPoolForm.elements.namedItem("note").value.trim();
  let valid = true;
  if (!name) { setFieldError(addPoolForm, "name", "Nama kolam wajib diisi."); valid = false; }
  if (!commodity) { setFieldError(addPoolForm, "commodity", "Pilih komoditas kolam."); valid = false; }
  if (role === "keeper" && !note) { setFieldError(addPoolForm, "note", "Tuliskan pesan singkat untuk Admin."); valid = false; }
  if (!valid) return;
  try {
    if (adminRoles.includes(role)) {
      const pool = await dataService.createPool({ name, commodity });
      await loadData();
      form.elements.namedItem("poolId").value = String(pool.id);
      addPoolDialog.close();
      showFeedback(feedback, "Kolam baru berhasil ditambahkan.", "success");
      return;
    }
    const requester = localStorage.getItem(APP_CONFIG.storageKeys.userName) || "Penjaga Tambak";
    await dataService.createPoolRequest({ name, commodity, note, requester, requesterRole: "Penjaga Tambak" });
    addPoolFeedback.textContent = "Pengajuan tersimpan di perangkat ini. Teruskan juga ke Admin melalui WhatsApp.";
    addPoolFeedback.classList.add("feedback-success");
    const message = `Halo Admin SiJaga Tambak, saya ${requester} mengajukan kolam baru.\nNama kolam: ${name}\nKomoditas: ${commodity}\nCatatan: ${note}`;
    addPoolWhatsApp.href = `https://wa.me/${encodeURIComponent(APP_CONFIG.adminWhatsApp)}?text=${encodeURIComponent(message)}`;
    addPoolWhatsApp.hidden = false;
  } catch (error) {
    addPoolFeedback.classList.remove("feedback-success");
    showFeedback(addPoolFeedback, error.message);
  }
});

function renderLogs() {
  const filtered = logs.filter((log) => `${log.poolName} ${log.date}`.toLowerCase().includes(query));
  document.querySelector("[data-log-count]").textContent = `${filtered.length} catatan`;
  if (!filtered.length) {
    rows.innerHTML = `<tr><td colspan="7" class="empty-cell">${logs.length ? "Catatan tidak ditemukan." : "Belum ada riwayat pencatatan."}</td></tr>`;
    return;
  }
  rows.innerHTML = filtered.sort((a, b) => b.date.localeCompare(a.date)).map((log) => {
    const status = getHealthStatus(log);
    const statusClass = status.toLowerCase();
    const dateText = dateFormatter.format(new Date(`${log.date}T00:00:00`));
    const actions = role === "admin" ? `<button class="table-action" type="button" data-edit-log="${escapeHTML(log.id)}">Edit</button><button class="table-action danger" type="button" data-delete-log="${escapeHTML(log.id)}" aria-label="Hapus catatan ${escapeHTML(log.poolName)} tanggal ${escapeHTML(log.date)}">Hapus</button>` : "—";
    return `<tr><td>${escapeHTML(dateText)}</td><td>${escapeHTML(log.poolName)}</td><td>${number.format(log.feedGiven)} kg</td><td>${number.format(log.feedLeft)} kg</td><td>${number.format(getConsumption(log))}%</td><td><span class="status status-${statusClass}">${status}</span></td><td>${actions}</td></tr>`;
  }).join("");
}

function updatePreview() {
  const given = Number(givenInput.value);
  const left = Number(leftInput.value);
  preview.textContent = given > 0 && left >= 0 && left <= given ? `${number.format(((given - left) / given) * 100)}%` : "—";
}

givenInput.addEventListener("input", updatePreview);
leftInput.addEventListener("input", updatePreview);
search.addEventListener("input", () => { query = search.value.trim().toLowerCase(); renderLogs(); });
form.addEventListener("reset", () => window.setTimeout(() => { form.elements.namedItem("date").value = today; updatePreview(); }, 0));
cancelEditButton.addEventListener("click", () => {
  form.reset();
  form.elements.namedItem("id").value = "";
  document.querySelector("[data-log-form-title]").textContent = "Tambah Catatan Harian";
  submitButton.innerHTML = "<span>＋</span> Simpan Catatan";
  cancelEditButton.hidden = true;
  clearFieldErrors(form);
  feedback.textContent = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrors(form);
  feedback.textContent = "";
  const poolId = form.elements.namedItem("poolId").value;
  const date = form.elements.namedItem("date").value;
  const feedGiven = Number(givenInput.value);
  const feedLeft = Number(leftInput.value);
  let valid = true;
  if (!poolId) { setFieldError(form, "poolId", "Pilih kolam terlebih dahulu."); valid = false; }
  if (!date) { setFieldError(form, "date", "Tanggal pencatatan wajib diisi."); valid = false; }
  if (!givenInput.value || !Number.isFinite(feedGiven) || feedGiven <= 0) { setFieldError(form, "feedGiven", "Jumlah pakan harus lebih dari 0 kg."); valid = false; }
  if (leftInput.value === "" || !Number.isFinite(feedLeft) || feedLeft < 0) { setFieldError(form, "feedLeft", "Sisa pakan tidak boleh negatif."); valid = false; }
  else if (feedLeft > feedGiven) { setFieldError(form, "feedLeft", "Sisa pakan tidak boleh melebihi pakan yang diberikan."); valid = false; }
  if (!valid) return;
  const id = form.elements.namedItem("id").value;
  try {
    if (id) await dataService.updateLog(id, { poolId, date, feedGiven, feedLeft });
    else await dataService.createLog({ poolId, date, feedGiven, feedLeft });
    form.reset();
    form.elements.namedItem("id").value = "";
    document.querySelector("[data-log-form-title]").textContent = "Tambah Catatan Harian";
    submitButton.innerHTML = "<span>＋</span> Simpan Catatan";
    cancelEditButton.hidden = true;
    feedback.textContent = "";
    await loadData();
    showFeedback(feedback, id ? "Catatan pakan berhasil diperbarui." : "Catatan pakan berhasil disimpan.", "success");
  } catch (error) {
    showFeedback(feedback, error.message);
  }
});

rows.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-log]");
  const deleteButton = event.target.closest("[data-delete-log]");
  if (editButton) {
    if (role === "owner") return;
    const log = logs.find((item) => String(item.id) === editButton.dataset.editLog);
    if (!log) return;
    form.elements.namedItem("id").value = log.id;
    form.elements.namedItem("poolId").value = log.poolId;
    form.elements.namedItem("date").value = log.date;
    givenInput.value = log.feedGiven;
    leftInput.value = log.feedLeft;
    document.querySelector("[data-log-form-title]").textContent = "Edit Catatan Harian";
    submitButton.innerHTML = "Simpan Perubahan";
    cancelEditButton.hidden = false;
    clearFieldErrors(form);
    feedback.textContent = "";
    updatePreview();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.elements.namedItem("poolId").focus();
    return;
  }
  if (deleteButton && role === "admin" && window.confirm("Hapus catatan pakan ini?")) {
    try {
      await dataService.deleteLog(deleteButton.dataset.deleteLog);
      await loadData();
    } catch (error) {
      showFeedback(feedback, `Catatan gagal dihapus: ${error.message}`);
    }
  }
});

async function loadData() {
  try {
    [pools, logs] = await Promise.all([dataService.getPools(), dataService.getLogs()]);
    renderPoolOptions();
    renderLogs();
  } catch (error) {
    rows.innerHTML = `<tr><td colspan="7" class="empty-cell">Data gagal dimuat: ${escapeHTML(error.message)}</td></tr>`;
    showFeedback(feedback, error.message);
  }
}

loadData();
