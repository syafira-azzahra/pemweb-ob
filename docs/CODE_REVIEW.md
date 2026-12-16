# Laporan Code Review & Perbaikan Issue Prioritas — SiJaga Tambak

**Proyek:** SiJaga Tambak  
**Reviewer / Pengembang:** Syafira Az-Zahra (24400304013)  
**Target Review:** Modul Autentikasi, Otorisasi Peran & Perlindungan CSRF (`src/AuthHelper.php`, `api/auth.php`, `js/access.js`)

## 1. Catatan Hasil Code Review (3 Poin Actionable)
1. **[Otorisasi Sisi Server — Pembatasan Peran `demo`]:** Pembatasan akses tulis untuk peran `demo` tidak cukup hanya menyembunyikan tombol di antarmuka HTML/JS, melainkan wajib ditegakkan pada setiap endpoint metode tulis (`POST`, `PUT`, `DELETE`) menggunakan `blockDemoWrite()` di `src/AuthHelper.php`.
2. **[Keamanan Sesi & CSRF]:** Parameter cookie sesi telah dikonfigurasi menggunakan `httponly = true` dan `samesite = Lax`, serta validasi header `X-CSRF-Token` menggunakan `hash_equals()` untuk mencegah serangan *Cross-Site Request Forgery*.
3. **[Sinkronisasi Cache Aset Frontend]:** Pembaruan logika penguncian tombol dinamis pada `js/access.js` perlu diikuti pembaruan parameter versi (`?v=...`) pada tag `<script>` HTML agar browser perangkat seluler maupun desktop langsung memuat versi terbaru.

## 2. Tindak Lanjut Perbaikan Issue Prioritas
- **Issue #1 (Penguncian Mode Demo & Cache Skrip):** Telah diperbaiki melalui penambahan `MutationObserver` pada `js/access.js`, penegakan `blockDemoWrite()` dengan respons `HTTP 403` pada `src/AuthHelper.php`, serta pembaruan versi skrip pada berkas HTML.
- **Bukti Tangkapan Layar:** `screenshots/code-review.png`