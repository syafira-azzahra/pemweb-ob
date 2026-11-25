const API_URL = 'api/logs.php';

// READ + FILTER
export async function fetchLogs(kolamId = '') {
    const url = kolamId ? `${API_URL}?kolam_id=${encodeURIComponent(kolamId)}` : API_URL;
    const res = await fetch(url);
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message || 'Gagal memuat data');
    return json.data;
}

// CREATE & UPDATE
export async function saveLog(payload, editId = null) {
    const url = editId ? `${API_URL}?id=${encodeURIComponent(editId)}` : API_URL;
    const method = editId ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message || 'Gagal menyimpan data');
    return json.data;
}

// DELETE
export async function deleteLog(id) {
    if (!confirm('Yakin ingin menghapus catatan pakan ini?')) return false;
    const res = await fetch(`${API_URL}?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' }
    });
    if (res.status === 204) return true;
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error?.message || 'Gagal menghapus data');
}

// Ekspor sebagai objek dataService agar terbaca oleh dashboard.js
export const dataService = {
    fetchLogs,
    saveLog,
    deleteLog
};