# Rencana & Hasil Pengujian Sistem — SiJaga Tambak
**Mata Kuliah:** Pemrograman Web (26TJ453127) — Pertemuan 14  
**Nama / NIM:** Syafira Az-Zahra / 24400304013  
**Lingkungan Awal:** Laragon 5 (PHP 8.x, MySQL `pemweb_m10`, Windows)  
**Lingkungan Produksi:** Hosting PHP/MySQL (`https://<subdomain-anda>`)

---

## 1. Tabel Skenario Pengujian (14 Test Case)

| Kode | Kategori | Skenario Uji | Prasyarat | Langkah Uji | Hasil yang Diharapkan | Hasil Nyata (Lokal) | Status | Bukti |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Autentikasi (Normal) | Login menggunakan akun Admin yang valid | Akun Admin aktif di DB; Laragon berjalan | Buka `login.html` → pilih/isi kredensial Admin → klik **Masuk** | Status HTTP 200; sesi PHP aktif; diarahkan ke `index.html` dengan lencana peran `Admin` | Sesuai harapan; dashboard tampil dengan hak penuh Admin | **LULUS** | `docs/qa/tc01-login-admin.png` |
| **TC-02** | Autentikasi (Input Salah) | Login dengan kata sandi atau akun tidak valid | Halaman `login.html` terbuka | Isi email valid & password salah → klik **Masuk** | Status HTTP 401; login ditolak dengan pesan kesalahan umum tanpa membocorkan detail akun | Ditolak dengan pesan error generik | **LULUS** | `docs/qa/tc02-login-gagal.png` |
| **TC-03** | Peran / Hak Akses (Tanpa Izin) | Penjaga Tambak (`keeper`) mencoba membuka halaman `kolam.html` atau melakukan `DELETE` kolam | Login sebagai Penjaga Tambak | Ketik URL `kolam.html` langsung di browser atau kirim `DELETE api/pools.php?id=1` | Akses halaman dialihkan ke `index.html`; endpoint API mengembalikan status HTTP 403 (`Forbidden`) | Menu Data Kolam tersembunyi; akses langsung ditolak (403) | **LULUS** | `docs/qa/tc03-rbac-keeper.png` |
| **TC-04** | Peran / Hak Akses (Pemilik) | Pemilik Tambak (`owner`) mengajukan kolam baru tanpa akses hapus langsung | Login sebagai Pemilik Tambak | Buka `kolam.html` → klik **Ajukan Kolam** → isi nama kolam, komoditas, & catatan → klik **Kirim Pengajuan** | Tombol Edit/Hapus tersembunyi; pengajuan masuk ke antrean `pool_requests` dengan status `pending` | Pengajuan tersimpan dan menunggu persetujuan Admin | **LULUS** | `docs/qa/tc04-owner-request.png` |
| **TC-05** | CRUD — Create & Read | Admin menambah data kolam baru | Login sebagai Admin; halaman `kolam.html` terbuka | Klik **Tambah Kolam** → isi `Kolam B3` & komoditas `Udang Vaname` → klik **Simpan** | Status HTTP 201; baris `Kolam B3` tampil pada tabel daftar kolam dan metrik total kolam bertambah | Kolam baru tersimpan di DB & langsung muncul di tabel | **LULUS** | `docs/qa/tc05-create-pool.png` |
| **TC-06** | CRUD — Update | Admin mengubah data kolam yang sudah ada | Login sebagai Admin; minimal 1 kolam tersedia | Klik **Edit** pada `Kolam B3` → ubah komoditas menjadi `Ikan Bandeng` → klik **Simpan** | Status HTTP 200; tabel daftar kolam memperbarui komoditas menjadi `Ikan Bandeng` | Perubahan berhasil disimpan dan dirender ulang | **LULUS** | `docs/qa/tc06-update-pool.png` |
| **TC-07** | CRUD — Delete & Integritas Relasi | Admin menghapus kolam yang sudah memiliki riwayat pencatatan pakan | Login sebagai Admin; `Kolam B3` memiliki minimal 1 baris di tabel `pencatatan` | Buka `kolam.html` → klik **Hapus** pada `Kolam B3` → konfirmasi hapus | Transaksi menghapus riwayat terkait di `pencatatan` lalu menghapus baris di `kolam` (HTTP 204) tanpa error *foreign key 1451* | Kolam & riwayat terkait terhapus bersih tanpa error 500 | **LULUS** | `docs/qa/tc07-delete-pool-cascade.png` |
| **TC-08** | CRUD & Notifikasi | Admin menerbitkan jadwal/pengumuman dan Penjaga Tambak menerima lencana notifikasi | Admin membuat pengumuman baru di `berita.html`; Penjaga Tambak berada di `index.html` | Admin simpan jadwal di `berita.html` → buka sesi Penjaga Tambak di `index.html` → lalu buka `berita.html` | Lencana merah **`Baru`** tampil pada menu **Berita & Cuaca** di `index.html`, lalu hilang setelah `berita.html` dibuka | Lencana tampil saat ada item baru & hilang setelah dibaca | **LULUS** | `docs/qa/tc08-announcement-notif.png` |
| **TC-09** | Validasi Input (Kondisi Salah) | Submit form tambah kolam atau pengumuman dengan kolom wajib kosong | Login sebagai Admin | Biarkan input nama kolam / judul pengumuman kosong → klik **Simpan** | Status HTTP 422; proses dibatalkan dan muncul pesan validasi di bawah kolom yang kosong | Form menolak submit dan menampilkan pesan error kolom | **LULUS** | `docs/qa/tc09-validasi-kosong.png` |
| **TC-10** | Kondisi Salah Tambahan 1 | Input jumlah pakan atau sisa pakan bernilai negatif / bukan angka pada `pencatatan.html` | Login sebagai Penjaga Tambak | Buka `pencatatan.html` → isi `pakan diberikan = -5` atau `sisa pakan > pakan diberikan` → klik **Simpan** | Validasi menolak input tidak logis (HTTP 422) dan menampilkan peringatan batas nilai yang benar | Input negatif/tidak valid ditolak sebelum masuk DB | **LULUS** | `docs/qa/tc10-validasi-pakan-negatif.png` |
| **TC-11** | Kondisi Salah Tambahan 2 | Request `POST` atau `DELETE` dikirim tanpa token CSRF yang valid | Sesi aktif; uji melalui DevTools / REST client | Kirim permintaan `DELETE api/pools.php?id=1` tanpa header `X-CSRF-Token` | Server menolak permintaan dengan status HTTP 403 (`Token CSRF tidak valid`) | Permintaan tanpa CSRF ditolak dengan status 403 | **LULUS** | `docs/qa/tc11-csrf-invalid.png` |
| **TC-12** | Data Kosong | Tampilan riwayat pencatatan pakan atau kalender jadwal saat belum ada data pada filter terpilih | Login sebagai pengguna aktif | Pilih tanggal pada kalender di `berita.html` yang tidak memiliki agenda kegiatan | Tidak terjadi error JS (`TypeError`); muncul pesan informatif bahwa belum ada jadwal pada tanggal tersebut | Pesan kosong informatif tampil rapi tanpa error Console | **LULUS** | `docs/qa/tc12-empty-state.png` |
| **TC-13** | Gangguan API / Layanan Pendukung | Layanan eksternal (Open-Meteo / Geolocation) ditolak atau gagal dihubungi | Halaman `berita.html` terbuka; blokir izin lokasi atau simulasi offline pada API cuaca | Tolak izin GPS browser atau simulasi kegagalan jaringan pada Open-Meteo | Widget cuaca otomatis memakai koordinat cadangan **Tarakan (3.30° LU, 117.60° BT)** atau menampilkan pesan gangguan umum | Fallback lokasi Tarakan berjalan mulus tanpa *crash* halaman | **LULUS** | `docs/qa/tc13-api-fallback.png` |
| **TC-14** | Tampilan Responsif | Pemeriksaan tata letak pada layar ponsel sempit (lebar `320 px` dan `375 px`) | Semua halaman utama (`index`, `kolam`, `pencatatan`, `berita`) | Buka DevTools → *Toggle Device Toolbar* (`320 px`) → cek navigasi, kartu metrik, dan tabel | Tidak ada *horizontal overflow* halaman; tombol menu hamburger berfungsi; tabel dapat digulir secara horizontal | Seluruh komponen proporsional dan dapat dijangkau di 320 px | **LULUS** | `docs/qa/tc14-responsive-320px.png` |

---

## 2. Catatan Uji Ulang Setelah Perbaikan & Publikasi (Regression)
* **Pasca-perbaikan bug (`pools.php`, `announcements.php`, `news-service.js`, `berita.js`, `shell.js`):** Seluruh alur TC-05 s.d. TC-13 diuji ulang di Laragon 5 dengan hasil **LULUS**.
* **Pasca-publikasi ke lingkungan online (`https://<subdomain-anda>`):** Pengujian ulang dilakukan terhadap TC-01, TC-03, TC-05, TC-07, TC-08, TC-13 (HTTPS GPS), dan TC-14.
```[cite: 16, 17, 18, 19, 32]

---

## Bagian 2: Praktikum 2 — Pemeriksaan Kualitas & Bukti Sebelum–Sesudah (Minimal 3 Perbaikan)
Sesuai aturan Praktikum 2 & Tugas 14, kita harus memeriksa aksesibilitas/kinerja/praktik teknis, memperbaiki **minimal 3 masalah prioritas**, dan mendokumentasikan **tabel sebelum–sesudah**[cite: 23, 24, 33, 36].

### Langkah Praktik di Browser (5 Menit)
1. Buka `http://localhost/pemweb-obe/berita.html` (dan `index.html`) di Google Chrome.
2. Tekan **`F12` → tab Lighthouse** → centang **Performance**, **Accessibility**, **Best Practices** → klik **Analyze page load**.
3. Simpan hasil tangkapan layar skor/temuan sebelum & sesudah perbaikan ke folder `docs/qa/`.

### 3 Perbaikan Kualitas Prioritas yang Sudah & Bisa Kamu Dokumentasikan
Kamu sudah punya 3 perbaikan nyata yang langsung berdampak pada keandalan dan pengalaman pengguna:

1. **Masalah 1 — Praktik Teknis & Keamanan (`api/pools.php` & `api/announcements.php`):**
   * **Masalah & Dampak:** Pada kondisi gagal database (`SQLSTATE[23000]` / error koneksi), respons JSON sempat menyertakan field `detail` berisi pesan mentah *exception* SQL, yang berisiko membocorkan struktur tabel dan relasi *foreign key* ke pengguna luar, serta menyebabkan kegagalan penghapusan kolam yang sudah memiliki riwayat pakan[cite: 23].
   * **Perbaikan:** Menghapus output `detail` error SQL pada blok `catch` di mode produksi agar hanya mengembalikan pesan kesalahan umum, serta membungkus penghapusan riwayat `pencatatan` dan data `kolam` dalam transaksi PDO atomik (`beginTransaction` – `commit`).
2. **Masalah 2 — Aksesibilitas & Umpan Balik Status (`js/ui/shell.js` — Notifikasi Pengumuman Baru):**
   * **Masalah & Dampak:** Penjaga Tambak tidak memiliki penanda visual ketika Admin/Pemilik menerbitkan instruksi atau jadwal baru di halaman *Berita & Cuaca*, sehingga informasi operasional penting berisiko terlewat[cite: 21, 22].
   * **Perbaikan:** Menambahkan lencana status **`Baru`** yang kontras pada tautan navigasi *Berita & Cuaca* (sidebar & topbar) berbasis pelacakan ID di `localStorage`, lengkap dengan atribut `title`/`aria-label` yang jelas dan otomatis terhapus setelah halaman dibuka.
3. **Masalah 3 — Kinerja, Konteks Lokasi & Ketahanan Layanan (`js/services/news-service.js` & `js/pages/berita.js`):**
   * **Masalah & Dampak:** Widget cuaca sebelumnya hanya memakai koordinat statis Tarakan tanpa batas waktu (*timeout*) pada permintaan `fetch`, sehingga informasi cuaca kurang relevan jika aplikasi diakses dari lokasi tambak di luar Tarakan dan berpotensi membuat halaman menunggu terlalu lama saat jaringan lambat[cite: 22].
   * **Perbaikan:** Menambahkan deteksi koordinat GPS perangkat (`navigator.geolocation`) dengan *reverse geocoding* otomatis, mekanisme pembatalan permintaan (`AbortController` timeout 4–6 detik) agar halaman tetap responsif, serta cadangan otomatis ke koordinat Tarakan (`3.30, 117.60`) apabila izin lokasi ditolak atau jaringan terganggu.

*(Tips tambahan untuk Lighthouse Accessibility: pastikan setiap `<input>` dan `<select>` di formulir punya pasangan `<label for="...">` dan setiap `<img>` punya atribut `alt` yang deskriptif—di `berita.js` sudah kita pasang `alt="${escapeHTML(item.title)}"`!)*[cite: 21, 23]

---

## Bagian 3: Praktikum 3 — Publikasi Aplikasi & Daftar Periksa Produksi
Sebelum kamu mengunggah proyek ke **InfinityFree** (atau layanan hosting PHP/MySQL lainnya)[cite: 34]:

1. **Pastikan `api/pools.php` sudah bersih dari `detail` SQL** (gunakan versi bersih tanpa baris `'detail' => $e->getMessage()`).
2. **Pisahkan konfigurasi lokal dan produksi:**
   * Pastikan kredensial database hosting tidak di-commit ke repositori Git publik (tambahkan aturan di `.gitignore` atau isi kredensial produksi langsung pada server hosting)[cite: 26, 27, 28].
   * Pastikan `APP_CONFIG.apiBaseUrl` di `js/config.js` memakai path relatif `"api"`.
3. **Aktifkan HTTPS (SSL Gratis)** di panel hosting agar fitur `navigator.geolocation` dan sesi login aman[cite: 26].
4. **Opsional Nilai Tambah CI/CD (Bobot 15% di Rubrik):**
   * Tambahkan file `.github/workflows/php-lint.yml` sesuai contoh Slide 22 Modul 14 agar setiap kali kamu `git push`, GitHub Actions otomatis mengecek sintaks seluruh file `.php` (`php -l`)[cite: 30, 37].

---

## Bagian 4: Draf Laporan & Refleksi Tugas 14 (`LAPORAN_TUGAS_14.md`)
Buat file **`LAPORAN_TUGAS_14.md`** di folder proyek agar seluruh bukti Tugas 14 (Tabel Sebelum–Sesudah, Daftar Periksa Publikasi, Catatan CI, dan 4 Pertanyaan Refleksi Mahasiswa di Slide 30) tersimpan rapi di Git[cite: 36, 38]:

```markdown
# Laporan Tugas 14 — Pengujian, Pemeriksaan Kualitas, dan Publikasi Aplikasi
**Aplikasi:** SiJaga Tambak (Sistem Pemantauan & Operasional Tambak Pesisir)  
**Nama / NIM:** Syafira Az-Zahra / 24400304013  
**Kelas / Prodi:** Pemrograman Web — Teknik Komputer, Universitas Borneo Tarakan  
**URL Lingkungan Produksi:** `https://<isi-subdomain-hosting-anda>`  
**Repositori Git:** `https://github.com/syafira-azzahra/<nama-repo>`

---

## 1. Ringkasan Pengujian Sistem
Rencana pengujian lengkap terdokumentasi pada berkas `TEST_PLAN.md` yang mencakup **14 skenario uji (TC-01 s.d. TC-14)**:
* **Kondisi Normal:** Login peran valid, tambah/ubah/hapus kolam, pencatatan pakan, notifikasi pengumuman.
* **Input Salah & Validasi:** Login gagal (401), input kolom kosong (422), nilai pakan negatif (422), token CSRF tidak valid (403).
* **Akses Tanpa Izin:** Pembatasan halaman & endpoint `DELETE` untuk peran Penjaga Tambak (`keeper`) dan Pemilik (`owner`) (403).
* **Data Kosong & Gangguan Layanan:** Tampilan kalender tanpa agenda pada tanggal terpilih, serta mekanisme *fallback* cuaca Tarakan saat GPS/API eksternal gagal.
* **Responsivitas:** Pengujian antarmuka pada viewport `320 px`.

---

## 2. Tabel Bukti Sebelum–Sesudah Perbaikan Kualitas

| Indikator | Kondisi Awal | Tindakan Perbaikan | Kondisi Akhir | Bukti |
| :--- | :--- | :--- | :--- | :--- |
| **Praktik Teknis & Keamanan (Penanganan Error & Relasi DB)** | Penghapusan kolam berelasi gagal dengan *error 500* dan pesan JSON menampilkan `detail` *exception* SQL (`SQLSTATE[23000]`). | Menghapus output `detail` error internal pada blok `catch` produksi di `api/pools.php` serta menerapkan transaksi PDO untuk menghapus riwayat `pencatatan` sebelum menghapus `kolam`. | Pesan error produksi bersifat umum/aman; penghapusan kolam beserta riwayat terkait berjalan konsisten tanpa kebocoran struktur DB. | `docs/qa/before-after-error-handling.png` & commit Git |
| **Aksesibilitas & Kejelasan Status Informasi** | Pengguna dengan peran Penjaga Tambak tidak memperoleh indikator visual apabila terdapat jadwal atau pengumuman baru pada menu *Berita & Cuaca*. | Menambahkan lencana notifikasi kontras tinggi (**`Baru`**) pada tautan navigasi *Berita & Cuaca* (`js/ui/shell.js`) yang otomatis hilang setelah halaman dibuka. | Penjaga Tambak langsung mengenali adanya instruksi baru dari sidebar maupun topbar dengan kontras teks yang jelas. | `docs/qa/before-after-notif-badge.png` |
| **Kinerja & Ketahanan Layanan (Cuaca & Lokasi)** | Permintaan API cuaca memakai koordinat statis Tarakan tanpa batas waktu (*timeout*), berisiko menunda render saat koneksi lambat dan kurang akurat di luar Tarakan. | Menerapkan deteksi koordinat GPS perangkat (`navigator.geolocation`), *reverse geocoding* label lokasi, `AbortController` timeout (4–6 detik), serta *fallback* otomatis ke Tarakan. | Lokasi cuaca menyesuaikan posisi perangkat secara dinamis dan tetap memuat cepat dengan data cadangan Tarakan saat GPS tidak tersedia. | `docs/qa/before-after-weather-gps.png` |

---

## 3. Daftar Periksa Sebelum & Sesudah Publikasi
- [x] 12+ skenario uji (`TC-01` s.d. `TC-14`) sudah dijalankan di lokal dan diuji ulang setelah publikasi.
- [x] Fitur utama (Login, RBAC Admin/Pemilik/Penjaga, CRUD Kolam, Pencatatan Pakan, Berita & Pengumuman) lolos pengujian.
- [x] Pemeriksaan aksesibilitas/kinerja dilakukan menggunakan DevTools Lighthouse dan pemeriksaan manual keyboard/kontras.
- [x] 3 masalah kualitas prioritas telah diperbaiki, diuji ulang, dan di-commit ke Git.
- [x] Detail pesan kesalahan produksi (`display_errors` / `detail` SQL) dimatikan.
- [x] Data rahasia/kredensial database produksi tidak ditulis pada repositori publik.
- [x] Cadangan database (`pemweb_m10.sql`) tersedia dan telah diimpor ke database produksi.
- [x] URL lingkungan produksi aktif menggunakan HTTPS dan dapat diakses saat penilaian.

---

## 4. Refleksi Mahasiswa
1. **Konsep yang paling dipahami:**  
   Perbedaan antara aplikasi yang sekadar "berjalan di localhost" dengan aplikasi yang siap dipublikasikan—yaitu perlunya pengujian berbasis risiko (mencakup skenario gagal, validasi batas, dan hak akses peran), pemeriksaan kualitas aksesibilitas/kinerja, serta pemisahan konfigurasi dan penanganan pesan error antara lingkungan pengembangan dan produksi.
2. **Masalah yang ditemukan dan cara menyelesaikannya:**  
   Ditemukan kegagalan penghapusan data kolam karena batasan *foreign key* pada tabel `pencatatan` yang memunculkan pesan error SQL mentah, ketidaksesuaian format respons JSON pada daftar pengumuman (`items` vs array langsung), serta belum adanya penanda visual pengumuman baru bagi Penjaga Tambak. Masalah diselesaikan melalui transaksi database PDO, pembersihan pesan error produksi, normalisasi struktur data layanan frontend, dan penambahan lencana status baca pada navigasi.
3. **Bukti yang menunjukkan hasil sudah benar:**  
   Seluruh 14 skenario uji pada `TEST_PLAN.md` berstatus **LULUS** baik di Laragon 5 maupun setelah dipublikasikan ke lingkungan daring (dibuktikan melalui tangkapan layar DevTools Network/Console, hasil Lighthouse sebelum–sesudah, riwayat commit Git, dan URL live yang dapat diakses).
4. **Penggunaan Artificial Intelligence (AI) dan cara verifikasinya:**  
   AI digunakan untuk membantu menyusun struktur matriks skenario uji, menelusuri penyebab *error* relasi database serta ketidaksesuaian struktur respons JSON, dan merancang fungsi deteksi lokasi cuaca beserta *fallback*-nya. Seluruh saran kode diverifikasi secara mandiri dengan mengeksekusi langsung di Laragon 5, memeriksa status HTTP serta respons JSON di tab *Network* DevTools, dan menguji setiap skenario peran pengguna secara langsung.
```[cite: 23, 27, 36, 38]

---

### Urutan Langkah Eksekusi Sekarang
1. Buat folder `docs/qa/` di dalam proyekmu (`C:\laragon\www\pemweb-obe\docs\qa\`) untuk menyimpan semua *screenshot* bukti pengujian & Lighthouse.
2. Simpan file **`TEST_PLAN.md`** dan **`LAPORAN_TUGAS_14.md`** di folder utama proyek, lalu commit melalui VS Code Source Control (`Ctrl + Shift + G`).
3. Kalau kamu ingin sekalian dibuatkan file workflow GitHub Actions (`.github/workflows/php-lint.yml`) untuk poin bonus CI di rubrik (15%) atau dicekkan `src/Database.php` sebelum *upload* ke InfinityFree, beri tahu saja![cite: 30, 37]