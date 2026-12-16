# Panduan Pengguna (User Guide) — SiJaga Tambak

**Aplikasi:** SiJaga Tambak (Sistem Monitoring Kesehatan Kolam Udang & Bandeng)  
**Versi:** `v1.0.0-rc1`

---

## 1. Akses Halaman Masuk (`login.html`)
1. Buka URL aplikasi produksi di browser (atau `http://localhost/pemweb-obe/login.html` untuk mode lokal).
2. Pilih salah satu cara masuk:
   * **Masuk dengan Akun Terdaftar:** Masukkan alamat email dan kata sandi (minimal 6 karakter), lalu klik **Masuk ke Dashboard**.
   * **Masuk sebagai Demo (Lihat Saja):** Klik tombol **Masuk sebagai Demo** untuk langsung meninjau seluruh halaman aplikasi tanpa akun (seluruh aksi tambah/ubah/hapus otomatis terkunci).
3. Gunakan tombol ikon mata di sisi kanan kolom kata sandi untuk menampilkan/menyembunyikan teks kata sandi.

---

## 2. Alur Penggunaan Berdasarkan Peran (*Role*)

### A. Peran Pengunjung Demo (`demo` — Mode Lihat Saja)
* **Tujuan:** Meninjau antarmuka, ringkasan kolam, catatan pakan, dan pengumuman tanpa mengubah data basis data.
* **Alur:**
  1. Setelah menekan **Masuk sebagai Demo**, pita informasi berwarna hijau akan tampil di bagian atas layar sebagai penanda mode *read-only*.
  2. Pengguna dapat berpindah antar-halaman (**Dashboard**, **Kolam**, **Log Pakan**, dan **Pengumuman**) serta mengubah tema **Terang / Gelap**.
  3. Seluruh tombol aksi (`Tambah`, `Edit`, `Hapus`, `Setujui`, `Tolak`) dinonaktifkan di antarmuka dan diblokir di server (`HTTP 403`).

### B. Peran Admin (`admin`)
* **Hak Akses:** Pengelolaan penuh terhadap seluruh data operasional tambak.
* **Alur:**
  1. **Dashboard (`index.html`):** Memantau total kolam aktif, status kesehatan komoditas, ringkasan pakan, dan informasi cuaca pesisir Tarakan.
  2. **Manajemen Kolam (`pools.html`):** Klik tombol tambah untuk mendaftarkan kolam baru (kode kolam, nama, komoditas udang/bandeng, luas, status), serta gunakan tombol ubah/hapus pada baris tabel untuk memperbarui kondisi kolam.
  3. **Log Pakan (`logs.html`):** Memantau riwayat pemberian pakan seluruh kolam, menambah catatan pakan, maupun mengoreksi data log.
  4. **Pengajuan & Pengumuman (`news.html`):** Menyetujui/menolak pengajuan kolam baru dan menerbitkan pengumuman operasional bagi penjaga tambak.

### C. Peran Pemilik Tambak (`owner`)
* **Hak Akses:** Pemantauan operasional, pengelolaan kolam, persetujuan pengajuan, dan penerbitan pengumuman.
* **Alur:**
  1. Memeriksa tren konsumsi pakan pada halaman **Dashboard** dan **Log Pakan** untuk mendeteksi dini penurunan nafsu makan ikan/udang.
  2. Menambah atau memperbarui data kolam pada halaman **Kolam**.
  3. Memproses pengajuan pembukaan/perbaikan kolam dan membuat pengumuman pada halaman **Pengumuman**.

### D. Peran Penjaga Tambak (`keeper`)
* **Hak Akses:** Pencatatan aktivitas lapangan harian dan pengajuan kebutuhan kolam.
* **Alur:**
  1. Membuka halaman **Log Pakan (`logs.html`)** setiap selesai pemberian pakan.
  2. Mengisi formulir catatan pakan harian (pilih kolam, jumlah pakan dalam kg, dan catatan kondisi air/nafsu makan) lalu menyimpannya.
  3. Mengajukan permohonan kolam baru atau perbaikan fasilitas melalui menu pengajuan kolam tanpa dapat menghapus data master kolam.

---

## 3. Keluar dari Sistem (*Logout*)
* Klik tombol **Keluar / Logout** pada bilah navigasi untuk menghapus sesi PHP aktif di server dan mengembalikan tampilan ke halaman `login.html`.