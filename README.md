# LinkBoda 2.0 — SMK BOPKRI 2 Yogyakarta

Versi 2.0 dengan dual mode: **galeri live baca-saja** pada GitHub Pages asli, dan **preview/sandbox lokal** untuk pengujian.
Desain berdasarkan HTML dan gambar preview yang telah disetujui.

## Coba
- Buka HTML preview offline yang diberikan, atau jalankan `python3 -m http.server 8000` dari direktori ini dan buka http://localhost:8000.
- Saat pertama kali dibuka, galeri publik tampil. Klik **Admin**. Gunakan kredensial existing Link-Boda; tidak ada auto-login atau penyimpanan sesi setelah refresh.
- Pada domain GitHub Pages, galeri otomatis membaca data existing; tidak ada migrasi atau increment statistik. Mode admin live hanya-baca sampai admin membuat sandbox lokal.
- Preview menggunakan album dan tautan **contoh lokal** (folder Drive simulasi, tidak menunjuk ke foto asli). Pengeditan hanya tersimpan di browser.
- Melalui Pengaturan → Muat Firestore (baca saja), muat data existing untuk meninjau hasil pemetaan dan statistik. Jika akses jaringan atau izin ditolak, aplikasi menampilkan kegagalan, bukan angka rekaan.
- Untuk menguji edit data hasil baca, buat salinan lokal secara eksplisit di Pengaturan. File cadangan yang berisi data lama harus disimpan secara privat.

## Struktur
- `index.html`: HTML/CSS, font, ilustrasi dan ikon resmi dari desain.
- `app.js`: interaksi publik, login, admin, dashboard, validasi, modal dan tampilan.
- `storage.js`: penyimpanan lokal, pemetaan dan pembacaan Firestore existing, cadangan, rencana migrasi kering.
- `qrcode.min.js`: pustaka QR dari proyek qrcodejs, lisensi MIT dalam `licenses/`.
- `docs/`: audit, pemetaan data, hasil pengujian dan batas rilis.
- `tests/`: pengujian data yang menggunakan fixture sintetis.

## Keamanan dan rilis
Kredensial login JavaScript dapat dibaca dari source yang tersedia pada browser. Ini **bukan autentikasi server**, dan status album tersembunyi tidak mengubah akses Google Drive. Firestore rules harus menjadi pembatas data/izin tulis. Konfigurasi existing dipertahankan; tidak ada perubahan rules, Google Drive, analytics atau database produksi. Penulisan produksi dinonaktifkan selama preview ini. Rencana migrasi hanya dry run, tanpa menghapus atau menimpa data lama. Rilis live baca-saja disetujui pemilik; pengaktifan penulisan atau migrasi masih memerlukan persetujuan dan review aturan Firestore. Lihat docs/RELEASE.md.

## Pengujian
Jalankan `node --test tests/storage.test.cjs` untuk pengujian unit migrasi, validasi, cadangan dan penyimpanan. Pengujian browser menggunakan Chromium dan fixture lokal; lihat docs.
