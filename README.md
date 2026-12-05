# Sales Insight · Scandia Botani

Aplikasi monitoring penjualan dan aktivitas sales untuk **SCANDIA Botani**.
Dibangun di atas Google Spreadsheet (sumber data), Google Apps Script (back end), dan GitHub Pages (front end).

**Demo / aplikasi:** https://scandiabotanisquarebogor-hue.github.io/sales-insight/

---

## Dua aplikasi dalam satu repositori

| Aplikasi | Alamat | Untuk | Isi |
|---|---|---|---|
| **Dashboard Monitoring** | `/` (root) | Admin dan Sales | Dashboard omset, Pesanan (SPO), Riwayat, Produk, Customer, Peringkat Sales, tren |
| **Aktivitas Sales** | `/kunjungan/` | Sales lapangan dan Admin | Database alamat, Masukan Alamat (kunjungan), Hasil, Peta Aktivitas Sales |

Kedua aplikasi memakai akun yang sama. Halaman Aktivitas Sales hanya bisa dibuka setelah masuk di Dashboard Monitoring.

---

## Struktur repositori

```
sales-insight/
├── index.html              Dashboard Monitoring (halaman utama, GitHub Pages)
├── manifest.webmanifest    Pengaturan aplikasi (PWA) agar bisa dipasang di HP
├── sw.js                   Service worker (PWA)
├── config.js               Alamat API Apps Script (URL /exec)
├── icon-192.png            Ikon aplikasi
├── icon-512.png
├── icon-maskable-512.png
├── apple-touch-icon.png
├── kunjungan/
│   └── index.html          Aktivitas Sales (kunjungan, database, hasil, peta)
└── README.md
```

Di luar repositori (Google Apps Script):
- `Code.gs`: seluruh logika back end (login, data, kunjungan, peta, cadangan).
- `Index.html`: versi Dashboard Monitoring yang dibuka langsung dari alamat Apps Script.

---

## Cara memasang

### 1. Google Spreadsheet
Spreadsheet utama (nama bebas, misalnya `LIST DO '26`). Aplikasi mengenalinya lewat **ID spreadsheet** di Script Properties `SHEET_ID`, jadi mengganti nama file tidak memutus koneksi. Isinya:
- Tab order bulanan (JULI, AGUSTUS, dst.) dengan kolom SPO, CUSTOMER, ARTICLE, QTY, AMOUNT, ADDRESS, KECAMATAN, PERUMAHAN, STATUS, dll.
- Tab `TOTAL PENJUALAN <BULAN> <TAHUN>` untuk omset per department.
- Sheet yang dibuat aplikasi: `DATABASE ALAMAT`, `DATABASE ALAMAT EDIT`, `HASIL KUNJUNGAN`, `DATABASE CUSTOMER`, `REKAP TAHUNAN`, `KOORDINAT PERUMAHAN`, `Peringkat Sales`, `LOG PERUBAHAN`.

Sheet tersebut dibuat otomatis saat pertama dipakai, kecuali `Peringkat Sales` (lihat menu Admin).

### 2. Google Apps Script (back end)
1. Buka spreadsheet → **Extensions → Apps Script**.
2. Tempel isi `Code.gs` ke file **Code**. Tambahkan file HTML bernama **Index** dan tempel isi `Index.html` (opsional, jika ingin membuka lewat alamat Apps Script).
3. **Project Settings → Show "appsscript.json" manifest file**, lalu pastikan ada `oauthScopes` berikut:
   - `https://www.googleapis.com/auth/spreadsheets`
   - `https://www.googleapis.com/auth/drive`
   - `https://www.googleapis.com/auth/script.external_request`
4. Jalankan `cobaGeocoder` sekali dari editor untuk memberi izin layanan Maps (geocoder).
5. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL yang berakhiran `/exec`.

### 3. Script Properties
Di **Project Settings → Script Properties**, isi nilai berikut:

| Nama | Isi | Wajib |
|---|---|---|
| `USERS` | Akun pengguna (hash password, diatur lewat menu Pengaturan) | Ya |
| `SHEET_ID` | ID spreadsheet utama (bagian antara `/d/` dan `/edit` di URL). Tidak berubah saat spreadsheet diganti nama | Ya |
| `ARSIP_ID` | ID spreadsheet arsip tutup tahun | Untuk tutup tahun |
| `FOTO_FOLDER` | ID folder Drive untuk foto kunjungan | Untuk foto |
| `GMAPS_KEY` | API key Google Maps (Maps JavaScript API) | Untuk peta |
| `AKSES_SALES_BUKA` | `1` atau `0`, akses semua data untuk Sales | Opsional |
| `CADANGAN_FOLDER` | Dibuat otomatis oleh fungsi cadangan | Otomatis |

> Nilai `USERS`, `SHEET_ID`, dan `GMAPS_KEY` jangan ditulis di repositori. Simpan hanya di Script Properties.

### 4. GitHub Pages (front end)
1. Unggah semua file di folder ini ke root repositori (`index.html` di root, `kunjungan/index.html` di folder `kunjungan/`).
2. Isi `config.js` dengan URL Apps Script:
   ```js
   window.API_URL = 'https://script.google.com/macros/s/XXXX/exec';
   ```
3. **Settings → Pages → Source: Deploy from a branch → main / (root)**.
4. Buka `https://<nama-akun>.github.io/sales-insight/`.

> Setiap pengguna cukup memasukkan **alamat API** sekali di halaman login (disimpan di browser). Jika `config.js` sudah diisi, kolom alamat API tidak perlu diisi lagi.

---

## Peran pengguna

| | Admin (Store Leader) | Sales Person |
|---|---|---|
| Dashboard, Pesanan, Riwayat, Produk, Customer | Semua data | Data miliknya (kecuali akses dibuka Admin) |
| Ubah status SPO dan Sales Person | Ya | Untuk SPO miliknya |
| Pengaturan user, akses sales, tutup tahun | Ya | Tidak |
| Perbarui DB alamat, cadangan, edit/hapus alamat | Ya | Tidak |
| Masukan alamat, hasil kunjungan | Ya | Ya (edit/hapus hanya miliknya) |
| Peta Aktivitas Sales | Ya | Ya |

Login terkunci 10 menit setelah 5 kali gagal. Sesi berlaku 6 jam.

---

## Fitur utama

**Dashboard Monitoring**
- Omset per bulan, per department, per kota, kecamatan, dan perumahan.
- SPO sales dan Penjualan CNC, dengan chip kenaikan dibanding bulan sebelumnya.
- Peringkat Sales dan tren Sales Person (garis/batang), serta tren omset toko.
- Status SPO berwarna dan ubah banyak status sekaligus (Simpan Perubahan).
- Ekspor CSV dari tab Pesanan.
- Pencarian dengan `/` sebagai pemisah beberapa kata kunci, misalnya `Annlide/Anderson/sofa`.
- Log perubahan status dicatat di sheet `LOG PERUBAHAN`.

**Aktivitas Sales**
- **Database**: daftar alamat, transaksi per alamat, tombol Maps, dan edit (Admin).
- **Kunjungan**: input alamat dengan saran perumahan, sales yang bertugas, hasil, catatan, dan foto (hingga 10 per kunjungan).
- **Hasil**: daftar kunjungan dengan filter sales, tanggal, dan pencarian.
- **Peta**: titik koordinat per perumahan, warna sesuai jumlah kunjungan, filter sales, bulan, wilayah, dan daftar hasil kunjungan.
- Halaman bisa dipasang di layar utama HP (PWA).

Bahasa: **Indonesia** dan **English** (pilihan ID/EN di pojok kanan atas).

---

## Cadangan dan keamanan data

- **Cadangan spreadsheet:** tombol **Cadangan** di tab Database (Admin), atau jalankan `cadanganSekarang` dari editor Apps Script. Salinan disimpan di folder Drive `Cadangan Kunjungan & DO`.
- **Cadangan mingguan (opsional):** pasang trigger *Time-driven → Week timer* untuk `cadanganSekarang`.
- **Yang tidak ikut cadangan otomatis:** Script Properties (catat manual), dan foto di Drive.
- Foto kunjungan dapat dilihat siapa pun yang memiliki link. Ini diperlukan agar thumbnail tampil di halaman.

---

## Pemecahan masalah

| Gejala | Penyebab umum | Solusi |
|---|---|---|
| Halaman login muncul tapi selalu gagal | Alamat API belum diisi atau salah | Isi `config.js` atau kolom alamat API dengan URL `/exec` yang benar |
| "Sesi berakhir, silakan masuk lagi." | Sesi 6 jam habis | Masuk ulang |
| Data tidak berubah setelah diedit di spreadsheet | Cache 5 menit | Tekan **Muat ulang**, atau tunggu |
| Peta tidak tampil | `GMAPS_KEY` belum diisi, atau domain belum diizinkan di Google Cloud | Isi `GMAPS_KEY` dan batasi key hanya untuk domain GitHub Pages |
| Error "Drive" atau "izin" saat simpan foto | Scope Drive belum ada di `appsscript.json` | Tambahkan scope, jalankan `izinDrive` sekali, lalu deploy versi baru |
| Titik peta tidak muncul | Nama perumahan belum cocok dengan koordinat | Gunakan saran nama, atau samakan di panel **Kunjungan belum terpetakan** |
| Perubahan kode tidak berlaku | Versi Apps Script lama | **Deploy → Manage deployments → Edit → New version → Deploy** |

---

## Pembaruan kode

- **Front end (GitHub):** unggah ulang file yang berubah ke repositori. GitHub Pages memperbarui dalam beberapa menit.
- **Back end (Apps Script):** tempel `Code.gs` yang baru, lalu deploy versi baru. Alamat `/exec` tetap sama.
- Setelah perubahan besar pada halaman, muat ulang dengan Ctrl+F5 untuk membersihkan cache browser.

---

## Catatan

- Aplikasi ini untuk penggunaan internal SCANDIA Botani.
- Koordinat perumahan dibuat otomatis dengan geocoder dan hanya untuk wilayah Bogor. Hasilnya perlu dicek di peta.
- Peta Google Maps memerlukan kunci API. Penggunaan rutin umumnya masih dalam kuota gratis Google Maps Platform, tetapi pantau tagihan di Google Cloud.
