# Sore.net v0.7 · Phase 06 — Kota dan suasana Jalan Kenanga

31 Desember 2026 · [Mainkan HTML mandiri](../Sore-Net-07.html) · [Galeri 11 foto](city/index.html) · [Data indoor](city/city-indoor.json) · [Data outdoor](city/city-outdoor.json)

## Menjelajahi kota

Berjalan keluar melalui pintu depan atau tekan **M** untuk mengikuti rute ke Toko Rakit PC. Warnet tetap di kiri dan toko di kanan Taman Melati pada peta. Sentuh nama ruko di bagian atas peta saat berada di luar. Dari sisi taman, pemandu menuju zebra cross sebelum menyeberang. Gunakan WASD, tombol panah atau stik layar untuk mengambil alih. Di toko tekan **E** untuk petunjuk rak, lalu kembali dengan **M** atau **Ke warnet**. Peta disembunyikan pada layar yang pendek agar pandangan tetap terbuka.

| [Siang](city/siang.jpg) | [Sore](city/senja.jpg) | [Hujan malam](city/hujan.jpg) |
| --- | --- | --- |
| ![Siang di Jalan Kenanga](city/siang.jpg) | ![Cahaya senja dari posisi sama](city/senja.jpg) | ![Aspal basah dari posisi sama](city/hujan.jpg) |

Ketiga foto menggunakan posisi (2,90 m, 21,76 m), arah 0,79 radian dan kemiringan −0,244 radian. Waktu dan cuaca diatur dalam salinan uji. Foto lainnya memperlihatkan lokasi yang bisa dicapai dengan berjalan kaki.

## Implementasi

- **Jalan Kenanga.** Aspal berbutir, marka, penyeberangan, trotoar, kisi drainase, tiang, kabel melengkung, lampu jalan, parkir motor dan reklame turnamen Piala Melati. Kos Anggrek, Warung Bu Ratih, Rimbamart, Garasi 08 dan Kopi Pelataran mempunyai ruang depan yang dapat dimasuki. Fungsi komersial tetap di warnet dan toko komputer. Lantai atas dan gedung latar berfungsi sebagai dekorasi.
- **Toko komputer.** Lima rak komponen dan kasir Reno dipertahankan. Ditambahkan tiga PC pajangan, perangkat kasir, rel lampu dan bayangan kontak. Pajangan tidak menambah stok.
- **Taman Melati.** Tajuk daun transparan berlapis, dahan, rumput, semak, bangku, pancuran bergerak, lampu taman, burung yang mengepak, pejalan kaki dan pengunjung duduk. Pelanggan berkendara menggunakan rig warga dan helm yang mengikuti sendi kepala.
- **Lalu lintas.** Dua lajur dengan mobil dan motor, pengereman, jeda tiga detik, akselerasi, lampu malam dan respons ketika pemain menyeberang. Pengendara pelanggan membelok, parkir, turun, berjalan hingga pintu dan menunggu slot. Identitas antrean disambungkan ke pergerakan masuk yang sudah ada. Transaksi tetap melalui sistem kasir. Status kendaraan bersifat sementara dan dibuat kembali setelah pemuatan.
- **Cuaca.** Jam usaha lama berjalan setelah sewa pertama. Cahaya siang, senja dan malam menggunakan fungsi pencahayaan Phase 01. Awan bergerak dan intensitas hujan memakai waktu aktif permainan. Dalam siklus 187 detik, hujan mulai menguat pada detik 48 dan reda pada detik 99. Jalan menggunakan pantulan warna langit serta lampu yang diperkirakan shader. Canvas mempertahankan hujan layar dan geometri yang lebih sederhana.
- **Suara.** Web Audio menghasilkan bunyi keyboard, klik mouse, kipas PC, AC, pintu, kendaraan, hujan, air mancur, kasir dan sorakan yang mengikuti gol. Arah stereo mengikuti orientasi kamera. Jarak, dinding dan batas 27 m mengurangi volume. Percakapan memakai suara bahasa Indonesia lokal jika tersedia. Sintesis ucapan sistem hanya menerima pengaturan volume. Jika suara lokal tidak tersedia, pemain mendengar gumaman stereo sintetis. Teks percakapan tetap tampil. Tidak ada permintaan suara ke jaringan.
- **Kinerja.** Mesh kota memakai batch instancing WebGL yang sudah ada. Detail dahan, kendaraan, drainase dan rak disesuaikan berdasarkan jarak. Interior di luar pandangan pintu dan ruang di balik dinding pemisah dilewati. Streaming dilakukan dengan memilih geometri lokal per area. Enam slot kendaraan dan kanal audio dipakai berulang. Batas normal Low, Medium dan High masing-masing 2, 4 dan 6 kendaraan lalu lintas, 3, 5 dan 6 pejalan kaki, serta 1, 2 dan 3 pengunjung duduk. Angka turun saat resolusi adaptif dibatasi. Pengendara antrean dan pelanggan berbayar dihitung terpisah.
- **Sumber.** Nama usaha, grafis ruko, reklame, dedaunan, aspal, bentuk kendaraan dan efek audio dibuat dalam proyek ini. Tidak ada aset pihak ketiga baru. Karakter menggunakan kembali `assets/warga.glb` dan font menggunakan lisensi yang sudah disertakan. Format simpanan tetap v4.

## Pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| Unit dan regresi | 90/90 lulus, termasuk lima tes baru untuk cuaca, lalu lintas, pengendara, tabrakan dan audio |
| Build | 891.148 byte. HTML mandiri dan `dist/index.html` identik |
| Perjalanan | Keyboard M dari warnet ke toko melalui taman, 43,07 m. Kembali melalui tombol sentuh pada 390 × 844, 42,59 m |
| Ruko | Pilih Warung di peta dari taman menggunakan mouse dan sentuhan, lalu lintasi Jalan Kenanga. Uji jalur ke kelima ruang depan, kasir toko, dan kembali ke warnet |
| Keterhubungan | Langkah 50 ms dibatasi 0,229 m, setiap langkah diperiksa terhadap tabrakan. Kas Rp20.000 tetap selama perjalanan |
| Antrean | ID 4 menunggu setelah parkir di (−2,08 m, 16,70 m). Sesudah transaksi pertama, ID tersebut tersambung ke antrean |
| Audio | AudioContext aktif, kanal mesin, parkir, AC, kipas, hujan dan air mancur terbentuk. Gol memicu sorakan. Jeda meredam master |
| HTML produksi | Lulus offline pada 1366 × 768, 390 × 844 dan 740 × 360. Pembelian PS, transaksi kasir, muat ulang, simpanan v0.6, ganti preset, perjalanan ke toko dan fallback Canvas setelah WebGL hilang diperiksa |

`tools/check-city.cjs` menjalankan kontrol browser pada salinan HTML di memori. Pengujian menggerakkan pemandu melalui fungsi langkah game dan memeriksa setiap posisi. Kamera hanya diposisikan langsung untuk dokumentasi foto. Galeri juga dibuka offline dan kesebelas tombol foto diperiksa. Mode pengujian tidak dikirim dalam HTML produksi.

## Kinerja

Chrome 159.0.8154.113 melalui Playwright, 1366 × 768, Intel Core i5-1035G7, Intel Iris Plus Graphics, ANGLE Direct3D 11, RAM 8 GB. Satu tur 20 detik per area dan preset dengan resolusi adaptif. Indoor memakai enam PC, dua pemain konsol dan dua pegawai. Outdoor melintasi sisi taman sambil memutar pandangan, mempercepat perubahan jam, dan melewati awal hujan. Pengukuran mencatat interval frame yang dirender, termasuk jeda akibat pembatas FPS. Audio tidak diaktifkan pada tur performa.

| Area | Mode | FPS | P50 ms | P95 ms | P99 ms | Frame |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Indoor | Low | 35,91 | 33,3 | 33,7 | 33,8 | 719 |
| Indoor | Medium | 44,89 | 16,9 | 33,6 | 34,1 | 898 |
| Indoor | High | 56,34 | 16,7 | 17,4 | 34,0 | 1127 |
| Outdoor | Low | 35,99 | 33,4 | 33,6 | 33,7 | 720 |
| Outdoor | Medium | 44,99 | 16,8 | 33,6 | 33,7 | 900 |
| Outdoor | High | 59,44 | 16,7 | 17,1 | 17,4 | 1189 |

## Batas pengujian

- Pengujian sentuh memakai emulasi Chrome. Belum ada hasil iQOO Z9 5G fisik, uji panas sesi panjang atau rekaman penilaian dengan headphone.
- Satu tur per kondisi memberikan gambaran singkat. Angka FPS rata-rata tidak menjamin batas minimum di seluruh perjalanan.
- Kendaraan mengikuti dua jalur terprogram. Respons penyeberangan belum mencakup simulasi tabrakan fisik. Pejalan kaki mengikuti rute yang ditentukan dan dapat saling berimpitan.
- Ucapan bahasa Indonesia bergantung pada suara lokal sistem operasi. Efek jalan basah, awan shader dan detail tajuk penuh memerlukan WebGL 2.

## Mengulang pengujian

Gunakan Node.js, Playwright dan Chromium. Jika memakai Chrome lokal, atur `CHROMIUM_PATH` ke lokasi executable. Skrip foto dan benchmark menulis ulang hasil di `docs/city/`.

```powershell
npm.cmd test
npm.cmd run build
node tools/browser.cjs
node tools/check-lighting.cjs
node tools/check-city.cjs
node tools/lighting.cjs city indoor 1
node tools/lighting.cjs city outdoor 1
```

