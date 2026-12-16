# Definition of Done (DoD) — SiJaga Tambak

**Proyek:** SiJaga Tambak (Sistem Monitoring Kesehatan Kolam Udang & Bandeng)  
**Pengembang:** Syafira Az-Zahra (24400304013)  
**Versi Rilis:** `v1.0.0-rc1`

Sebuah fitur maupun rilis aplikasi **SiJaga Tambak** dinyatakan **selesai (Done)** apabila telah memenuhi seluruh kriteria berikut:

## 1. Fungsionalitas & Integrasi Sistem
- [x] Seluruh fitur utama berjalan sesuai spesifikasi kebutuhan (Autentikasi pengguna, Dashboard ringkasan kolam, Manajemen Kolam `pools`, Catatan Pakan Harian `logs`, Pengajuan Kolam `pool_requests`, Pengumuman `announcements`, dan Informasi Cuaca Pesisir Tarakan).
- [x] Pembagian hak akses berbasis peran (*Role-Based Access Control*) berfungsi konsisten untuk 4 peran: **Admin**, **Pemilik Tambak (`owner`)**, **Penjaga Tambak (`keeper`)**, dan **Pengunjung Demo (`demo` — mode lihat saja)**.
- [x] Antarmuka responsif dan dapat digunakan dengan baik pada layar desktop maupun perangkat seluler (lebar minimal `320 px`).

## 2. Keamanan & Validasi (*Secure Coding*)
- [x] Kata sandi pengguna disimpan dalam bentuk hash yang aman menggunakan `password_hash()` dan diverifikasi dengan `password_verify()`.
- [x] Seluruh operasi basis data menggunakan **PDO Prepared Statements** untuk mencegah *SQL Injection*.
- [x] Setiap permintaan pengubahan data (`POST`, `PUT`, `DELETE`) dilindungi validasi token **CSRF** (`X-CSRF-Token` dengan `hash_equals()`) dan pemeriksaan sesi aktif di sisi server (`AuthHelper.php`).
- [x] Peran `demo` terkunci penuh (*read-only*) baik pada tampilan antarmuka (`access.js`) maupun endpoint API (`blockDemoWrite()`).
- [x] Pesan kesalahan produksi tidak membocorkan informasi sensitif server maupun struktur basis data.

## 3. Pengujian & Audit Kualitas
- [x] Minimal 12 skenario pengujian fungsional, negatif, hak akses, data kosong, kegagalan layanan, dan responsivitas (`TC-01` s.d. `TC-12`) telah dijalankan dan berstatus **LULUS**.
- [x] Pemeriksaan kualitas menggunakan **Chrome DevTools Lighthouse** (aksesibilitas & kinerja) telah dilakukan disertai bukti perbaikan sebelum–sesudah.
- [x] *Code review* berbasis checklist telah dilakukan dan temuan prioritas telah diperbaiki.

## 4. Deployment & Kesiapan Demo (*Fallback*)
- [x] Aplikasi berhasil dipublikasikan ke lingkungan produksi (InfinityFree) dan dapat diakses melalui URL publik.
- [x] Pengujian regresi memastikan aplikasi berjalan konsisten antara lingkungan produksi dan lingkungan lokal (**Laragon 5 + PHP 8.4**).
- [x] Tersedia salinan proyek lokal beserta cadangan basis data (`.sql`) sebagai *fallback* apabila koneksi internet terganggu saat demonstrasi.

## 5. Dokumentasi & Manajemen Versi Git
- [x] Berkas `README.md` (13 bagian wajib), ERD/skema basis data, Dokumentasi API aktual, *User Guide*, laporan pengujian & keamanan, serta *AI Usage Log* telah lengkap di repositori.
- [x] Seluruh perubahan telah tersimpan rapi di repositori GitHub dan ditandai dengan tag rilis `v1.0.0-rc1`.