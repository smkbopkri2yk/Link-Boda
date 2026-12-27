# LinkBoda 2.0 — GitHub Pages safe live release

Pemilik menyetujui rilis 27 Desember 2026 dengan ketentuan data existing tidak berubah/hilang. URL tetap https://smkbopkri2yk.github.io/Link-Boda/.

## Mode aplikasi
- Pada domain GitHub Pages asli, galeri mengambil data Firestore existing melalui GET baca-saja saat dimuat. Jika gagal, tampilkan pesan dan coba lagi; tidak pernah menggantikan database dengan data contoh. Snapshot sukses terakhir hanya berada dalam memori sesi.
- `file://` / query `?preview=1` mempertahankan preview lokal. Untuk QA simulasi live pada server lokal gunakan `?live=1`. Tombol berbagi galeri dan QR menunjuk ke URL kanonik, bukan sandbox.
- Login admin tetap metode existing, session di memori; mode live baca-saja. Untuk mencoba perubahan, admin membuat atau membuka salinan lokal di Pengaturan. Pratinjau perubahan hanya di sesi admin; logout/refresh kembali ke data live. Tidak ada sinkronisasi/publikasi perubahan lokal ke Firestore pada rilis ini.
- Tidak ada write otomatis, migrasi, reset analytics, perubahan aturan, atau penghapusan dokumen. Writer produksi tetap terkunci. Data statistik dibaca tanpa increment. Aktivitas kunjungan/klik baru tidak dicatat pada rilis aman ini.
- Data lama yang tidak dikenali, tanpa tanggal atau tanpa urutan tetap ada di Firestore. Dua dokumen tanpa order yang diabaikan oleh query versi lama dipertahankan dalam draf untuk ditinjau, bukan dihapus.

## Gate
Baseline data baca-saja dari origin GitHub Pages, 27 Desember 2026, 05:38 UTC: 127 dokumen (123 folder, 4 pintasan); 125 referensi lama terlihat (121 folder dan 4 pintasan). CORS source production untuk links/profile/settings/analytics diizinkan (settings/socialMedia tidak ada). GitHub Pages sebelumnya mengembalikan index.html dari commit b5c1f92. Fingerprint privat direkam untuk verifikasi pascarilis. Jangan memasukkan salinan data nyata ke branch publik.

Pengujian sebelumnya 13 unit, 19 uji browser. Kandidat live harus lulus uji GET simulasi, tanpa permintaan tulis dan tanpa kebocoran sandbox. Browser cloud umum gagal menghubungi REST/SDK secara langsung pada QA sebelumnya; REST GET dari terminal terverifikasi. Uji HP fisik belum dilakukan.

Rollback: versi lama tetap terdapat di Git history. Bila perlu memulihkan, gunakan commit revert atau fast-forward baru yang memulihkan tree sebelumnya; jangan menyentuh Firestore.

## Hasil uji kandidat
Lulus 13 unit test dan 19 pemeriksaan regresi preview. `python3 tests/live-e2e.py` menguji URL HTTPS GitHub Pages dengan response lokal sintetis: kegagalan awal tidak memunculkan seed/sandbox, GET sukses memunculkan data terurut (dokumen tanpa order tidak tampil), login read-only, sandbox eksplisit hanya di sesi admin, logout/refresh memulihkan galeri live, retry mempertahankan snapshot sukses dalam memori, share dan QR menggunakan URL kanonik, serta 11 request GET tanpa write/page error. Tidak mengakses data pribadi di test sintetis.
