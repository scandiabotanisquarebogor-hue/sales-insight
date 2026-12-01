SCANDIA BOTANI - Dashboard Monitoring & Aktivitas Sales
Tanggal : 29 November 2026

ISI
1-apps-script/   Code.gs (backend) dan Index.html (tampilan versi Apps Script)
2-github/        Isi repositori GitHub Pages (sales-insight):
                   index.html, manifest.webmanifest, sw.js, config.js, ikon PWA
                   kunjungan/index.html  (halaman Aktivitas Sales)
3-aset/          logo-scandia.png (logo perusahaan, hitam transparan) dan ikon PWA
4-dokumen/       latar-belakang.md
5-pratinjau-desain/  Sumber pratinjau tampilan baru (login, dashboard, kunjungan; terang/gelap/HP).
                   Hanya bisa dibuka di editor Design Claude, belum dipasang di aplikasi.
6-demo/          File demo dengan data contoh (versi lama, hanya untuk contoh)

CARA MEMASANG KEMBALI
Apps Script:
  1. Tempel isi Code.gs ke file Code, dan Index.html ke file Index (huruf I besar).
  2. Deploy > Manage deployments > Edit > Version: New version > Deploy.
  3. Pastikan appsscript.json punya scope: spreadsheets, drive, script.external_request.
GitHub:
  1. Unggah isi folder 2-github ke root repositori (kunjungan/index.html ke folder kunjungan/).
  2. config.js di sini hanya TEMPLATE. Isi API_URL dengan alamat /exec milik Anda,
     atau pertahankan config.js yang sudah ada di GitHub.

TIDAK TERMASUK (backup terpisah, karena rahasia atau ada di luar file)
- Script Properties Apps Script: USERS (akun dan hash password), SHEET_ID, ARSIP_ID,
  FOTO_FOLDER, GMAPS_KEY, AKSES_SALES_BUKA, CADANGAN_FOLDER. Catat nilainya secara manual
  di tempat yang aman (Project Settings > Script Properties).
- Data spreadsheet (LIST DO, HASIL KUNJUNGAN, dll.): gunakan tombol Cadangan di tab Database
  atau jalankan fungsi cadanganSekarang.
- Foto kunjungan di Google Drive (folder "Foto Kunjungan Alamat").
- Trigger Apps Script (catatPerubahanSheet dan cadangan mingguan jika dipasang).
