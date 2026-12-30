# 0.7 · Phase 01 — Lighting Overhaul · 30 Desember 2026

Buka `Sore-Net-07.html` untuk bermain offline. [Laporan lengkap](PHASE_01_LIGHTING_REPORT.md) · [Bandingkan v0.6 dan v0.7](lighting/index.html)

- WebGL 2 tetap memakai instancing. Pencahayaan kini mengikuti jam simulasi. Proyeksi jendela, warna langit, lampu plafon, monitor, TV dan RGB memengaruhi interior. Peta bayangan dinamis, oklusi ambien analitis, bayangan kontak, tone mapping filmic, bloom selektif dan penghalusan tepi diterapkan sesuai preset.
- Jeda → opsi grafis beralih antara Medium, High dan Low pada GPU hardware. Skala dunia merespons beban secara terpisah dari HUD. Resolusi pulih setelah tiga interval cepat. Canvas, HTML lama, ekonomi dan format simpanan v4 tetap tersedia.
- 54 tes Node lulus. Build produksi identik dengan `dist/index.html`. Chrome offline lulus pada 1366 × 768, 390 × 844 dan 740 × 360. Uji terpisah mencakup data v0.6, pergantian preset, perjalanan ke toko, kehilangan konteks WebGL dan pembanding lokal.
- Tur 20 detik, tiga kali per mode, Chrome headless pada i5-1035G7 dan Intel Iris Plus. Median v0.6 Hemat dan HD masing-masing 29,89 FPS. Median v0.7 Low 35,69 FPS, Medium 39,84 FPS, High 53,99 FPS. Batas FPS dan resolusi berbeda antarversi. High sempat turun ke 42,94 FPS dengan P99 115,90 ms. Laporan memuat P50, P95, P99 dan rentang resolusi semua tur.
- Pekerjaan tersisa meliputi uji iQOO Z9 5G fisik, stabilitas frame jangka panjang dan peninjauan bayangan objek kecil di tepi peta. Efek penuh terbatas pada WebGL. Pengembangan berhenti di Phase 01.

# 0.6 · 30 Desember 2026

Sore.net 0.6 meneruskan kode versi 0.5, skema v4, penyimpanan lama, stok, tarif dan alur transaksi. Hasil utama berupa satu HTML mandiri. Baca MULAI-CODEX.md untuk panduan menjalankan source di Codex.

## Perubahan visual

- WebGL 2 dengan instancing dan shader pencahayaan, bentuk melengkung, tekstur beresolusi lebih tinggi, efek pijar dan penyaringan tekstur. Canvas tetap tersedia untuk perangkat yang tidak mendukung WebGL atau terdeteksi menggunakan renderer perangkat lunak. Pada Canvas, optimasi segitiga membatasi piksel yang diproses per baris. Mode hemat dan resolusi adaptif tetap tersedia.
- Ruang warnet memakai warna senja, lampu gantung, panel dinding, aksen LED, kursi dengan roda dan sandaran, keyboard RGB, monitor tipis, serta layar kasir dan laci baru. Pengunjung memiliki variasi pakaian dan headphone. Saat jam ramai, satu pengunjung tambahan menengok area PS tanpa mengambil kursi sewa.
- Tekan P untuk membuka PS Lounge. Pratinjau barang belum dibeli hanya tampil di panel PS. Pilih Lihat stik untuk berpindah sudut kamera. Layar menampilkan animasi pertandingan buatan sendiri. Pertandingan tetap berupa simulasi pelanggan. Konfigurasi lengkap, ongkos laga serta perbaikan stik mengikuti aturan sebelumnya.

## Pengujian

- npm test lulus 50/50. npm run build menghasilkan HTML yang sama dengan dist/index.html.
- Chromium offline menjalankan HTML lokal pada 1366 × 768, 390 × 844 dan 740 × 360 melalui tools/browser.cjs. Pratinjau, beli stik, transaksi kasir, saldo, dan muat ulang lulus. Belanja CPU dari warnet sampai gudang juga berhasil tanpa jaringan.
- Uji WebGL 2 dalam Chromium dengan SwiftShader yang dipilih secara eksplisit mencatat drawing buffer 1920 × 1080 saat diam dan 390 × 844 setelah pindah ke layar tegak. Kode galat WebGL nol. Tes WebGL mencakup kasir, PS, gerak kamera pratinjau dan pembelian stik. SwiftShader lambat saat dipaksa memakai HD sehingga mode otomatis memilih Canvas di lingkungan ini.
- Rute toko, kasir, Dini, Bimo, servis PS, tiga kelas rakitan, inspeksi, upgrade RAM, dan kompatibilitas v0.3, v0.4, v0.5 lulus di Chromium. Sebagian skenario memakai waktu yang dipercepat atau status uji. Pemeriksaan posisi dan tumpang tindih tombol aktif lulus 234 kondisi di 13 ukuran layar.
- Tes penuh bawaan selama 20 detik di Chromium headless pada 1366 × 768 menghasilkan 25,7 FPS pada satu pengukuran di mode otomatis Canvas. Ini bukan pengukuran WebGL atau perangkat pemain. Belum diuji langsung di HP fisik, GPU laptop pengguna, Firefox, Safari, atau speaker fisik.
- Karakter masih bergaya ilustrasi 3D. Prioritas berikutnya adalah pengujian perangkat asli serta pemeriksaan animasi dan jalur pengunjung yang berpapasan saat ramai.

# 0.5 · 30 Desember 2026

Versi 0.5 meneruskan game v0.4 dengan format simpanan yang sama. Sore-Net-05.html memuat kode, font DM Sans dan lisensi, tekstur serta efek suara di satu file. Pembaruan meliputi papan logo, tampilan monitor, serat kayu, bayangan di meja, gerak kepala dan ekspresi pelanggan, posisi chat serta panel pesanan. Laci uang menampilkan enam nominal dan jumlah lembar. Menu usaha, toko, meja rakit, layanan, jeda dan inspeksi menyesuaikan rasio layar. Stok per kelas, kondisi komponen dan konsumsi daya tampil terpisah.

## Verifikasi

- npm test lulus 47/47. Build identik dengan dist/index.html.
- Chromium memeriksa 18 kondisi antarmuka pada 13 ukuran layar, mulai 320 × 568 hingga 1920 × 1080. Seluruh 234 pemeriksaan batas dan tumpang tindih tombol aktif lolos. Hasil diperiksa juga melalui tangkapan layar laptop dan emulasi sentuh tegak serta mendatar.
- Lulus di Chromium untuk pembayaran, perekrutan Dini dan Bimo, PS, servis stik, lima rak, gudang, tiga kelas rakitan, pemasangan dan pelepasan kelima komponen, upgrade RAM, pengecekan PC yang disewa, perjalanan dua arah hingga kasir toko, impor dan ekspor JSON, serta pemuatan simpanan v0.3 dan v0.4. Sebagian skenario memakai status uji dan percepatan waktu melalui Playwright.
- Uji langsung berkas HTML offline lewat Chromium menempuh perjalanan ke toko dengan M dan membeli CPU Hemat hingga masuk gudang tanpa permintaan jaringan. Tes bawaan 20 detik memperoleh 23,3 FPS di Chromium headless 1366 × 768, grafis normal. Angka ini bergantung pada beban mesin.
- Belum diuji pada perangkat fisik pemain, Firefox atau Safari. Karakter memakai bentuk 3D bergaya ilustrasi. Bila simpanan tidak terbawa karena lokasi berkas, gunakan Jeda → Simpanan untuk memindahkan cadangan JSON.

# 0.4 · 30 Desember 2026

Versi ini meneruskan kode v0.3 dan PRD 3.0. Artefak tunggal Sore-Net-04.html memuat seluruh game tanpa paket eksternal. Build lulus dan menghasilkan berkas yang identik dengan dist/index.html. Tes Node lulus 44/44.

## Tahapan dan hasil

1. Kota. Karakter memakai ellipsoid yang dirender dengan depth buffer, anggota tubuh berartikulasi dan wajah. Model manusia masih bergaya ilustrasi. Jalur warnet, taman dan toko berbagi koordinat yang sama. Chromium menguji pintu lewat W, perjalanan dua arah, gerakan kontinu, uang kembalian dan tampilan kota. Motornya dekoratif.
2. Toko. Chromium menguji perubahan jumlah, pembatasan pembayaran, kasir serta stok per komponen di desktop dan emulasi sentuh. Saat tes 740 × 360, rak VGA sempat tertutup jangkauan kasir. Setelah koreksi semua rak dapat diakses. Pengujian waktu nyata dari warnet ke rak VGA, kasir dan kembali berhasil.
3. PC. Chromium menguji pemilihan lima area komponen, pembersihan, pelepasan, pemasangan ulang, PC nonaktif, boot dan upgrade RAM dari toko. Inspeksi berupa tampilan potongan interaktif yang juga dipakai sebagai tekstur pada model casing 3D. Layanan PC, kasir, Dini, Bimo dan PS diuji kembali. Sebagian pengujian memakai akses status dan percepatan waktu dengan Playwright.
4. Ekonomi. Pembelian set menggunakan saldo uji tepat Rp30.000, Rp45.000, Rp75.000 di Chromium. Setelah checkout dan rakit, kas Rp0 lalu bisa menyewakan PC. Modal kembali dalam 8, 9 dan 10 jam bulat sebelum upah. Komponen lama kembali ke gudang. Satu PC lengkap dilindungi dari pembongkaran. Saat kehabisan dana dan stok PSU, pengguna bisa menjalankan PC pada mode hemat. V3 yang belum membayar komponen meja rakit akan menemukannya di keranjang. Uji perpindahan berkas v3 ke v4 di satu profil Chromium, muat ulang dan cadangan JSON lulus. V2 diuji di Node.

## Kinerja dan batas pengujian

Pada Chromium headless, tes bawaan 20 detik menghasilkan 24,7 FPS pada grafis normal 1366 × 768. Median waktu update, gambar dan HUD selama kamera bergerak di taman turun dari sekitar 45 ke 21 ms pada pengukuran terpisah, setelah resolusi adaptif dan pengurangan objek tersembunyi. Hasil bergantung pada beban mesin. HP fisik, laptop pengguna, Safari, Firefox, keluaran audio speaker dan deploy belum diuji. Sebagian karakter dapat berpapasan tanpa tumbukan.

# 0.3 · 30 Desember 2026

## Sudah bisa dimainkan

- Simulasi jaga kasir 3D dengan enam slot uang berlabel, pelanggan berayun langkah, duduk, mengetik, dan pulang. Ada jam ramai, kunjungan berulang, reputasi, kesabaran, permintaan tambahan dan kondisi siang atau malam.
- Pembayaran menahan jam sewa, antrean dan pegawai. Gerakan pengunjung, kipas, balon dan suasana tetap berlangsung. Menu pengelolaan dan jeda menghentikan simulasi.
- Meja rakit mendukung lima pilihan komponen bertahap, kelas campuran, tes daya, kerusakan akibat PSU, panas tiap lima penggunaan, dan servis yang dapat diselesaikan saat uang minim.
- Pojok PS menerima pasangan setelah lima barang terpasang. Stik diperbaiki dalam tiga langkah. Ada tujuh target. Pemain bisa membuka kasir lagi bila sudah merekrut Dini.
- Render latar statis disimpan saat kamera diam. Bagian di luar bidang pandang dapat dilewati. Resolusi mode hemat diperkecil pada kedua sumbu. File 0.2 tetap terpisah.

## Verifikasi

- npm run build menghasilkan dua keluaran HTML identik. Sebanyak 36 tes Node lulus. Skenario meliputi empat transaksi pembuka, nominal salah, penyerahan ganda, gaji, meja, migrasi v2, penyimpanan servis di tengah pengerjaan, permintaan, PSU dan stik rusak.
- Dalam uji 40.000 langkah masing-masing 0,05 detik setelah empat transaksi, empat PC Standar, Dini dan Bimo menghasilkan total 113 transaksi termasuk empat transaksi awal. Tes menambah modal untuk perekrutan dan menyervis PC saat gangguan terjadi. Kas direkonsiliasi setiap langkah. Dalam tes terpisah, ketujuh bonus didapat dari modal awal tanpa tambahan kas uji.
- Tombol diuji dengan adaptor input dan Canvas tiruan pada ukuran 1366 × 768, 1280 × 720, 390 × 844, 360 × 640 dan 740 × 360 sesuai skenario. Render terpisah melalui Canvas Node diperiksa untuk kasir, pembayaran, layanan, meja rakit, PS dan malam. Pemicu audio diuji memakai API tiruan. Cuplikan memakai posisi kamera terarah, saldo uji yang diberi label dan efek yang dirender dari peristiwa suara game.
- Pengukuran berikut memakai Node dan @napi-rs/canvas pada mesin kerja dengan tampilan simulasi 390 × 844, enam PC, dua staf, dua pemain PS dan antrean. Setiap baris menunjukkan median dari tiga median pengujian. Tiap pengujian mengabaikan delapan frame awal lalu mengambil 30 frame. Waktu meliputi langkah simulasi, gambar ruangan dan antarmuka. Hasil ini tidak mengukur FPS perangkat fisik.

| Skenario | Buffer gambar | Kamera diam | Kamera berputar |
| --- | --- | --- | --- |
| Normal | 300 × 650 | 4,87 ms | 13,39 ms |
| Hemat | 204 × 442 | 2,76 ms | 8,80 ms |

Hasil berubah sesuai beban mesin. Saat encoding video berjalan bersamaan, median kamera bergerak pernah mencapai 36,27 ms pada mode normal. Ukur ulang di perangkat tujuan.

Untuk mengulang uji Node opsional, bangun game, sediakan @napi-rs/canvas pada lingkungan pengujian lalu jalankan node tools/benchmark.cjs tiga kali dari folder proyek. Tidak ada dependensi ini dalam HTML. Uji internal 20 detik memakai tur kamera dengan jalur berbeda dan mengukur frame yang tampil di browser.

## Keterbatasan dan langkah berikut

HP fisik dan browser interaktif belum diuji langsung. Kualitas audio dan ketersediaan suara lokal bahasa Indonesia belum diverifikasi lewat speaker. Belum ada deploy. Uji di perangkat asli sebelum mengambil keputusan besar tentang Three.js. Target internal awal 24 FPS atau lebih saat warnet penuh. Jika mode hemat berulang kali di bawah target, bandingkan jalur kamera yang sama dengan prototipe WebGL.

Pengunjung memakai titik jalan tetap dan dapat saling bersinggungan. Seragam mengikuti periode sekolah. Stok pecahan, sistem sif, sinkronisasi antarperangkat, memasak dan navigasi seluruh menu dengan keyboard masih di luar versi ini. Harga dan daya komponen adalah parameter permainan.
