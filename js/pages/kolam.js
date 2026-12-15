import "../ui/shell.js";
import { dataService } from "../services/api-service.js";
import { clearFieldErrors, escapeHTML, setFieldError, showFeedback } from "../ui/dom.js";
import { getCurrentRole } from "../ui/access.js";

const form = document.querySelector("[data-pool-form]");
const dialog = document.querySelector("[data-pool-dialog]");
const feedback = document.querySelector("[data-pool-feedback]");
const rows = document.querySelector("[data-pool-rows]");
const search = document.querySelector("[data-pool-search]");
let pools = [];
let poolRequests = [];
let query = "";
const role = getCurrentRole();
const requestRows = document.querySelector("[data-pool-requests]");

const dateFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

function formatDate(value) {
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
}

function renderPools() {
  const filtered = pools.filter((pool) => `${pool.name} ${pool.commodity}`.toLowerCase().includes(query));
  document.querySelector("[data-pool-total]").textContent = pools.length;
  document.querySelector("[data-shrimp-count]").textContent = pools.filter((pool) => pool.commodity.toLowerCase().includes("udang")).length;
  document.querySelector("[data-milkfish-count]").textContent = pools.filter((pool) => pool.commodity.toLowerCase().includes("bandeng")).length;
  document.querySelector("[data-pool-count]").textContent = `${filtered.length} kolam`;
  renderRequests();

  if (!filtered.length) {
    rows.innerHTML = `<tr><td colspan="5" class="empty-cell">${pools.length ? "Kolam tidak ditemukan." : "Belum ada data kolam. Tambahkan kolam untuk memulai."}</td></tr>`;
    return;
  }

  rows.innerHTML = filtered.map((pool) => `
    <tr>
      <td><strong>${escapeHTML(pool.name)}</strong></td>
      <td>${escapeHTML(pool.commodity)}</td>
      <td>${formatDate(pool.createdAt)}</td>
      <td><span class="status status-optimal">Aktif</span></td>
      <td>${
        role === "admin"
          ? `<div class="action-btn-group">
               <button class="action-chip action-chip-edit" type="button" data-edit-pool="${escapeHTML(pool.id)}"><i class="ph-duotone ph-pencil-simple"></i> Edit</button>
               <button class="action-chip action-chip-danger" type="button" data-delete-pool="${escapeHTML(pool.id)}"><i class="ph-duotone ph-trash"></i> Hapus</button>
             </div>`
          : "—"
      }</td>
    </tr>
  `).join("");
}

function renderRequests() {
  if (!requestRows) return;
  const pending = poolRequests.filter((item) => item.status === "Menunggu persetujuan");
  if (!pending.length) {
    requestRows.innerHTML = '<tr><td colspan="6" class="empty-cell">Tidak ada pengajuan yang menunggu persetujuan.</td></tr>';
    return;
  }

  requestRows.innerHTML = pending.map((item) => `
    <tr>
      <td><strong>${escapeHTML(item.name)}</strong></td>
      <td>${escapeHTML(item.commodity)}</td>
      <td>${escapeHTML(item.requesterRole || item.requester || "Pengguna")}</td>
      <td>${escapeHTML(item.note || "—")}</td>
      <td><span class="status status-waspada">${escapeHTML(item.status)}</span></td>
      <td>
        <div class="action-btn-group">
          <button class="action-chip action-chip-edit" type="button" data-review-request="${escapeHTML(item.id)}" data-review-status="Disetujui"><i class="ph-bold ph-check"></i> Setujui</button>
          <button class="action-chip action-chip-danger" type="button" data-review-request="${escapeHTML(item.id)}" data-review-status="Ditolak"><i class="ph-bold ph-x"></i> Tolak</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function openForm(pool) {
  form.reset();
  clearFieldErrors(form);
  feedback.textContent = "";
  form.elements.namedItem("id").value = pool?.id ?? "";
  form.elements.namedItem("name").value = pool?.name ?? "";
  form.elements.namedItem("commodity").value = pool?.commodity ?? "";
  const isOwnerRequest = role === "owner" && !pool;
  document.querySelector("#pool-dialog-title").textContent = pool ? "Edit Kolam" : isOwnerRequest ? "Ajukan Kolam Baru" : "Tambah Kolam";
  document.querySelector("[data-pool-submit]").textContent = isOwnerRequest ? "Kirim Pengajuan" : "Simpan Kolam";
  document.querySelector("[data-request-required]").hidden = !isOwnerRequest;
  form.elements.namedItem("note").required = isOwnerRequest;
  document.querySelector("[data-pool-page-subtitle]").textContent = isOwnerRequest ? "Ajukan kolam baru untuk ditinjau Admin sebelum digunakan." : "Kelola informasi kolam budidaya udang dan bandeng.";
  dialog.showModal();
  form.elements.namedItem("name").focus();
}

document.querySelector("[data-open-pool-form]").addEventListener("click", () => openForm(null));
document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => dialog.close()));
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
search.addEventListener("input", () => { query = search.value.trim().toLowerCase(); renderPools(); });

rows.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-pool]");
  const deleteButton = event.target.closest("[data-delete-pool]");
  if (editButton) {
    const pool = pools.find((item) => String(item.id) === editButton.dataset.editPool);
    if (pool) openForm(pool);
  }
  if (deleteButton) {
    const pool = pools.find((item) => String(item.id) === deleteButton.dataset.deletePool);
    if (!pool || !window.confirm(`Hapus ${pool.name}? Riwayat pakan untuk kolam ini juga akan dihapus pada mode demo.`)) return;
    try {
      await dataService.deletePool(pool.id);
      await loadPools();
    } catch (error) {
      window.alert(`Kolam gagal dihapus: ${error.message}`);
    }
  }
});

requestRows?.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-review-request]");
  if (!button) return;
  try {
    await dataService.reviewPoolRequest(button.dataset.reviewRequest, button.dataset.reviewStatus);
    await loadPools();
  } catch (error) {
    window.alert(`Pengajuan gagal ditinjau: ${error.message}`);
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrors(form);
  feedback.textContent = "";
  const name = form.elements.namedItem("name").value.trim();
  const commodity = form.elements.namedItem("commodity").value;
  const note = form.elements.namedItem("note").value.trim();
  const id = form.elements.namedItem("id").value;
  let valid = true;
  if (!name) { setFieldError(form, "name", "Nama kolam wajib diisi."); valid = false; }
  if (!commodity) { setFieldError(form, "commodity", "Pilih komoditas kolam."); valid = false; }
  if (role === "owner" && !id && !note) { setFieldError(form, "note", "Tambahkan catatan singkat untuk Admin."); valid = false; }
  if (!valid) return;
  try {
    if (id) await dataService.updatePool(id, { name, commodity });
    else if (role === "owner") await dataService.createPoolRequest({ name, commodity, note, requester: localStorage.getItem("sijaga-user-name") || "Pemilik Tambak", requesterRole: "Pemilik Tambak" });
    else await dataService.createPool({ name, commodity });
    dialog.close();
    await loadPools();
  } catch (error) {
    showFeedback(feedback, error.message);
  }
});

async function loadPools() {
  try {
    [pools, poolRequests] = await Promise.all([
      dataService.getPools(),
      role === "admin" ? dataService.getPoolRequests() : Promise.resolve([])
    ]);
    document.querySelector("[data-pool-button-label]").textContent = role === "owner" ? "Ajukan Kolam" : "Tambah Kolam";
    renderPools();
  } catch (error) {
    rows.innerHTML = `<tr><td colspan="5" class="empty-cell">Data kolam gagal dimuat: ${escapeHTML(error.message)}</td></tr>`;
  }
}

loadPools();