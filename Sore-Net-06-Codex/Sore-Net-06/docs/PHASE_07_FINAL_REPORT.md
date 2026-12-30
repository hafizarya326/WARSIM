# Sore.net v0.7 · Phase 07 — Menu, tutorial dan pengujian akhir

31 Desember 2026 · [Mainkan HTML mandiri](../Sore-Net-07.html) · [Galeri tampilan](final/index.html) · [Panduan bermain](../README.md)

## Coba dari awal

Pilih **Tutorial interaktif**. Terima Rp10.000 dari Raka dengan **E**, ambil Rp5.000 dengan **3** dan serahkan dengan **Enter**. Gunakan **M** untuk berjalan ke Toko Rakit PC di seberang taman. Di dalam toko, buka petunjuk rak dengan **E**. Tekan **1** untuk menuju rak CPU, **E** untuk melihat barang, lalu **1** untuk memilih CPU Hemat. Sesampainya di kasir, buka keranjang dengan **E** dan konfirmasi dengan **Enter**. Sisa kas latihan Rp16.000. Pilih **Selesai** untuk kembali ke menu.

| [Menu awal](final/menu.jpg) | [Kasir](final/tutorial.jpg) | [Pilihan komponen](final/tutorial-shelf.jpg) |
| --- | --- | --- |
| ![Menu dengan latar warnet](final/menu.jpg) | ![Tutorial pembayaran pertama](final/tutorial.jpg) | ![Pilihan VGA untuk latihan](final/tutorial-shelf.jpg) |

## Perubahan dalam permainan

- **Pembukaan.** Indikator pemuatan mengikuti lima pekerjaan aktual, mulai dari huruf, renderer dan karakter hingga tekstur dan adegan awal. Kamera menu bergerak di warnet terpisah pada sore hari. Preferensi sistem untuk mengurangi gerakan menghentikan ayunan kamera dan transisi menu.
- **Sesi.** Menu awal menampilkan hari, kas dan transaksi jika ada simpanan. Permainan baru meminta konfirmasi saat ada progres, dengan fokus awal pada Batal. **Jeda → Menu awal** menyimpan sesi. Tombol Lanjutkan mengembalikan kamera dalam sesi browser yang sama. Membuka ulang HTML memulai kamera di kasir.
- **Tutorial.** Latihan memakai sesi sementara. Kasir memakai aturan pembayaran asli. Setelah pemain mencapai toko, petunjuk membuka kelima rak. Pilih satu komponen, berjalan ke kasir dan bayar. Layar menampilkan sisa kas dan konfirmasi bahwa barang masuk gudang latihan. Pemain bisa membatalkan perjalanan, berpindah rak sebelum memilih barang atau meninggalkan latihan. Pengaturan grafis dan audio tetap milik perangkat.
- **Antarmuka.** HUD menggabungkan kas, reputasi, ketersediaan PC, jam dan aksi terdekat. Petunjuk kontrol awal hilang setelah sepuluh detik aktif. Laci menampilkan tagihan, uang diterima, uang di tangan dan jumlah lembar per pecahan. Petunjuk memperlihatkan pengurangan nominal. Pada ponsel, tombol aksi berada di sebelah kanan stik dan laci berubah susunan saat layar berputar.
- **Simpanan.** Kunci progres tetap `sorenet-3d-v4`. Impor memvalidasi data lama dan hasil migrasi sebelum menawarkan penggantian. Berkas yang gagal dibaca atau melebihi 18.000 byte ditolak. Jika penyimpanan lokal diblokir, unduh cadangan melalui **Jeda → Simpanan** sebelum menutup tab.

## Pengaturan

Preset dapat dipilih dari menu awal dan menu jeda. **Auto Detect** memilih Potato tanpa akselerasi, pada perangkat dengan paling banyak dua inti logis atau memori terlapor paling banyak 2 GB. Perangkat seluler dan perangkat di bawah enam inti logis atau 6 GB mendapat Low jika tidak termasuk kelompok Potato. Selebihnya mendapat Medium. Browser dapat membatasi informasi ini. Ultra tersedia pada desktop terakselerasi dengan sedikitnya delapan inti logis, memori terlapor 8 GB, ukuran tekstur maksimum 8.192 dan dukungan sedikitnya empat sampel.

| Preset | Anggaran dasar WebGL | Skala awal | Bayangan | Penghalusan | Keramaian | Batas FPS |
| --- | ---: | ---: | --- | --- | --- | ---: |
| Potato | 355.000 piksel | 80% | Mati | Mati | Sepi | 30 |
| Low | 520.000 piksel | 100% | 384² | Mati | Sepi | 36 |
| Medium | 990.000 piksel | 100% | 768² | Tepi | Sedang | 45 |
| High | 2.100.000 piksel | 100% | 1.024² | Tepi dan MSAA | Ramai | 60 |
| Ultra | 3.100.000 piksel | 110% | 1.536² | Tepi dan MSAA | Ramai | 60 |

Resolusi aktual mengikuti ukuran layar, kerapatan piksel, skala render 50–120% dan resolusi dinamis. MSAA mengikuti dukungan perangkat, jumlah piksel dan beban render. Bayangan, penghalusan, tekstur, keramaian, refleksi, bloom, batas FPS, volume 0–100% dan sensitivitas 25–200% dapat diubah sendiri. Terapkan untuk menyimpan perbedaan dari preset di `sore-options-07`. Batal atau **Esc** membuang perubahan panel.

Canvas menjadi jalur cadangan jika WebGL 2 tidak tersedia atau terputus. Auto Detect juga memilih Canvas saat mendeteksi SwiftShader atau llvmpipe. Efek khusus GPU dan pilihan keramaian dinonaktifkan di Canvas. Pengaturan skala, batas FPS, resolusi dinamis, volume dan sensitivitas tetap tersedia.

## Verifikasi

- **97/97 tes Node lulus.** Tes mencakup transaksi tunggal, pemulihan dari saldo nol, migrasi v2 dan v3, penolakan simpanan rusak, batas grafis serta build mandiri. `Sore-Net-07.html` dan `dist/index.html` identik, 919.091 byte. SHA-256 `85313B93DD862C1E4DCFE63286FA1BF5CCC2C3D68CA97903C802E6E3EE35B436`.
- **[11 skenario Chrome offline](final/checks.json).** Tidak ada galat yang tercatat atau permintaan HTTP/HTTPS. Lima tahap pemuatan mencapai 100%. Fokus keyboard, penerapan dan pembatalan preferensi, rotasi layar saat pembayaran, jeda saat berpindah tab, konfirmasi permainan baru dan galeri 18 foto lulus.
- **Latihan terpisah.** Keyboard memilih VGA Standar dan membayar Rp12.000 tanpa membuat simpanan. Emulasi sentuh memilih CPU Hemat dan membayar Rp9.000 saat ada simpanan. Data utama tetap sama setelah latihan dan kas serta stok tetap sama ketika permainan dilanjutkan. Keluar di tengah latihan juga diuji.
- **Pembayaran dan cadangan.** Memilih keenam nominal memberi kembalian berlebih. Rp2.000 terlalu sedikit. Hanya Rp5.000 yang diterima untuk pesanan pertama. Menekan Enter dua kali menghasilkan satu transaksi dan kas Rp25.000. Ekspor, penolakan JSON rusak termasuk data v2 yang tidak valid, impor saldo nol dengan konfirmasi dan pemulihan cadangan berhasil.
- **Tanpa penyimpanan lokal dan WebGL.** Pada halaman uji terisolasi, Chrome menolak akses penyimpanan dan pembuatan konteks WebGL 2. Canvas memilih Potato, menonaktifkan kontrol khusus WebGL dan tetap melayani transaksi pertama. Progres sementara tetap tersedia di menu awal selama halaman masih terbuka.
- **Regresi fase sebelumnya.** PS, kasir dan muat ulang lulus pada 1366 × 768, 390 × 844 dan 740 × 360. Pengujian lain mencakup data v0.6, pergantian preset, kehilangan konteks WebGL di warnet dan saat inspeksi, [13 langkah karakter](final/characters.json), [perakitan dan dua laga PS](final/hardware.json), perjalanan melalui taman dan kelima ruko, antrean motor serta kanal audio. Sebagian skenario menggunakan kondisi uji dan kemajuan waktu terkontrol di salinan dalam memori.
- **Batas pengujian.** Belum ada pengujian HP fisik, Firefox, Safari atau penilaian suara lewat speaker dan headphone. Seluruh pengujian dilakukan lokal. Tidak ada publikasi atau deploy.

### Sesi panjang

[Data 17 sampel](final/soak.json) · Low, batas 24 FPS, Chrome offline 1366 × 768. Skrip menggunakan modal uji Rp200.000, satu transaksi awal, Dini dan Bimo. Waktu berjalan normal. Skrip memandu perjalanan ke toko dan kembali, serta membuka layanan saat PC bermasalah.

| Indikator | Hasil |
| --- | ---: |
| Durasi nyata / waktu simulasi tersimpan | 903,88 / 901,34 detik |
| Transaksi akhir / pelanggan pergi | 51 / 4 |
| Meja dibersihkan / perbaikan | 47 / 8 |
| Simpanan lolos validasi / sampel dengan galat WebGL | 17 / 0 |
| Node DOM / pendengar peristiwa | 434 / 38 pada setiap sampel |
| Heap JS setelah pembersihan memori | 3,39 MiB di awal, 5,43 MiB pada menit ketiga, 5,70 MiB di akhir |

Pengujian ini dimulai dari build Phase 07 awal, SHA-256 `FC6B381561AA7E62C8522EF6A7A27F089A48EEBD03956F38357DD4EA460B5689`, sebelum perbaikan alur toko dalam tutorial dan validasi impor. Skrip menguji sesi usaha biasa. Alur tutorial, impor dan regresi browser diuji terpisah pada build akhir. Sampel heap tidak mencakup seluruh penggunaan RAM atau memori GPU. Satu sesi 15 menit belum cukup untuk menilai kebocoran jangka panjang.

## Pengukuran performa

Laptop Intel Core i5-1035G7, Intel Iris Plus Graphics, RAM 8 GB, Chrome 159.0.8154.113 headless di Windows. Setiap kondisi memakai tiga konteks baru. Setelah pemanasan 1,1 detik, skrip menjalankan lintasan kamera Tes HP selama delapan detik dengan lintasan 20 detik yang dipercepat. Adegan berisi enam PC, dua pemain PS dan dua pegawai. Pengukuran memakai salinan HTML di memori. Kode pencatat tidak dimasukkan ke berkas produksi.

Setiap kolom melaporkan median dari tiga putaran. FPS dihitung dari jumlah frame dibagi durasi. **1% low** mengonversi rata-rata waktu 1% frame paling lambat ke FPS. **P99** adalah persentil ke-99 waktu antarframe. Durasi muat dihitung sejak navigasi hingga menu siap, atau hingga adegan pertama siap pada v0.6. Browser memakai resolusi adaptif dan batas FPS masing-masing preset. Angka ini tidak mengukur biaya GPU pada resolusi tetap.

### Desktop WebGL 2

[24 tur 1366 × 768, DPR 1](final/perf-desktop.json) · Pengujian desktop berjalan setelah sesi panjang dan pengujian browser lainnya selesai. Setiap baris menggunakan lintasan yang sama. Adegan v0.7 menyertakan karakter berkerangka dan pertandingan bergerak.

| Versi dan preset | FPS | 1% low | P99 (ms) | Muat (ms) | Draw call / frame | Segitiga / frame | Tekstur (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| v0.6 Hemat | 29,83 | 25,38 | 34,0 | 852 | 37,85 | 99.968 | 74,41 |
| v0.6 HD | 29,77 | 22,29 | 34,3 | 888 | 37,81 | 124.797 | 74,41 |
| v0.7 Potato | 29,96 | 25,36 | 33,9 | 2.257 | 52,98 | 93.770 | 75,65 |
| v0.7 Low | 35,95 | 25,42 | 33,9 | 2.011 | 55,33 | 105.128 | 76,21 |
| v0.7 Medium | 43,72 | 26,30 | 33,9 | 2.047 | 60,14 | 132.247 | 86,13 |
| v0.7 High | 50,80 | 17,49 | 33,8 | 2.008 | 60,20 | 131.331 | 87,39 |
| v0.7 Ultra | 46,18 | 9,96 | 50,2 | 2.025 | 60,53 | 131.653 | 90,91 |
| v0.7 Auto Detect → Medium | 43,81 | 26,85 | 33,9 | 2.071 | 60,10 | 132.169 | 86,13 |

**Rekomendasi untuk laptop ini.** Gunakan Auto Detect atau Medium. High paling cepat secara rata-rata, tetapi 1% frame terberatnya lebih lambat. Ultra menambah beban bayangan dan resolusi sehingga 1% low turun hingga 7,75 FPS pada putaran ketiga. Low bertahan di 35,95 FPS pada ketiga tur. Sebagai pembanding, loop v0.6 dibatasi sekitar 30 FPS. Waktu muat median v0.7 Medium sekitar 2,05 detik, sedangkan v0.6 HD sekitar 0,89 detik. Ukuran berkas naik dari 205.394 menjadi 919.091 byte.

Jumlah panggilan gambar dan segitiga mencakup semua tahap render. Estimasi puncak tekstur menghitung empat byte per piksel termasuk tingkat mip yang dibuat, tanpa buffer geometri, renderbuffer MSAA atau memori driver. Data mentah juga memuat ukuran buffer aktual, heap JS di akhir tur, P50 dan P95. Berkas `pilot-*.json` berasal dari percobaan singkat sebelumnya dan tidak ikut dalam median.

### Emulasi sentuh

[15 tur 390 × 844, DPR 2](final/perf-mobile.json) · GPU dan CPU laptop yang sama. Uji sesi panjang berjalan bersamaan.

| Preset | FPS | 1% low | P99 (ms) | Muat (ms) |
| --- | ---: | ---: | ---: | ---: |
| Potato | 29,83 | 22,26 | 33,9 | 4.278 |
| Low | 35,95 | 25,40 | 33,9 | 2.620 |
| Medium | 41,60 | 19,87 | 33,9 | 2.496 |
| High | 45,56 | 8,23 | 66,9 | 2.433 |
| Auto Detect → Low | 35,38 | 17,93 | 50,2 | 2.700 |

Low memberi 1% low tertinggi di emulasi. High sempat mencapai P99 117,3 ms pada putaran kedua. Perbedaan hasil Auto Detect dan Low mencerminkan variasi antarputaran pada profil yang sama. Uji iQOO Z9 5G fisik masih diperlukan untuk menilai kecepatan, respons sentuhan dan panas.

### Canvas tanpa WebGL

[15 tur Canvas 1366 × 768](final/perf-software.json) · Chrome dijalankan dengan `--disable-webgl`. Uji sesi panjang berjalan bersamaan.

| Preset | FPS | 1% low | P99 (ms) | Muat (ms) |
| --- | ---: | ---: | ---: | ---: |
| Potato | 29,33 | 14,96 | 66,8 | 2.477 |
| Low | 33,70 | 16,08 | 50,4 | 2.430 |
| Medium | 33,45 | 11,21 | 67,0 | 2.552 |
| High | 36,20 | 10,56 | 67,0 | 2.530 |
| Auto Detect → Potato | 29,65 | 17,96 | 50,2 | 2.489 |

Pada Canvas, Low dan Potato memakai resolusi hemat. Batas FPS dan skala masih memengaruhi hasil. High sempat turun ke 23,62 FPS pada putaran ketiga. Perbandingan antarpreset Canvas tidak mencakup biaya efek WebGL.

## Mengulang pengujian

Gunakan Node.js 22+ dari folder proyek. Build dan tes inti tidak memerlukan dependensi tambahan. Pengujian browser di sini memakai Node.js 24.22.0, Playwright 1.66.1 dan Chrome lokal dengan WebGL 2 terakselerasi. Ikuti [panduan Codex](../MULAI-CODEX.md) untuk menyiapkan Playwright. Jalankan pengukuran satu per satu untuk mengurangi pengaruh beban lain. Foto dan data di `docs/final/` akan diperbarui.

```powershell
npm.cmd test
npm.cmd run build
$env:CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
npm.cmd run test:browser
npm.cmd run test:final
npm.cmd run test:soak
npm.cmd run perf -- desktop 3 8
npm.cmd run perf -- mobile 3 8
npm.cmd run perf -- software 3 8
```
