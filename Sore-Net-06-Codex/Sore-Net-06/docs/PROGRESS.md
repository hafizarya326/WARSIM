# 0.8 · Mega Phase 01/04 — Business, Economy & Expansion · 31 Desember 2026

[Mainkan SORE.NET v0.8](../Sore-Net-08.html) · [Ekonomi dan metodologi](ECONOMY_V08.md) · [Level dan bukti visual](PROGRESSION_V08.md) · [Tabel simulasi](business/summary.md)

- Komputer kasir memakai E di depan monitor kanan, K, ketukan pada jam atau tombol di **Usaha**. Sepuluh tab mencakup billing dua lantai, laporan, statistik, tagihan, pegawai, inventaris, investasi, target, jadwal serta Dashboard. Laporan memisahkan laba operasional dan arus kas, menyimpan 28 hari dan membandingkan periode sebelumnya.
- Kalender tujuh hari, permintaan per jam, paket malam, listrik, lima paket internet, gaji dan lembur, bahan, servis dan sewa terhubung ke transaksi. Tagihan dan tunggakan ikut disimpan. Progres v2–v4 dimigrasikan ketika sesi dimulai. Renderer WebGL 2, fallback Canvas, aset lokal dan kunci penyimpanan v4 dipertahankan.
- Delapan level, 16 investasi permanen, VIP, turnamen, tangga luar dan empat slot tambahan hingga PC 10. Cabang di Kos Anggrek memakai tiga PC dan operator Rini, tarif dan reputasi sendiri, serta buku kas gabungan. Layanan pusat dan cabang mengikuti jam buka yang sama.
- [Uji mandiri v0.7](business/before-soak.json) mengonfirmasi 51 transaksi, 47 meja dibersihkan dan delapan perbaikan saat jam simulasi mencapai 901,47 detik. Simulasi terpisah dengan tiga seed, empat PC, Rp200.000 dan pegawai memberi 51 transaksi dan laba Rp553.000 di v0.7, lalu 46 transaksi dan laba rata-rata Rp127.328 di v0.8 pada menit ke-15. Jalur ekspansi otomatis membeli seluruh investasi pada menit 147,62–149,44. Waktu berjalan dan mencari kontrol tidak termasuk dalam simulasi.
- [Uji browser bisnis](business/playtest.json) memakai skenario level 8 untuk pembelian dan kunjungan cabang, perjalanan NPC, tab seluler serta muat ulang. [Pemeriksaan HTTP lokal](business/http.json) menggunakan direktori produksi dalam konfigurasi Vercel.

- **Phase 01/04 selesai secara lokal.** [Sesi v0.8](business/soak.json) dengan skenario Chrome yang sama memberi 45 transaksi, 45 meja dibersihkan, tujuh perbaikan dan nol pelanggan pergi dalam 902,46 detik simulasi. Semua 17 sampel save valid dan WebGL bersih. Perbedaan dengan simulasi tiga seed berasal dari protokol operator, rekrutmen dan interval tindakan yang berbeda.
- **108/108 tes Node lulus.** Rangkaian browser, bisnis, HTTP, [regresi lama](business/regression/checks.json), simulasi ekonomi dan uji sesi panjang lulus. Chrome offline diuji pada 1366 × 768, 390 × 844 dan 740 × 360. Uji bisnis mencakup perjalanan langsung dari lantai dua ke cabang, tab sentuh, pembayaran tagihan dan pemulihan pascatutup. Tidak ada galat konsol pada pengujian akhir. HTML produksi mandiri identik dengan `dist/index.html` sebesar 968.730 byte. Belum diuji di Vercel publik, perangkat seluler fisik, Firefox atau Safari.
- Tur desktop Medium 1366 × 768 tiga kali delapan detik memberi median [25,84 FPS untuk v0.8](business/pilot-desktop.json) dan [22,92 FPS untuk v0.7](business/reference07-desktop.json) pada pengukuran ulang. Hasil berfluktuasi dan masih di bawah median historis 43,72 FPS. Tur menggunakan adegan enam PC. Performa maksimum sepuluh PC, semua preset dan retensi pemain manusia setelah lima jam belum diukur. Batas pengujian dan urutan perubahan dicatat dalam laporan ekonomi.
- Berhenti di akhir Mega Phase 01. Mega Phase 02 belum dimulai. Catatan pengujian di atas merujuk pada checkpoint lokal sebelum publikasi. Produksi [warsim-brown.vercel.app](https://warsim-brown.vercel.app/) mengikuti branch `main` di GitHub.

# 0.7 · Phase 07 — Menu, tutorial dan pengujian akhir · 31 Desember 2026

[Mainkan Sore.net](../Sore-Net-07.html) · [Galeri 18 foto](final/index.html) · [Laporan pengujian dan performa](PHASE_07_FINAL_REPORT.md)

- Menu awal memiliki indikator pemuatan, **Lanjutkan permainan**, konfirmasi sebelum mengganti simpanan dan **Tutorial interaktif**. Latihan berlangsung terpisah dari progres utama. Layani Raka, ikuti rute ke toko, pilih satu dari lima rak, ambil komponen dan bayar di kasir hingga barang masuk gudang latihan.
- **Pengaturan** tersedia dari menu awal dan jeda. Pilih Auto Detect, Potato, Low, Medium, High atau Ultra jika didukung. Atur batas FPS, skala render, resolusi dinamis, efek, keramaian, volume dan sensitivitas. HUD dan laci menyesuaikan layar. Pengaturan perangkat terpisah dari simpanan v4. Impor memeriksa data lama dan hasil migrasi.
- **97/97 tes Node lulus.** Build HTML mandiri 919.091 byte identik dengan `dist/index.html`. Chrome offline lulus untuk kasir, tutorial keyboard dan sentuh, rotasi saat pembayaran, pergantian tab, konfirmasi, impor dan ekspor JSON, simpanan v0.6, pegawai, PC, PS, kota dan fallback Canvas. Seluruh 18 foto galeri dapat dibuka.
- [Uji sesi 15 menit](final/soak.json) pada build awal Phase 07 mencapai 51 transaksi, 47 meja dibersihkan dan delapan perbaikan. Semua 17 sampel simpanan valid dan WebGL tidak melaporkan galat. Perubahan tutorial dan validasi impor setelah sesi dimulai diuji pada build akhir lewat Chrome dan tes Node.
- **54 tur performa** dengan tiga putaran delapan detik per kondisi. Pada Intel Iris Plus, median desktop Low 35,95, Medium 43,72, High 50,80 dan Ultra 46,18 FPS. Auto Detect memilih Medium di desktop (43,81 FPS), Low di emulasi sentuh (35,38 FPS) dan Potato tanpa WebGL (29,65 FPS). Disarankan Medium di laptop uji karena 1% low lebih baik daripada High dan Ultra. HP fisik, Firefox, Safari serta penilaian suara langsung belum diuji.

# 0.7 · Phase 06 — Kota dan suasana Jalan Kenanga · 31 Desember 2026

[Mainkan Sore.net](../Sore-Net-07.html) · [Galeri 11 foto](city/index.html) · [Laporan kota, pengujian dan performa](PHASE_06_CITY_REPORT.md)

- **M** memandu pemain berjalan kaki dari warnet melalui Taman Melati menuju Toko Rakit PC dan kembali. Pilih Kos, Warung, Mart, Bengkel atau Kopi di peta luar ruang untuk mengunjungi ruang depan ruko di seberang Jalan Kenanga. Peta disembunyikan di layar pendek. Gunakan stik atau WASD untuk berjalan manual.
- Jalan mendapat drainase, marka, kabel, lampu dan parkiran. Pengendara berhelm parkir dan masuk antrean kasir. Mobil dan motor mengerem di penyeberangan. Di taman ada dedaunan, burung, pengunjung, lampu dan air mancur. Awan bergerak, hujan ringan dan aspal basah melengkapi siklus cahaya.
- Web Audio mengikuti jarak dan arah kamera. Ucapan bahasa Indonesia memakai suara lokal jika tersedia, dengan gumaman sintetis sebagai cadangan. Ruang depan ruko bisa dikunjungi tanpa transaksi tambahan. Ekonomi dan simpanan v4 tetap.
- 90/90 tes lulus. Build mandiri 891.148 byte identik dengan `dist/index.html`. Uji browser meliputi perjalanan dua arah, lima ruko, peta dengan mouse dan simulasi sentuh, antrean pengendara, kanal audio, sorakan, simpanan v0.6, mode offline dan fallback Canvas.
- Satu tur 20 detik per preset dan area di Intel Iris Plus. Rata-rata indoor Low 35,91, Medium 44,89 dan High 56,34 FPS. Outdoor 35,99, 44,99 dan 59,44 FPS. Uji fisik iQOO Z9 5G, sesi panjang dan penilaian suara dengan headphone masih terbuka.

# 0.7 · Phase 05 — PS Lounge dan simulasi PC · 31 Desember 2026

[Mainkan Sore.net](../Sore-Net-07.html) · [Galeri 33 foto](hardware/index.html) · [Laporan perangkat, pengujian dan performa](PHASE_05_HARDWARE_REPORT.md)

- Lounge mendapat TV 65 inci, konsol dan dua stik orisinal, soundbar, subwoofer, jam, timer sewa, rak game, partisi, meja samping dan sofa berjahit. Tekan **P** untuk melihat lounge. Saat ada sewa, **Tonton** menjalankan jam usaha. Gol, gerak tangan pemain, papan skor dan servis stik mengikuti sisa waktu pertandingan.
- Hemat, Standar dan Gaming memiliki monitor, casing, pendingin dan periferal berbeda. Modal dan tarif per jam tetap Rp30.000/Rp4.000, Rp45.000/Rp5.000 dan Rp75.000/Rp8.000. **I** membuka inspeksi 3D dan **T** membuka perakitan. Seret, gulir atau cubit untuk mengatur kamera. **O** membuka panel, **X** mengurai komponen, **R** mengatur ulang kamera.
- Kelima jenis komponen mengikuti stok gudang. Bagian yang dilepas atau diganti masuk kembali ke gudang. Simpanan v4 mendukung atribut opsional kondisi pasta dan kabel. Perawatan gratis memengaruhi tampilan serta indikator suhu simulasi. Perhitungan harga dan upah tetap.
- 85/85 tes lulus. Build mandiri 867.319 byte identik dengan `dist/index.html`. Browser lulus untuk mouse, simulasi sentuh, pembelian, perakitan, pergantian komponen, boot, dua rental dengan satu servis stik dan pendapatan Rp24.000, muat ulang, data v0.6 dan fallback Canvas.
- Tiga tur 20 detik per mode di i5-1035G7 dan Intel Iris Plus. Median Low 35,91 FPS, Medium 43,89 FPS, High 55,14 FPS. TV kini bergerak selama tur. P99 High 50,1 ms. Profil lonjakan, sesi panjang dan uji iQOO Z9 5G fisik masih terbuka.

# 0.7 · Phase 04 — Karakter dan animasi · 30 Desember 2026

[Mainkan Sore.net](../Sore-Net-07.html) · [Bandingkan 19 pasang foto](characters/index.html) · [Laporan karakter, pengujian dan performa](PHASE_04_CHARACTER_REPORT.md) · [Model dan asal aset](../assets/README.md)

- Melanjutkan checkpoint lokal Phase 03. Raka dan 11 pelanggan lain, Dini, Bimo serta penjual komputer memakai GLB orisinal dengan 22 sendi di ketiga preset WebGL 2. Klip napas, gerak prosedural, IK tangan dan kaki, skinning di GPU, LOD dan penyaringan berdasarkan bidang pandang sudah aktif. Canvas mempertahankan model sederhana.
- Sembilan status mengikuti tiket dari pintu masuk sampai pulang. Pelanggan menjaga jarak di lorong, datang bersama teman, memakai HP, menyerahkan uang, duduk, memainkan PC atau PS dan merespons gangguan. Dini dan Bimo berpindah antara pekerjaan, istirahat dan posnya. Ekonomi dan simpanan v4 dipertahankan.
- 80/80 tes lulus. Validator GLB melaporkan 0 kesalahan dan 0 peringatan. Build mandiri 836.433 byte identik dengan `dist/index.html`. Playtest Chrome mencakup 15 orang di warnet, transaksi, antrean, gangguan PC, keluar dari kursi, pembersihan, tiga viewport, pemuatan data v0.6 dan fallback Canvas.
- Tiga tur 20 detik per mode dan per build di i5-1035G7 dengan Intel Iris Plus. Median FPS Phase 03 → 04 pada Low 35,99 → 35,99, Medium 44,85 → 44,79 dan High 55,19 → 55,79. Median P99 High naik dari 34,0 ke 49,1 ms. Profil lonjakan, uji iQOO Z9 5G fisik, kontak jari individual dan pengambilan headset dari penyangga masih terbuka.

# 0.7 · Phase 03 — Premium Gaming Cafe · 30 Desember 2026

[Mainkan Sore.net](../Sore-Net-07.html) · [Galeri 14 foto dan lima pembanding](interior/index.html) · [Laporan interior, pengujian dan performa](PHASE_03_INTERIOR_REPORT.md)

- Melanjutkan checkpoint lokal Phase 02. Konter melengkung, layar billing, enam pecahan, printer, bar kopi, kulkas kaca dan ruang tunggu sudah terpasang. Area PC mendapat monitor berlengan, partisi, kabel, headset, nomor meja dan empat aktivitas di layar. Plafon bertingkat, AC, ventilasi, poster orisinal dan panel akustik melengkapi ruangan.
- Pelanggan masuk dari samping kursi PC yang bergeser dan bergantian melewati bagian depan sofa PS. Batas furnitur dan jalur otomatis diperbarui. Ekonomi, durasi transaksi, simpanan v4, pencahayaan, material dan fallback Canvas tetap didukung.
- 70/70 tes lulus. Build mandiri 259.487 byte identik dengan `dist/index.html`. Chrome offline lulus pada tiga viewport, termasuk simulasi sentuh, transaksi, kunjungan ke PC 06, PS, pemeriksaan simpanan lama dan fallback WebGL ke Canvas.
- Tiga tur 20 detik per preset pada i5-1035G7 dan Intel Iris Plus menghasilkan median Low 34,29 FPS, Medium 39,46 FPS dan High 45,04 FPS. High pernah mencapai 44,84 FPS dengan median P99 83,7 ms. Uji iQOO Z9 5G fisik, profil lonjakan waktu frame dan tabrakan antarkarakter saat banyak pelanggan berpapasan masih terbuka.

# 0.7 · Phase 02 — Material & Texture HD · 30 Desember 2026

[Bandingkan tujuh sudut kamera](materials/index.html) · [Laporan material, asal aset dan benchmark](PHASE_02_MATERIAL_REPORT.md)

- Dari checkpoint lokal `b00c92c`, HTML mandiri `Sore-Net-07.html` kini memakai delapan material prosedural, PBR hibrida, atlas 1024 × 512 dengan mipmap, normal, roughness, metallic dan AO. Casing, jahitan pelapis, bantalan, meja dan panel akustik mendapat detail jarak dekat. Pencahayaan Phase 01, fallback Canvas, ekonomi dan simpanan v4 dipertahankan.
- 57/57 tes lulus. Build identik dengan `dist/index.html`. Chrome offline lulus pada tiga viewport, termasuk transaksi dan PS. Uji tambahan memeriksa data lama, pergantian kualitas, rute toko serta kehilangan konteks WebGL.
- Tiga tur 20 detik per preset di setiap fase pada i5-1035G7 dan Intel Iris Plus. Median FPS Phase 01 → Phase 02 untuk Low 35,41 → 35,61, Medium 42,49 → 42,04, High 53,14 → 50,74. P99 High naik dari 50,3 menjadi 66,9 ms. Pantulan bersifat analitis. Profil lonjakan waktu frame dan uji fisik iQOO Z9 5G masih terbuka.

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
