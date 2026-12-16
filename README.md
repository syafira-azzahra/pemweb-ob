# SiJaga Tambak — Sistem Monitoring Kesehatan Kolam Udang & Bandeng

**URL Aplikasi Live (Produksi):** `(https://sijagatambak.infinityfreeapp.com/login.html)`  
**Versi Rilis:** `v1.0.0-rc1`  
**Mata Kuliah:** Pemrograman Web (`26TJ453127`) — Semester 5, Teknik Komputer, Universitas Borneo Tarakan

---

## 1. Nama dan Tujuan Aplikasi
**SiJaga Tambak** adalah aplikasi web *full-stack* berbasis peran (*Role-Based Access Control*) untuk memantau kondisi operasional kolam budidaya udang vaname dan ikan bandeng. Aplikasi ini bertujuan membantu pembudidaya mendeteksi potensi penurunan nafsu makan atau gangguan kesehatan komoditas sejak dini melalui pencatatan pakan harian yang terstruktur dan transparan.

## 2. Masalah dan Pengguna Sasaran
* **Permasalahan:** Pencatatan pemberian pakan dan pemantauan status kolam tambak tradisional di wilayah pesisir (seperti Tarakan) umumnya masih dilakukan secara terpisah atau manual sehingga riwayat konsumsi pakan sulit ditelusuri oleh pemilik tambak saat terjadi gejala penyakit.
* **Pengguna Sasaran:**
  1. **Admin (`admin`):** Pengelola sistem yang mengatur seluruh data kolam, log pakan, pengajuan kolam, serta pengumuman tambak.
  2. **Pemilik Tambak (`owner`):** Pemilik usaha tambak yang memantau performa seluruh kolam, menyetujui pengajuan kolam baru, dan membuat pengumuman operasional.
  3. **Penjaga Tambak (`keeper`):** Petugas lapangan yang mencatat pemberian pakan harian dan kondisi kolam setiap hari.
  4. **Pengunjung Demo (`demo`):** Penguji/penilai yang ingin meninjau seluruh antarmuka dan data aplikasi secara langsung tanpa mengubah data (*read-only*).

## 3. Fitur Utama
* **Autentikasi & Otorisasi 4 Peran:** Login berbasis sesi PHP yang aman (`admin`, `owner`, `keeper`) serta akses satu klik **Mode Demo (Lihat Saja)** yang terkunci penuh di sisi antarmuka maupun server.
* **Dashboard Monitoring & Cuaca Pesisir:** Ringkasan jumlah kolam aktif, total konsumsi pakan, status operasional terkini, serta informasi cuaca pesisir Tarakan.
* **Manajemen Data Kolam (`CRUD Pools`):** Tambah, lihat, ubah status/kapasitas, dan hapus data kolam beserta komoditasnya.
* **Pencatatan Log Pakan Harian (`CRUD Logs`):** Pencatatan riwayat pemberian pakan per kolam lengkap dengan filter dan pembaruan data.
* **Pengajuan Kolam & Pengumuman (`Pool Requests & Announcements`):** Alur pengajuan pembukaan/perbaikan kolam dan papan pengumuman internal tambak.
* **Antarmuka Responsif & Tema Terang/Gelap:** Mendukung tampilan desktop hingga layar seluler `320 px` dengan tombol peralihan tema.

## 4. Arsitektur dan *Technology Stack*
* **Frontend:** HTML5 Semantik, CSS3 (Responsive Grid/Flexbox + Dark/Light Theme), JavaScript Native (ES Modules).
* **Backend:** PHP 8.4 (RESTful JSON API dengan arsitektur modular `api/` dan `src/`).
* **Basis Data:** MySQL / MariaDB dengan ekstensi **PDO** (*Prepared Statements*).
* **Lingkungan Pengembangan & Hosting:** Laragon 5 (Apache + PHP 8.4 + MySQL) untuk pengembangan lokal & *fallback*; InfinityFree untuk hosting produksi.

## 5. Persyaratan dan Instalasi Lokal (Laragon 5 + PHP 8.4)
### Prasyarat
* **Laragon 5** (dengan **PHP 8.4**, Apache, dan MySQL/MariaDB aktif).
* Browser modern (Google Chrome / Microsoft Edge) dan Git.

### Langkah Instalasi & Menjalankan Mode Lokal (*Fallback*)
1. Salin atau clone repositori ini ke direktori web server Laragon 5:
   ```bash
   git clone [https://github.com/syafira-azzahra/](https://github.com/syafira-azzahra/)<nama-repo-kamu>.git D:\Semester5\laragon\www\pemweb-obe