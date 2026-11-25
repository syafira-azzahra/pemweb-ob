# SiJaga Tambak

Frontend sistem monitoring kesehatan dan logistik pakan udang dan bandeng di Tambak Laut, Tarakan. Dibangun dengan HTML5, CSS modular, dan JavaScript ES modules tanpa framework frontend.

## Halaman dan struktur
- `login.html` — simulasi masuk dengan role Admin, Pemilik Tambak, dan Penjaga Tambak.
- `index.html` — dashboard ringkasan dan grafik Chart.js pemberian/sisa pakan 7 hari.
- `kolam.html` — data kolam, pengajuan, dan persetujuan Admin.
- `pencatatan.html` — catatan pakan, validasi, serta pilihan tambah kolam kontekstual.
- `berita.html` — berita akuakultur, cuaca Open-Meteo, dan pengumuman Admin.
- `assets/logo.png` — logo resmi aplikasi.
- `js/config.js`, `js/services/`, `js/ui/`, `js/pages/` — konfigurasi, API/data service, helper DOM/akses, dan controller setiap halaman.
- `css/` — tokens, layout, komponen, dan gaya halaman.

## Menjalankan
1. Letakkan proyek dalam document root Laragon, misalnya `D:\Semester5\laragon\www\pemweb-obe`.
2. Mulai Laragon, kemudian buka `http://localhost/pemweb-obe/login.html`.
3. Pilih role lalu gunakan **Masuk sebagai Demo** untuk masuk tanpa kredensial.

Mode demo menyimpan role, catatan, kolam, pengajuan, dan pengumuman di `localStorage` browser. Simulasi login **bukan autentikasi/otorisasi produksi**. Proteksi role di frontend hanya untuk demonstrasi UI; aplikasi produksi wajib mengautentikasi dan memeriksa hak akses di backend PHP pada setiap permintaan.

### Hak akses simulasi
- **Admin:** kelola master kolam, terima/tolak pengajuan kolam, CRUD pengumuman, dan kelola log.
- **Pemilik Tambak:** lihat analitik/laporan, ajukan kolam, dan membaca pengumuman.
- **Penjaga Tambak:** pantau kolam, input pakan, dan ajukan kolam baru melalui modal serta pintasan WhatsApp.

Pada dropdown **Kategori Kolam** di form pencatatan, opsi paling bawah **+ Tambah Kolam Baru...** membuka form CRUD langsung untuk Admin/Pemilik, atau form pengajuan dan pesan WhatsApp untuk Penjaga.

## API dan layanan publik
`apiEnabled` pada `js/config.js` default `false`. Ketika endpoint backend siap, ubah ke `true` dan sesuaikan kontraknya:
- `GET/POST/PUT/DELETE /api/pools.php`
- `GET/POST/PUT/DELETE /api/logs.php`
- `GET/POST/PUT /api/pool-requests.php`

Body CRUD memakai JSON berisi `name`, `commodity`, `poolId`, `date`, `feedGiven`, `feedLeft`, atau `status` sesuai resource. Backend PHP pada proyek saat ini belum menyediakan endpoint pools/logs/requests CRUD tersebut; `api/logs.php` yang tersedia hanya membaca data dan skema backend perlu diselaraskan. Jangan aktifkan `apiEnabled` sebelum endpoint sesuai kontrak tersedia.

Halaman berita mengambil RSS Google News lewat rss2json dengan cadangan ANTARA Ekonomi, serta cuaca dari Open-Meteo untuk koordinat pesisir Tarakan. Layanan publik memerlukan koneksi internet; bila RSS utama tidak tersedia, halaman memberi tahu pengguna dan mencoba feed cadangan. Bila semua sumber gagal, status kesalahan dan tombol coba kembali tersedia. Pengumuman Admin saat ini khusus mode demo (`localStorage`).

## Backend (opsional)
Backend memakai PHP 8.4, Composer, dan Laragon. Salin `.env.example` menjadi `.env`, sesuaikan database, jalankan `composer install`, lalu mulai Laragon. File `.env` tidak boleh dimasukkan ke repository/arsip publik.
