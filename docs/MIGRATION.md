# LinkBoda 2.0 — Adaptor data dan simulasi migrasi

## Mode pratinjau

- Pembukaan `index.html` tidak memanggil Firestore. Data contoh berada di penyimpanan lokal dengan kunci khusus versi preview. Tidak ada reset statistik, pencatatan kunjungan/klik produksi, tulis, penghapusan, migrasi atau perubahan izin Drive.
- Pengaturan → **Muat Firestore (baca saja)** adalah tindakan eksplisit. Adaptor menggunakan konfigurasi web Firebase yang sama dengan `main`; GET REST resmi Firestore membaca seluruh tautan, dengan pagination, tanpa `orderBy` yang membuang dokumen tanpa field `order`. SDK Firebase kompatibel dari kode lama tersedia sebagai alternatif koneksi. Keduanya tunduk pada izin Firestore; penolakan eksplisit tidak ditangani dengan bypass.
- Pembacaan metadata meliputi `profile/main`, `settings/socialMedia`, `analytics/main`. Status dokumen tidak ada berbeda dari gagal dibaca. Riwayat peristiwa lengkap koleksi analytics **tidak** disalin, di-reset, atau diubah. Statistik yang tersedia dari dokumen utama, termasuk ID dan hitungan klik lama, dipertahankan tanpa angka baru.
- Pratinjau sumber Firestore bersifat baca-saja. Salinan lokal hanya setelah tindakan eksplisit; salinan berisi data asli harus disimpan pribadi, tidak dibagikan/di-commit. Pemulihan cadangan memvalidasi JSON dan memerlukan konfirmasi penyimpanan lokal terpisah. Kesalahan kuota atau penyimpanan tidak menghasilkan notifikasi sukses.

## Aturan pemetaan non-destruktif

1. ID dokumen, judul asli, URL asli, urutan, kategori lama dan field tidak dikenal tetap berada dalam `state.legacy`; setiap referensi folder/pintasan menyimpan `legacyId`. Nama dan alamat untuk tampilan boleh dinormalisasi secara semantik (misalnya whitespace sekitar URL), sementara sumber asli tetap utuh.
2. Hanya tanggal awalan YYYYMMDD yang valid secara kalender dianggap tanggal acara; tidak memakai waktu pembuatan/unggah sebagai tebakan. Tanggal yang tidak ada/tidak valid ditandai untuk ditinjau.
3. Kelompok umum terbentuk hanya dari **judul identik pada tanggal yang sama**. Pola khusus MPLS Juli dengan penamaan persis yang sudah disetujui di prototipe (MPLS tahun, Pra-MPLS, BTS Pra-MPLS, MPLS DAY-angka, Foto Kelompok MPLS) satu seri tahunan; acara OSIS MPLS tetap terpisah. Tidak ada pemadanan acara secara samar. Tanggal/event dan kategori prasetel yang lain harus ditinjau.
4. Kategori sumber yang bukan salah satu kategori yang dikenali ditampilkan sebagai **Perlu tinjau**, bukan ditebak. Duplikat URL dilaporkan; dua ID lama tetap diwakili satu per satu. URL folder yang tidak valid atau jenis tautan yang tidak dikenal masuk daftar peninjauan, tidak dibuka sebagai tautan aktif.
5. Tautan dengan `order` yang **tidak ada** di dokumen tidak tampil pada query lama `orderBy('order')` di halaman lama. Dokumen tersebut tetap diperhitungkan, ditampilkan sebagai draf/tidak aktif dalam simulasi, dan tidak otomatis dipublikasikan.
6. Semua ID unik memetakan tepat satu lokasi pada `state.provenance` (folder, pintasan, atau daftar peninjauan). Data baru tidak menghapus sumber lama; ia memiliki ID stabil baru untuk tampilan, dengan jejak ID lama.

## Hasil pemeriksaan baca-saja — 27 Desember 2026

Pemeriksaan GET REST langsung dari lingkungan pengembangan membaca **127 dokumen tautan** (123 folder Drive dan 4 pintasan). Angka audit lama 125 tautan/121 Drive bukan jumlah mutakhir. Ini hasil agregat sesaat, bukan data tetap untuk disisipkan ke situs.

| Ukuran | Hasil |
|---|---:|
| ID lama unik dan dipetakan tepat satu kali | 127 / 127 |
| Folder Drive | 123 |
| Pintasan | 4 |
| Album hasil pengelompokan konservatif | 116 |
| Folder terbit yang sebelumnya memiliki field urutan | 121 |
| Album draf karena field urutan tidak ada | 2 |
| Tanggal tidak tersedia | 47 |
| Kategori perlu ditinjau | 114 |
| ID unik dengan minimal satu catatan ambigu | 115 |
| Duplikat ID/kelompok URL | 0 / 0 |
| Tautan tidak dapat dipetakan | 0 |

`profile/main` dan `analytics/main` berhasil dibaca (HTTP 200). `settings/socialMedia` tidak ditemukan (HTTP 404), bukan dihapus. Data statistik utama dipertahankan persis dalam hasil pemetaan privat; terdapat 135 ID dalam kamus klik lama, termasuk kemungkinan referensi historis di luar tautan aktif. Tidak ada angka contoh yang menggantikan data tersebut. Statistik kunjungan tidak disalin ke GitHub sebagai angka tetap.

`MIGRATION-AGGREGATE.json` hanya memuat agregat. Skrip `node tests/migration-report.cjs /lokasi/privat/legacy-normalized.json` dapat mengulang validasi ID, nilai dan agregat pada file privat yang tersedia. File privat tidak disertakan. Uji mock SDK/REST, penyimpanan lokal, duplikat, validasi URL, draf, tanggal, backup, dan penolakan penulisan: `node --test tests/storage.test.cjs`.

Pengujian Chromium cloud pada akses jaringan produksi REST/SDK tidak berhasil mencapai sumber, sehingga **koneksi Firestore melalui browser peserta belum terbukti**. Read-only GET dari lingkungan pengembangan terverifikasi, tes mock jaringan lulus, dan galeri lokal tetap berfungsi jika jaringan gagal. Pemeriksaan GET CORS dari lingkungan pengembangan: HTTP 200 dengan header Allow-Origin yang sesuai untuk localhost dan origin file (null). Ini belum membuktikan akses langsung dari Chromium cloud. Coba sendiri tombol sumber data di browser yang bisa mengakses Firestore; jangan melakukan penulisan pada tahap preview.

Uji replay browser privat terhadap respons GET yang telah dibaca: 127 ID terpetakan; Ringkasan menampilkan 114 album terbit, 121 folder, 2 draf, 4 pintasan; galeri menampilkan tepat 121 folder. Statistik kunjungan/klik cocok dengan nilai lama. Empat respons mock GET, nol jaringan produksi saat replay, nol simpan lokal data asli, dan nol page error. Tidak ada tangkapan layar/ID/URL asli dari replay; salinan sementara telah dihapus.

## Rencana penulisan (belum disetujui)

`buildWritePlan(state)` menghitung rencana tanpa akses jaringan: dokumen terpisah `linkbodaV2Albums/{id}`, `linkbodaV2Shortcuts/{id}` dan `linkbodaV2Settings/main`, untuk merge pada namespace baru ketika disetujui. Koleksi/dokumen `links`, `profile/main`, `settings/socialMedia` dan `analytics/*` tetap utuh, termasuk field yang tidak dikenali. Rencana tidak memindahkan atau menghapus file/folder Drive. `createFirestoreAdapter().save()` ditutup dengan konstanta `PROD_WRITE_APPROVED=false` dan menolak tulis walau dipanggil dengan `allowWrites:true`; tidak ada jalur migrasi aktual di UI preview. Penulisan membutuhkan review kode, keputusan tentang izin Firestore dan persetujuan pengguna terpisah. Tidak ada klaim bahwa rencana sudah cocok dengan aturan Firestore produksi.

**Peringatan keamanan:** login admin hardcoded hanyalah pemeriksaan antarmuka. JavaScript pada browser publik dapat dibaca dan tidak menggantikan kontrol akses Firestore. Menyembunyikan album bukan pembatasan izin Google Drive. Tidak ada aturan Firestore yang dilonggarkan atau kredensial login yang dicetak ke dokumentasi.
