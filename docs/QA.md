# Hasil uji LinkBoda 2.0 — Review build
Tanggal 27 Desember 2026; basis repo commit b5c1f92e6958e08ece2868c6945d7f34bf3fddd6. UI referensi dijalankan sebelum pengembangan.

## Visual
- Screenshot Ringkasan 1366 × 1087 dibandingkan dengan Link-Boda-Admin-Preview.png (resolusi identik). Persamaan piksel 99,93%; perbedaan kecil berasal dari label mode dan kontrol logout.
- Browser desktop dan simulasi viewport 360, 390, 768, 1366 piksel: tidak ada overflow horizontal pada halaman publik atau admin.
- Tidak ada klaim bahwa pengujian perangkat fisik Samsung S23 atau perangkat sekolah telah dilakukan.

## Pengujian
- 13 unit test Node: penyimpanan lokal, rollback, korupsi, draft/publikasi, URL/duplikat, validasi keamanan, tanggal, pemetaan dan provenance, ekspor/pemulihan, Firestore mock dan REST GET pagination/denial.
- 19 pemeriksaan e2e independen Chromium: login nilai existing (tanpa mencetak kredensial), galeri publik default, login salah/benar/Enter/tampilkan password, MPLS Juli (1 album/8 folder), Natal Desember, rapor/raport, salin/QR, favorit, layout grid/daftar, draf → terbit → arsip, validasi dan duplicate folder, batal, preview/return, navigasi, riwayat, cadangan, gagal simpan, refresh/login ulang/hash/logout, tidak ada error halaman atau permintaan eksternal selama uji preview.
- Pengujian UI tambahan: tombol mobile sungguhan, unduh dan restore cadangan, baca Firestore mock gagal → coba lagi, guard data read-only sebelum salin lokal, input HTML berbahaya tampil sebagai teks, statistik hasil impor, cadangan invalid ditolak.
- Standalone HTML diuji di Chromium file://: galeri, login dan 0 permintaan jaringan saat startup lokal.
- Referensi data lama dibaca langsung via REST GET terminal dengan 127 ID sumber. Simulasi menunjukkan seluruh ID terpetakan tepat sekali; lihat MIGRATION-AGGREGATE.json. Angka live hanya audit, bukan data seed.
- Pembacaan produksi dari Chromium cloud tidak berhasil karena koneksi REST/SDK di browser cloud gagal. Adaptor diuji dengan fixture, REST GET aktual terminal berhasil. Jangan menyebut browser fisik, produksi, atau konektivitas live sebagai sudah lulus.
- Firestore production writes 0. Tidak ada perubahan aturan, migrasi, reset statistik, login Firebase, izin Drive, deployment atau merge main.

## Menjalankan lagi
`node --test tests/storage.test.cjs`
`CHROMIUM_EXECUTABLE=/path/to/chromium python3 tests/browser-e2e.py` (Python Playwright terpasang). Opsional `LINKBODA_QA_OUTPUT` untuk menyimpan hasil screenshot dan JSON di luar repo.
`python3 scripts/build-preview.py /path/to/Link-Boda-2.0-Preview.html`

Preview siap ditinjau. Validasi fisik HP, koneksi Firestore browser pemilik, klasifikasi tanggal/kategori ambigu, keamanan rules dan review strategi write plan masih menjadi gate sebelum merge/release.
