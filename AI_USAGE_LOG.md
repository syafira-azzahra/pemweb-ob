# AI Usage Log — Pengembangan Proyek SiJaga Tambak

**Nama / NPM:** Syafira Az-Zahra / 24400304013  
**Mata Kuliah:** Pemrograman Web (`26TJ453127`) — Pertemuan 14 & 15  
**Perangkat AI yang Digunakan:** Gemini

---

## 1. Tujuan Penggunaan AI
AI digunakan secara etis sebagai asisten diskusi teknis dan penyusunan draf struktur dokumentasi, bukan untuk menggantikan pemahaman maupun pengujian mandiri oleh mahasiswa.

## 2. Rincian Aktivitas, Bagian yang Dibantu, dan Verifikasi Mahasiswa

| Tanggal / Tahap | Bagian Proyek yang Dibantu | Bentuk Bantuan AI | Cara Verifikasi & Pengujian Mandiri |
| :--- | :--- | :--- | :--- |
| **Pertemuan 13 (Security Hardening)** | Perlindungan CSRF, konfigurasi cookie sesi aman, dan validasi input API (`src/AuthHelper.php`) | Memberikan referensi pola validasi token CSRF menggunakan `hash_equals()` serta pengaturan atribut cookie `httponly` dan `samesite=Lax`. | Diuji langsung menggunakan Chrome DevTools Network dengan mengirimkan request `POST` tanpa header `X-CSRF-Token` dan memverifikasi bahwa server merespons `HTTP 403 Forbidden`. |
| **Pertemuan 14 (QA & Publikasi)** | Penyusunan kerangka rencana pengujian berbasis risiko (`TC-01` s.d. `TC-12`) & struktur laporan QA (`docs/TUGAS_14_QA_PUBLIKASI.md`) | Membantu menyusun format tabel 12 skenario uji (normal, input salah, akses tanpa izin, data kosong, gangguan layanan, dan responsivitas `320 px`). | Menjalankan seluruh 12 skenario secara manual di Laragon 5 maupun URL produksi InfinityFree, memeriksa kode status HTTP pada Network tab, serta melakukan audit Lighthouse sebelum–sesudah. |
| **Pertemuan 15 (Mode Demo & Finalisasi)** | Penguncian antarmuka *read-only* Mode Demo (`js/access.js` & `blockDemoWrite()` di `src/AuthHelper.php`) | Membantu merancang penguncian elemen dinamis menggunakan `MutationObserver` serta pembatasan metode tulis di sisi backend untuk sesi peran `demo`. | Diuji melalui desktop dan perangkat seluler (termasuk pembersihan cache browser) untuk memastikan tombol tambah/edit/hapus terkunci di UI dan ditolak server dengan status `403`. |
| **Pertemuan 15 (Dokumentasi Final)** | Penyusunan draf `README.md` (13 bagian), `USER_GUIDE.md`, `CODE_REVIEW.md`, dan pemetaan konsep framework modern | Membantu merapikan struktur penulisan Markdown agar selaras dengan rubrik Modul 15. | Memeriksa kembali kesesuaian setiap endpoint API, nama tabel database, akun demo, serta langkah instalasi lokal Laragon 5 agar 100% akurat sesuai kode aktual proyek. |

## 3. Pernyataan Tanggung Jawab Akademik
Seluruh kode sumber, konfigurasi basis data, tangkapan layar pengujian, serta penyajian demonstrasi proyek **SiJaga Tambak** telah dipahami, diintegrasikan, dan diuji secara mandiri oleh penulis.