# Sore.net v0.7 · Phase 03 — Premium Gaming Cafe

30 Desember 2026 · [Mainkan HTML mandiri](../Sore-Net-07.html) · [Tur interior dan pembanding](interior/index.html) · [Data sembilan tur](interior/interior-bench.json)

## Interior yang bisa dilihat pemain

| Area | Perubahan |
| --- | --- |
| Kasir | Konter walnut dengan ujung setengah lingkaran, kisi kayu, pegangan kuningan dan garis lampu amber. POS menampilkan nomor transaksi, nama pelanggan, PC dan kelas atau PS, pesanan, tagihan dan tunai dari `order(s)`. Di depan operator ada laci dengan penjepit enam pecahan, kunci, printer termal, keyboard berlampu, alas, mouse dan kabel. |
| Bar | Papan digital menampilkan tiga tarif per jam dari `rates`, harga es teh, mi rebus dan PS. Rak berisi sembilan kemasan, mesin espresso, cangkir dan gelas bertumpuk. Kulkas memakai 20 botol dalam empat tingkat, rak, pegangan serta lapisan kaca transparan pada WebGL. |
| Area PC | Monitor tipis pada lengan berengsel, lampu di belakang layar, lubang dan baki kabel, panel pemisah berlapis peredam, ID di sisi depan, headset dan dudukan, keyboard, mouse serta deskmat. Kursi mempertahankan penyangga pinggang dan kaki lima roda. |
| Ruang | Plafon bertingkat dengan kisi walnut, strip tersembunyi, lampu tanam, ventilasi dan AC. Jendela besar dan kisi matahari Phase 01 dipertahankan. Dinding kasir memadukan beton, panel geometris dan logo Sore.net. Sisi tunggu berisi dua bean bag, meja, ponsel, minuman, tanaman dan poster. Tempat sampah ada dekat bar. |

Pencahayaan layar PC mengikuti warna aktivitas. Ada balapan, platform, ruang kerja dan pertandingan Bola Gang. Tiga ilustrasi pertama bersifat statis dan pertandingan memakai animasi lama. Saat PC menganggur, kotor, rusak, boot atau komponennya kurang, tampilan status lama tetap diutamakan. POS membaca transaksi yang sama dengan HUD. Printer, bar dan ruang tunggu merupakan properti visual. Tidak ada transaksi baru, perubahan harga, upah, durasi sewa, format simpanan v4 atau ketergantungan jaringan.

## Skala, navigasi dan tabrakan

- Satuan dunia dalam meter. Mata pemain 1,64 m, meja PC 0,79 m, konter sekitar 1,06 m dan bidang layar PC 0,89 × 0,50 m. Posisi enam meja dan dua tempat duduk PS di data permainan tetap sama.
- `src/navigation.js` mendefinisikan batas persegi panjang dan lingkaran, jarak bebas, jalur, dan pose. Gerak manual dipecah menjadi langkah maksimal 9 cm. Kamera memakai radius 23 cm dan menyisihkan seluruh lintasan kursi termasuk ruang ekspansi. Pencarian jalan otomatis menggunakan kisi 25 cm agar lorong di antara dua baris dapat dilalui.
- Pelanggan mendekati kursi dari samping. Kursi bergeser 52 cm sebelum pelanggan masuk, lalu kembali mendekati meja. Posisi pinggul, lutut dan tangan mengikuti fase duduk. Animasi keluar menggunakan koordinat `exits` lama. Dua pemain konsol bergantian lewat depan sofa, dengan jalur keluar terpisah di pintu. Bimo dan pengunjung reguler melewati lorong yang bebas dari meja.
- Tes menyampel pusat badan dengan radius 31 cm setiap 10 ms untuk perjalanan masuk dan keluar enam PC serta dua tempat PS. Saat duduk, tes memeriksa posisi badan terhadap kursi dan meja secara terpisah. Pengujian juga mencakup jarak pasangan PS, jalur staf, batas furnitur, akses dari luar dan prioritas status layar. Ini adalah pengujian geometri dan lintasan deterministik. Tidak ada simulasi tabrakan per jari atau pemecah kerumunan dinamis. Kontak sesaat antarkarakter saat beberapa rombongan berpapasan masih mungkin terjadi.

## Teknologi dan asal aset

- `src/interior.js`, `src/interior-art.js`, `src/salon.js` dan `src/decor.js` membentuk furnitur, logo, label, layar dan properti dari geometri prosedural serta Canvas 2D. Ilustrasi **Jalur Senja** dan **Orbit Timur**, kemasan dan layar baru dibuat khusus untuk proyek ini. Tidak ada model, foto, audio, logo komersial atau tekstur pihak ketiga yang ditambahkan. Font proyek tetap dibundel dengan [OFL](../fonts/OFL.txt).
- WebGL 2 tetap menggunakan instancing, pencahayaan Phase 01 dan material Phase 02. Tekstur baru dibuat sekali dengan ukuran terbesar 1408 × 302 untuk bidang kayu melengkung. Layar aktivitas 512 × 288. POS memakai ulang objek tekstur GPU. Detail botol, kabel, headset dan kontak kursi menyesuaikan jarak. Silinder di luar bidang pandang dilewati.
- Jalur Canvas tetap tersedia. Pada jalur ini botol disederhanakan, panel kaca ditiadakan, lengkung menjadi lebih kotak dan kabel tipis, efek PBR serta cahaya WebGL tidak muncul.

## Galeri

[Galeri offline](interior/index.html) berisi 14 foto dari 13 posisi atau orientasi kamera. Tombol **Lihat Phase 02** tersedia untuk lima foto yang memiliki pasangan sudut, waktu dan preset sama di arsip Phase 02. Panah kiri dan kanan berpindah foto.

| Area | Foto dari Chrome |
| --- | --- |
| Kasir | [Tampilan awal](interior/interior-kasir-13.jpg) · [Konter](interior/interior-depan-17.jpg) · [POS](interior/interior-pos-16.jpg) |
| Fasilitas | [Bar](interior/interior-bar-17.jpg) · [Ruang tunggu](interior/interior-tunggu-17.jpg) · [Konsol](interior/interior-sofa-19.jpg) |
| PC | [Dua aktivitas](interior/interior-gaming-17.jpg) · [Perangkat](interior/interior-pc-16.jpg) · [Belakang monitor](interior/interior-lewat-17.jpg) |
| Arsitektur | [Pintu](interior/interior-senja-17.jpg) · [Plafon](interior/interior-plafon-17.jpg) |
| Suasana | [Siang](interior/interior-ruang-13.jpg) · [Sore](interior/interior-lorong-17.jpg) · [Malam](interior/interior-lorong-21.jpg) |

Gambar awal mempertahankan HUD. Foto lainnya memakai kamera terkontrol, profil uji terpisah dan HUD disembunyikan untuk memeriksa furnitur. Foto High pada skala penuh tidak mewakili setiap frame selama penyesuaian resolusi.

## Benchmark

Intel Core i5-1035G7, Intel Iris Plus Graphics, kelas RAM 8 GB. Chrome headless 159.0.8154.113 lewat Playwright dan ANGLE D3D11, viewport 1366 × 768, DPR 1. Tiga siklus Low → Medium → High dengan halaman baru, pemanasan 1,2 detik dan tur bawaan 20 detik. Adegan mencakup enam PC, dua pegawai dan dua pemain konsol. Interval diukur dari timestamp requestAnimationFrame setelah pembatas FPS. FPS adalah jumlah interval dibagi akumulasi waktunya. P50, P95 dan P99 dihitung dengan nearest rank, kemudian diambil median antarputaran untuk setiap metrik. Angka mencakup penjadwalan browser dan resolusi adaptif.

### Median tiap preset

Angka Phase 02 memakai [arsip pengukuran](materials/after-bench.json) dari mesin, versi browser dan tur yang sama pada sesi sebelumnya. Perbandingan antar-sesi mencakup variasi beban mesin. Tidak ada pengukuran ulang Phase 02 dalam pekerjaan ini.

| Fase dan mode | FPS | P50 ms | P95 ms | P99 ms | Resolusi terukur |
| --- | ---: | ---: | ---: | ---: | --- |
| 02 · Low · Hemat | 35,61 | 33,3 | 33,7 | 34,5 | 692×389 – 962×541 |
| 02 · Medium · Sedang | 42,04 | 16,9 | 33,7 | 50,2 | 916×515 – 1327×746 |
| 02 · High · Tinggi | 50,74 | 16,7 | 33,5 | 66,9 | 888×499 – 1243×699 |
| 03 · Low · Hemat | 34,29 | 33,3 | 34,0 | 67,0 | 741×416 – 962×541 |
| 03 · Medium · Sedang | 39,46 | 17,0 | 49,2 | 67,0 | 916×515 – 1327×746 |
| 03 · High · Tinggi | 45,04 | 16,8 | 50,2 | 83,7 | 888×499 – 1243×699 |

### Hasil per tur Phase 03

| Mode | Tur | FPS | P50 ms | P95 ms | P99 ms | Frame |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Low · Hemat | 1 | 32,84 | 33,4 | 50,0 | 83,6 | 657 |
| Medium · Sedang | 1 | 37,24 | 17,1 | 50,2 | 99,8 | 745 |
| High · Tinggi | 1 | 45,04 | 16,8 | 50,2 | 83,7 | 901 |
| Low · Hemat | 2 | 34,29 | 33,3 | 34,0 | 67,0 | 686 |
| Medium · Sedang | 2 | 39,64 | 17,0 | 49,2 | 67,0 | 793 |
| High · Tinggi | 2 | 44,84 | 16,8 | 50,2 | 83,7 | 897 |
| Low · Hemat | 3 | 34,76 | 33,3 | 34,0 | 66,9 | 697 |
| Medium · Sedang | 3 | 39,46 | 16,9 | 33,9 | 50,4 | 790 |
| High · Tinggi | 3 | 52,44 | 16,7 | 33,4 | 67,3 | 1049 |

Median turun 1,32 FPS untuk Low, 2,58 untuk Medium dan 5,70 untuk High dibanding arsip Phase 02. Low tetap di atas 30 FPS rata-rata di ketiga tur. Medium berada dalam rentang 30–45 FPS. High mencapai median 45,04 FPS dengan satu tur 44,84 FPS. P99 High naik dari 66,9 menjadi 83,7 ms. Penurunan resolusi dan kenaikan waktu frame dapat terasa saat menavigasi ruangan padat. Pada perangkat ini Medium memberi kompromi yang lebih stabil untuk bermain.

## Regresi dan build

- `npm.cmd test` lulus 70 dari 70 tes, termasuk 57 tes sebelumnya dan 13 kasus baru. `npm.cmd run build` berhasil. `Sore-Net-07.html` dan `dist/index.html` masing-masing 259.487 byte, bertambah 20.950 byte dari 238.537 byte. SHA-256 keduanya `F577F537270B6A09805E423EC0F4FF6E3B0BFBC7E9CEA2E1A7679A391850CBC2`.
- Chrome offline membuka build langsung melalui file lokal. Transaksi, pembelian stik, saldo dan muat ulang lulus pada 1366 × 768, 390 × 844 dan 740 × 360, termasuk input sentuh emulasi pada dua viewport kecil.
- Uji khusus interior memeriksa transaksi sampai pelanggan duduk, lalu memuat data uji v4 dengan enam PC untuk memeriksa akhir sesi PC 06, pembersihan dari kasir, bengkel, PS, saldo dan muat ulang. Galeri offline berhasil membuka 14 foto serta lima gambar pembanding.
- Simpan dan muat lintas v0.6 → v0.7, pergantian preset, perjalanan otomatis ke toko, pemulihan ke Canvas saat konteks WebGL hilang, serta pembanding Phase 01 dan 02 lulus.

## Reproduksi

Jalankan di folder proyek dengan Node 22+, Playwright dan Chrome atau Chromium. Setel `CHROMIUM_PATH` bila browser terpasang di luar lokasi bawaan Playwright. Perintah foto dan benchmark menyisipkan kendali kamera atau pencatat waktu ke salinan HTML di memori, lalu menulis artefak ke `docs/interior/`. Tes browser lainnya memakai HTML produksi tanpa modifikasi.

```powershell
npm.cmd test
npm.cmd run build
node tools/lighting.cjs interior shots
node tools/lighting.cjs interior bench 3
node tools/browser.cjs
node tools/check-interior.cjs
node tools/check-lighting.cjs
```

## Batas pengujian dan pekerjaan tersisa

- iQOO Z9 5G fisik belum diuji. Emulasi sentuh di Chrome desktop hanya mencakup tata letak dan interaksi. Konsumsi daya, panas, beban memori puncak dan performa Android belum diukur.
- Tur pendek belum menjawab penyebab lonjakan P95 dan P99. Pengukuran GPU yang memisahkan pemrosesan geometri, unggahan tekstur dan alokasi ulang buffer masih diperlukan untuk menilai biaya tiap bagian.
- Penilaian visual mencakup sudut dalam galeri dan kondisi yang dijalankan saat tes. Uji yang lebih panjang dengan banyak sesi selesai bersamaan masih diperlukan untuk menilai pertemuan antarpelanggan.

