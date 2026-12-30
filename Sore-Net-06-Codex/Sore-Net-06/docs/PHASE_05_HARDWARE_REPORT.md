# Sore.net v0.7 · Phase 05 — PS Lounge dan simulasi PC

31 Desember 2026 · [Buka game](../Sore-Net-07.html) · [Lihat 33 foto](hardware/index.html) · [Catatan pengujian](hardware/playtest.json) · [Data performa](hardware/hardware-bench.json)

## Hasil utama

Pemain dapat menyaksikan dua pelanggan menyewa konsol, menonton serangan dari kamera TV, melihat reaksi di sofa, lalu menyervis stik yang macet. Di bengkel, komponen bisa dipilih langsung pada model 3D. Meja rakit, gudang dan mesin yang disewakan menggunakan persediaan yang sama.

| [Siaran pertandingan](hardware/mouse-siaran.jpg) | [Dua pemain bereaksi setelah gol](hardware/mouse-selebrasi.jpg) |
| --- | --- |
| ![Sore unggul di layar TV](hardware/mouse-siaran.jpg) | ![Pemenang mengangkat stik, lawan menunduk](hardware/mouse-selebrasi.jpg) |
| [Meja Gaming](hardware/mouse-meja-gaming.jpg) | [Komponen saat diurai](hardware/mouse-urai.jpg) |
| ![Monitor ultrawide dan pendingin cair](hardware/mouse-meja-gaming.jpg) | ![VGA terpisah dari papan utama](hardware/mouse-urai.jpg) |

## Cara mencoba

| Tujuan | Kontrol |
| --- | --- |
| Membuka lounge | **P** atau **Usaha → Pojok PS**. Pilih Ruangan, Layar TV, Pemain atau Lihat stik. |
| Menjalankan rental | Beli lima barang, tekan **R** di dalam ruangan, terima uang Rp20.000 dan berikan Rp8.000. Tekan **P → Tonton** untuk melihat laga tanpa menahan waktu usaha. |
| Menangani gangguan | Jeda otomatis saat stik macet. Tekan **Buka casing → Bersihkan → Pasang & tes**. Sisa sewa tetap sama selama perbaikan. |
| Inspeksi | **I** atau **Usaha → Layanan PC → Detail**. Pilih PC dengan panah di samping nomornya. Ketuk komponen, pilih tab atau gunakan angka **1–5**. |
| Mengatur kamera | Seret mouse atau satu jari untuk memutar. Gunakan roda mouse, cubit dua jari atau tombol **− / +** untuk zoom. Tombol **Awal** atau **R** mengatur ulang kamera. |
| Membuka dan mengurai | **O** membuka panel, **X** mengurai atau menyatukan. Kedua operasi ini hanya mengubah tampilan. |
| Merakit | **T** atau **Usaha → Rakit PC**. Pilih tujuan, lalu CPU, RAM, VGA, SSD, PSU dari gudang. Jalankan tes nyala dan pasang rakitan. **Esc** keluar. |

## Lounge dan Bola Gang

[Lounge](../src/lounge.js) memiliki TV berukuran aktif 1,439 × 0,809 m atau diagonal 65 inci, bezel tipis, pencahayaan belakang, soundbar, subwoofer, rak kotak game, konsol, dua stik, karpet, sofa dengan bantalan dan jahitan, meja samping, partisi, jam WIB dan penghitung sisa rental. Partisi dan meja mendapat [batas benturan](../src/navigation.js) dengan jalur masuk sofa tetap terbuka. Judul dekoratif di rak tidak menambah game berbayar.

[Animasi siaran](../src/football.js) memakai gambar prosedural pada permukaan TV 3D. Ada 22 pemain, penonton, garis lapangan, bendera sudut, gawang berjaring, pergerakan kamera, umpan, tembakan, skor, waktu pertandingan dan selebrasi. Urutan pertandingan disusun untuk dua pelanggan dalam game. Tiga gol mengikuti waktu sewa, pemenang bergantian setiap laga. Tampilan menggunakan jam sewa 37 detik, termasuk perjalanan ke sofa. Skor dapat dihitung ulang setelah muat ulang tanpa menyimpan skor kedua.

[Pose pemain](../src/pose.js) memakai kerangka GLB Phase 04. Pergelangan diatur melalui IK, jari menekuk, dan stik mengikuti titik tengah kedua tangan. Analog dan tombol ikut bergerak. Saat gol, satu pelanggan mengangkat stik dan lawannya menunduk. Stik putih dan ungu memiliki D-pad, dua analog, pemicu dan tombol aksi. Panel servis memperlihatkan kontak saat casing terangkat.

Pembelian tetap Rp60.000 untuk konsol, Rp45.000 untuk TV, Rp12.000 untuk masing-masing stik dan Rp16.000 untuk Bola Gang. Total Rp145.000. Satu tiket berdua menghasilkan Rp12.000 sebelum upah otomasi. Pratinjau menggunakan pemain demo saat tak ada penyewa. Saat ada penyewa, panel menjeda permainan sampai pemain memilih Tonton atau kembali bermain. Jam usaha berjalan selama menonton, sehingga antrean tetap memerlukan perhatian.

## Tiga kelas PC

| Kelas | Modal | Sewa per jam | Beban / PSU | Perbedaan di meja |
| --- | ---: | ---: | ---: | --- |
| [Hemat](hardware/mouse-meja-hemat.jpg) | Rp30.000 | Rp4.000 | 123 / 150 W | Panel logam berventilasi, pendingin kecil, monitor standar, keyboard sederhana, lampu minimal |
| [Standar](hardware/mouse-meja-standar.jpg) | Rp45.000 | Rp5.000 | 193 / 240 W | Kaca samping, dua kipas RGB, monitor gaming, keycap mekanis |
| [Gaming](hardware/mouse-meja-gaming.jpg) | Rp75.000 | Rp8.000 | 338 / 400 W | Kaca panoramik, blok pendingin cair, selang dan radiator, RAM RGB, VGA tiga kipas, ultrawide, kamera, mouse bercahaya dan sandaran tangan |

Aturan [ekonomi](../src/core.js) memakai harga masing-masing komponen. Kelas rakitan campuran mengikuti komponen terendah dari CPU, RAM, VGA dan SSD. Daya PSU diperiksa terpisah. Mekanisme peringatan dan pilihan lama untuk memasang dengan risiko PSU lemah tetap tersedia.

## Perakitan, persediaan dan perawatan

- [Model casing](../src/chassis.js) menyimpan titik pemasangan bersama untuk meja, animasi dan sorotan komponen. [Inspeksi](../src/inspection.js) memproyeksikan batas tiap komponen untuk pemilihan, memisahkan input kamera bengkel dari gerak pemain dan memakai perspektif yang menyesuaikan ruang di luar panel. Penutup berputar pada engsel. Urai 3D memperlihatkan lima komponen sekaligus.
- Keranjang dibayar satu kali di kasir toko. Pemasangan di bengkel mengurangi stok. Pembatalan, pembongkaran, pelepasan maupun penggantian mengembalikan bagian lama. Memasang PC dari rakitan yang sudah dibayar tidak memotong kas lagi. Penggantian tidak mengambil komponen dari mesin yang disewa. Setidaknya satu PC lengkap harus tersisa.
- Debu terlihat pada komponen. Ganti pasta mengangkat blok pendingin sementara. Rapikan kabel menarik kabel ke kanal samping. Kedua tindakan merupakan layanan gratis. Tombol tes nyala pada inspeksi menjalankan tes 4,2 detik. Meja rakit memerlukan hasil pengecekan daya sebelum pemasangan.
- Simpanan tetap v4. Dua atribut opsional, `paste` dan `cabled`, menyimpan kondisi pasta dan kabel per mesin. Data lama memakai kondisi awal pasta 100% dan kabel belum dirapikan. Sewa PC mengurangi kondisi pasta 11 poin. Layar memperkirakan watt saat diam dan beban penuh saat disewa atau dites. Suhu simulasi dipengaruhi beban, debu, kondisi pasta dan penataan kabel. Aturan kerusakan, harga, durasi sewa dan upah tetap mengikuti sistem lama.

## Aset dan kinerja render

Seluruh perangkat, bahan, komponen, kemasan dan pertandingan baru dibuat lewat kode orisinal di proyek. Model perangkat dirakit dari geometri yang dapat dipisah dan digerakkan pada renderer WebGL 2 yang sudah ada. Karakter memakai kembali [warga.glb](../assets/README.md). Tidak ada model, merek game, rekaman pertandingan, musik, atau aset visual eksternal baru. Tidak ada dependensi jaringan untuk bermain.

Kipas menggunakan tekstur bilah bersama yang diputar shader. Casing terperinci aktif dalam jarak 3,67 m pada Medium dan High atau 1,86 m pada Low. Jarak lebih jauh memakai tampilan sederhana yang disimpan di cache. TV memakai gambar hingga 960 × 540 dengan pembaruan maksimum 16 kali per detik, atau 512 × 288 dan 8 kali per detik pada jarak jauh. Ini terpisah dari FPS tampilan dunia. Canvas tetap menyediakan inspeksi perspektif dan interaksi stok dengan bahan dan bayangan sederhana.

## Pengukuran performa

Pengujian di laptop Intel Core i5-1035G7, Intel Iris Plus melalui ANGLE D3D11 dan RAM kelas 8 GB. Chrome 159.0.8154.113 headless memakai WebGL 2 perangkat keras pada viewport 1366 × 768. Tiga putaran berurutan Low → Medium → High, halaman baru tiap pengukuran, pemanasan 1,2 detik, tur 20 detik. [Tur](../src/probe.js) memuat enam PC, antrean, dua pegawai dan sewa PS yang dimulai pada detik keenam. Waktu pertandingan selama tur sekarang ikut berjalan. Hasil ini menggambarkan beban Phase 05 dan tidak langsung sebanding dengan laporan sebelumnya.

FPS dihitung dari jumlah frame dibagi total durasi interval. P50, P95 dan P99 adalah persentil waktu antarframe setelah pembatas FPS, diukur dalam milidetik. Ringkasan memakai median dari tiga pengukuran tiap metrik. Resolusi dunia adaptif, HUD mengikuti ukuran layar.

| Preset | FPS | P50 ms | P95 ms | P99 ms | Resolusi dunia |
| --- | ---: | ---: | ---: | ---: | --- |
| Low · Hemat | 35,91 | 33,3 | 33,7 | 33,8 | 962×541 |
| Medium · Sedang | 43,89 | 16,9 | 33,7 | 34,1 | 1194×671 – 1327×746 |
| High · Tinggi | 55,14 | 16,7 | 33,4 | 50,1 | 929×522 – 1243×699 |

| Preset | Putaran | Frame | FPS | P50 ms | P95 ms | P99 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Low · Hemat | 1 | 719 | 35,91 | 33,3 | 33,7 | 33,9 |
| Low · Hemat | 2 | 719 | 35,91 | 33,3 | 33,7 | 33,8 |
| Low · Hemat | 3 | 718 | 35,89 | 33,3 | 33,7 | 33,8 |
| Medium · Sedang | 1 | 895 | 44,70 | 16,9 | 33,7 | 34,0 |
| Medium · Sedang | 2 | 872 | 43,59 | 16,8 | 33,7 | 34,1 |
| Medium · Sedang | 3 | 878 | 43,89 | 16,9 | 33,7 | 34,2 |
| High · Tinggi | 1 | 1087 | 54,34 | 16,7 | 33,4 | 50,2 |
| High · Tinggi | 2 | 1109 | 55,44 | 16,7 | 33,3 | 49,5 |
| High · Tinggi | 3 | 1103 | 55,14 | 16,7 | 33,4 | 50,1 |

Pengukuran [lengkap](hardware/hardware-bench.json) mencatat resolusi terendah High 929 × 522 pada putaran pertama dan ketiga. Frame lambat mendekati 50 ms masih terasa meski rata-rata FPS berada dalam target. Pengukuran ini menggunakan jeda antarframe di browser. Biaya CPU, GPU dan penjadwalan layar belum diukur secara terpisah.

## Verifikasi

**Hasil akhir** — `npm.cmd test` lulus 85/85, tanpa tes dilewati. `npm.cmd run build` menghasilkan `Sore-Net-07.html` dan `dist/index.html` yang identik, masing-masing 867.319 byte. SHA-256 keduanya `149EA8AC530A5212D905EB2B4BB219E5EA37EE8D3861365244EE59652213B072`. Build Phase 04 sebelumnya 836.433 byte.

### Alur bermain

[Pengujian browser](../tools/check-hardware.cjs) menjalankan skenario dengan mouse 1366 × 768 dan simulasi sentuh 390 × 844. Pengujian memakai salinan dalam memori dengan kas uji Rp400.000, PC berdebu, jam yang bisa dilangkahkan dan pembacaan posisi tombol. Pembelian, penggantian bagian, pembayaran dan perbaikan dijalankan melalui masukan pemain. Pada game baru, saldo awal tetap Rp20.000. Alat uji tidak masuk HTML produksi.

| Pemeriksaan | Hasil pada kedua alur |
| --- | --- |
| Toko, keranjang dan kasir | Tiga paket senilai Rp150.000 dibayar sekali. Setiap jenis komponen berjumlah satu. Saldo menjadi Rp250.000. |
| Kamera dan pemilihan | Seret, roda mouse atau cubit dua jari, tombol zoom, reset, buka atau tutup panel, urai dan satukan. Kelima bagian dapat dipilih langsung di model. Kamera ruangan tetap di posisi awal selama inspeksi. |
| Perawatan | Pada PC Standar uji dengan daya diam 46 W, membersihkan CPU, mengganti pasta dan merapikan kabel mengubah indikator suhu simulasi dari 61 °C menjadi 40 °C. |
| Pergantian kelas | Semua bagian Standar dikembalikan ke gudang. Lima komponen Gaming diambil dari stok dan diuji pada 338 W. Tombol lepas saat slot kosong dan tes nyala saat PC belum lengkap dinonaktifkan. |
| Meja rakit | Lepas terakhir, bongkar semua, rakit PC Hemat baru, tes dan ganti satu PC dengan Standar. Lima komponen Gaming masuk kembali ke gudang. Jumlah PC akhir lima. Kas tetap Rp250.000. |
| Lounge | Pratinjau tidak menambah barang. Ketukan ganda pada tiap pembelian menghasilkan tepat lima perangkat dan saldo Rp105.000. |
| Rental pertama | Rp117.000 setelah pembayaran. Dua pelanggan memegang stik. Gol mengubah skor menjadi 1–0, pemain merespons berlawanan. Jeda menahan sisa sewa, laga dilanjutkan hingga 2–1. |
| Rental kedua | Saat stik macet, buka casing, bersihkan kontak dan pasang kembali. Sisa sewa tidak berkurang selama servis. Laga selesai 1–2. Satu perbaikan, dua tiket, pendapatan Rp24.000, saldo akhir Rp129.000. |
| Muat ulang | Stok, perakitan, isi PC, data lounge, pendapatan dan kas kembali sesuai data tersimpan. Tidak ada kesalahan WebGL yang dilaporkan. |

[Lima tes tambahan](../tests/hardware.test.mjs) mencakup konservasi persediaan semua 15 kombinasi bagian dan kelas, pemeriksaan penyimpanan kondisi mesin, perilaku saat disewa, posisi pemasangan, gol melewati garis, skor bergantian dan pemulihan sewa yang tertahan akibat gangguan.

### HTML produksi tanpa perubahan

- Chrome membuka berkas lokal tanpa koneksi internet. Pelepasan dan pemasangan VGA, perapian kabel, boot, muat ulang dan kehilangan konteks WebGL saat inspeksi berhasil. Di Canvas, RAM bisa dilepas dan dikembalikan tanpa perubahan kas.
- [Pengujian tiga viewport](../tools/browser.cjs) lulus pada 1366 × 768, 390 × 844 dan 740 × 360, termasuk pratinjau dan pembelian stik, kasir dan muat ulang. Ketiga ukuran ini mencakup dua orientasi sentuh.
- [Regresi interior](../tools/check-interior.cjs) lulus untuk transaksi, duduk, keluar dari PC 06, kebersihan, bengkel dan kembali ke kasir. [Regresi renderer](../tools/check-lighting.cjs) lulus untuk data v0.6, pergantian preset, jalan ke toko dan fallback Canvas.
- [Galeri offline](hardware/index.html) dapat menampilkan 33 gambar. Pengujian mencakup pemilihan adegan, pergantian antara tangkapan desktop dan sentuh, navigasi panah, dan lebar 390 piksel.

## Temuan dan batas pengujian

- Kamera awal pernah memotong stik dan tangan pada layar sempit. Proyeksi kini mengikuti area yang tersisa di samping atau di atas panel. Posisi kamera untuk meja rakit juga diatur ulang saat masuk dari inspeksi.
- Uji browser memperlihatkan antrean tetap berjalan saat menonton. Jika kasir ditinggal tanpa pegawai, pelanggan dapat pergi. Pada skenario dua pertandingan, uji menunggu pelanggan selanjutnya benar-benar sampai di kasir.
- Animasi TV berupa siaran prosedural dengan pola tiga gol dan hasil bergantian. Pemain mengelola rental, sementara dua pelanggan di sofa yang memainkan pertandingan. Jari mengikuti tekukan bersama pada rig Phase 04. Belum ada pelacakan tekanan per jari.
- Pengukuran watt dan suhu merupakan model simulasi permainan. Pasta dan pengikatan kabel tidak memerlukan pembelian tambahan. Layanan ini memengaruhi indikator suhu dan tampilan kabel. Aturan gangguan panas lama tetap berlaku.
- Input sentuh menggunakan emulasi Chrome desktop. iQOO Z9 5G fisik, kondisi termal pada sesi panjang dan penyebab lonjakan P99 High belum diverifikasi. Mode Canvas menggunakan bentuk yang lebih sederhana tanpa transparansi kaca WebGL.

## Menjalankan ulang pengujian

Dari folder proyek dengan Node.js 22+ dan Chrome lokal. Sesi ini memakai Node.js 24.22.0 serta Playwright 1.66.1 di folder sementara. Pemasangan Playwright hanya diperlukan untuk alat pengujian browser.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd install --prefix "$env:TEMP/sore-audit06" --no-audit --no-fund --ignore-scripts playwright@1.66.1
$env:NODE_PATH="$env:TEMP/sore-audit06/node_modules"
$env:CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
node tools/check-hardware.cjs
node tools/browser.cjs
node tools/check-interior.cjs
node tools/check-lighting.cjs
node tools/lighting.cjs hardware bench 3
```

Gunakan `node tools/check-hardware.cjs --offline` untuk memeriksa berkas produksi dan galeri saja. Pengukuran performa dan pengujian skenario akan menulis ulang data masing-masing di `docs/hardware`.

Pekerjaan berhenti di Phase 05. Tidak ada commit, push atau deploy.

