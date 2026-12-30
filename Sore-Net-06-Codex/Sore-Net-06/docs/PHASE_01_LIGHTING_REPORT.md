# Sore.net v0.7 · Phase 01 — Lighting Overhaul

30 Desember 2026 · Berkas permainan `Sore-Net-07.html` · [Geser perbandingan visual](lighting/index.html)

## Hasil yang terlihat

Pada pukul 13.00, cahaya dari jendela kiri menyentuh lantai dan tepi meja. Menjelang pukul 17.00, warna menghangat dan bayangan kursi, meja, serta orang memanjang ke dalam lorong. Pukul 21.00, cahaya monitor dan garis LED lebih menonjol. HUD dan uang tetap mudah dibaca karena lapisan antarmuka terpisah dan tekstur nominal tidak masuk ke bloom.

| Kamera dan jam | v0.6 · WebGL HD | v0.7 · High |
|---|---|---|
| Kasir, 13.00 | [![Kasir sebelum](lighting/06-kasir-13.jpg)](lighting/06-kasir-13.jpg) | [![Kasir sesudah](lighting/07-kasir-13.jpg)](lighting/07-kasir-13.jpg) |
| Meja PC, 13.00 | [![PC sebelum](lighting/06-ruang-13.jpg)](lighting/06-ruang-13.jpg) | [![PC sesudah](lighting/07-ruang-13.jpg)](lighting/07-ruang-13.jpg) |
| Lorong, 17.00 | [![Sore sebelum](lighting/06-lorong-17.jpg)](lighting/06-lorong-17.jpg) | [![Sore sesudah](lighting/07-lorong-17.jpg)](lighting/07-lorong-17.jpg) |
| Lorong, 21.00 | [![Malam sebelum](lighting/06-lorong-21.jpg)](lighting/06-lorong-21.jpg) | [![Malam sesudah](lighting/07-lorong-21.jpg)](lighting/07-lorong-21.jpg) |

Kamera, waktu animasi, ukuran layar dan keadaan uji disamakan untuk setiap pasangan. Kasir memakai permainan baru. Ruang PC dan lorong memakai simulasi enam PC, dua pegawai, PS, dan antrean dengan HUD tes disembunyikan. Foto diambil pada resolusi awal penuh. Resolusi aktual saat bermain bisa lebih rendah. Adegan ruang penuh pukul 17.00 dan 21.00 memakai jam uji yang diatur langsung.

## Keputusan renderer

WebGL 2 langsung tetap digunakan. Renderer masih bisa memakai ulang data instancing, koordinat dunia dan tekstur asli untuk menghitung bayangan dan efek cahaya. Migrasi Three.js tidak diperlukan untuk fitur fase ini. Tidak ada perbandingan performa dengan prototipe Three.js. Tidak ada aset atau pustaka runtime tambahan.

- **Siklus cahaya.** `src/lighting.js` membaca detik simulasi dari status permainan. Arah, temperatur, kekuatan matahari dan warna langit berubah kontinu. Lompatan waktu permainan dari 01.59 ke 11.00 dijembatani dengan transisi singkat saat buka kembali.
- **Interior.** `src/gl.js` memproyeksikan bukaan jendela, bingkai dan kisi di sisi kiri. Cahaya ambien mengikuti orientasi permukaan. Lampu gantung, plafon, LED, meja kasir, TV dan monitor memberi cahaya lokal dengan pelemahan terhadap jarak. Kontribusi layar PC mengikuti keberadaan perangkat, kondisi dan sewa. Warna dan intensitas menggunakan pendekatan prosedural. Untuk menekan biaya shader, hanya meja terdekat dalam wilayahnya yang dihitung.
- **Bayangan.** Peta kedalaman ortografis 16 × 16 meter memakai kotak dan elipsoid sederhana yang mengikuti transformasi objek. PCF memperhalus batas bayangan. Oklusi ambien analitis pada pertemuan lantai dan dinding dilengkapi bidang kontak bergradasi di bawah kaki, roda, meja, casing PC, dudukan monitor, properti kasir dan sofa. Saat malam arah bayangan bergeser mendekati vertikal.
- **Efek akhir.** `src/effects.js` menggunakan kanal alfa untuk menandai emisi, menurunkan resolusi, membaurkan cahaya dan menggabungkannya dengan gambar utama. Kurva filmic dan penyesuaian warna diterapkan pada material yang menerima cahaya. Permukaan terang biasa tidak otomatis ikut berpijar. Mode Medium dan High menyaring tepi berbasis kontras. High juga meminta multisampling hingga 4× jika format mendukung, anggaran awal tidak lebih dari 1,5 juta piksel dan skala di atas 85%.
- **Kompatibilitas.** Ekonomi, biaya, transaksi, rute, input, skema v4, dan migrasi tidak diubah. Opsi grafis disimpan di luar status simulasi. Bila penyimpanan browser dipisahkan per berkas, pindahkan progres lewat menu Jeda → Simpanan dan cadangan JSON. HTML v0.6 tetap tersedia.

## Kualitas dan adaptasi

| Preset WebGL | Anggaran piksel | Peta bayangan | Sampel PCF | Batas jadwal | Skala minimum per sumbu |
|---|---:|---:|---:|---:|---:|
| Low · Hemat | 520.000 | 384² | 1 | 36 FPS | 72% |
| Medium · Sedang, bawaan | 990.000 | 768² | 4 | 45 FPS | 69% |
| High · Tinggi | 2.100.000 | 1024² | 9 | 60 FPS | 65% |

Low memakai antialiasing bawaan konteks jika tersedia, pijar lokal dan bayangan tanpa komposit bloom layar penuh. Di bawah skala 80%, peta bayangan dibatasi hingga 512² dan PCF hingga empat sampel. Pengendali mengukur interval render selama kira-kira 1,25 detik. Bila melambat, skala turun sembilan poin persentase. Pemulihan empat poin memerlukan tiga jendela pengukuran yang cepat berturut-turut untuk mengurangi perpindahan resolusi. Resolusi HUD terpisah. Canvas tetap menjadi jalur cadangan untuk perangkat tanpa WebGL 2 dan renderer software otomatis.

## Pengukuran

Intel Core i5-1035G7, Intel Iris Plus Graphics, RAM kelas 8 GB, Windows, Chrome headless lewat Playwright, ANGLE D3D11, viewport 1366 × 768 dan DPR 1. Satu tur bawaan berdurasi 20 detik melewati warnet, area PS, kota dan kasir. Tiap mode diuji tiga kali dengan profil browser terisolasi dan pemanasan 1,2 detik. Urutan mode diulang setiap putaran. v0.6 memiliki dua mode WebGL.

Interval dihitung dari timestamp requestAnimationFrame yang benar-benar lolos pembatas loop saat tes. FPS adalah jumlah interval dibagi durasi. Persentil memakai urutan terdekat ke atas. Nilai kecil berarti frame lebih cepat. Pengukuran mencakup penjadwalan browser dan jeda antargambar, tanpa mengukur waktu GPU murni. Pada layar sekitar 60 Hz, pembatas 36 dan 45 FPS dapat menghasilkan campuran interval 16,7 dan 33,3 ms.

Median dari tiga tur untuk tiap kolom ditampilkan di bawah ini. Resolusi adalah rentang buffer dunia yang terekam selama tur.

| Versi dan mode | FPS | P50 ms | P95 ms | P99 ms | Resolusi terukur |
|---|---:|---:|---:|---:|---|
| 0.6 Grafis hemat | 29.89 | 33.40 | 33.70 | 33.80 | 962×541 |
| 0.6 WebGL HD | 29.89 | 33.50 | 33.70 | 33.90 | 1366×768 |
| 0.7 Low · Hemat | 35.69 | 33.30 | 33.60 | 33.90 | 789×443 – 962×541 |
| 0.7 Medium · Sedang | 39.84 | 17.00 | 34.60 | 67.40 | 916×515 – 1327×746 |
| 0.7 High · Tinggi | 53.99 | 16.70 | 33.30 | 50.30 | 888×499 – 1243×699 |

### Semua tur

| Versi dan mode | Tur | FPS | P50 ms | P95 ms | P99 ms | Frame |
|---|---:|---:|---:|---:|---:|---:|
| 0.6 Grafis hemat | 1 | 29.82 | 33.40 | 33.70 | 33.80 | 597 |
| 0.6 Grafis hemat | 2 | 29.89 | 33.40 | 33.60 | 33.70 | 598 |
| 0.6 Grafis hemat | 3 | 29.89 | 33.40 | 33.70 | 33.80 | 598 |
| 0.6 WebGL HD | 1 | 29.89 | 33.50 | 33.70 | 33.90 | 598 |
| 0.6 WebGL HD | 2 | 29.90 | 33.50 | 33.60 | 33.90 | 598 |
| 0.6 WebGL HD | 3 | 29.87 | 33.50 | 33.70 | 33.90 | 598 |
| 0.7 Low · Hemat | 1 | 34.69 | 33.30 | 33.90 | 50.50 | 694 |
| 0.7 Low · Hemat | 2 | 35.79 | 33.30 | 33.60 | 33.90 | 716 |
| 0.7 Low · Hemat | 3 | 35.69 | 33.30 | 33.60 | 33.90 | 714 |
| 0.7 Medium · Sedang | 1 | 36.61 | 18.00 | 50.10 | 67.40 | 733 |
| 0.7 Medium · Sedang | 2 | 39.84 | 17.00 | 34.60 | 83.60 | 797 |
| 0.7 Medium · Sedang | 3 | 43.36 | 16.90 | 33.60 | 49.90 | 868 |
| 0.7 High · Tinggi | 1 | 42.94 | 16.80 | 66.30 | 115.90 | 859 |
| 0.7 High · Tinggi | 2 | 53.99 | 16.70 | 33.30 | 50.30 | 1080 |
| 0.7 High · Tinggi | 3 | 56.49 | 16.70 | 17.20 | 50.10 | 1130 |

[Hasil v0.6](lighting/06-bench.json) · [Hasil v0.7](lighting/07-bench.json)

### Interpretasi

Low dan Medium memenuhi sasaran FPS rata-rata pada ketiga tur. High mencapai 45–60 FPS pada dua dari tiga tur. Tur High pertama menghasilkan 42,94 FPS dan P99 115,90 ms. Medium sempat mencapai P99 83,60 ms. Low memiliki waktu frame paling konsisten pada perangkat ini. Medium tetap menjadi pilihan awal untuk menyeimbangkan kualitas dan beban.

v0.6 membatasi loop sekitar 30 FPS pada layar 60 Hz. v0.7 memakai batas berbeda dan resolusi adaptif. High dimulai pada 1366 × 768, lalu turun sebelum sampel tur pertama karena pengendali sudah aktif saat pemanasan. Angka FPS yang lebih tinggi tidak membuktikan penurunan biaya GPU pada resolusi tetap. Pengukuran v0.6 dan v0.7 dilakukan pada waktu berbeda di mesin yang sama. Beban latar tidak dikendalikan. Pada satu pemeriksaan selama pengujian v0.7, RAM bebas sekitar 726 MiB. Penyebab lonjakan belum diisolasi.

Pada uji awal High, satu tur melewati 13 ukuran buffer berbeda. Setelah perbaikan pemulihan resolusi, tiga tur High terakhir masing-masing memakai 5, 5 dan 6 ukuran. Perlu pemeriksaan lebih lanjut terhadap lonjakan saat alokasi ulang, pergantian area dan unggahan tekstur.

## Verifikasi dan pengulangan

- `npm test` lulus 54/54. Empat tes tambahan memeriksa jam dan arah matahari, kontinuitas batas waktu, pemulihan tiga interval serta batas resolusi.
- `npm run build` berhasil. `Sore-Net-07.html` sepanjang 225.319 byte sama persis dengan `dist/index.html`. SHA-256 `E429D2249D78EED32EFE97457E34DFA151DEEA05D51ACF514806244274FFCBCF`.
- Chrome 159.0.8154.113, WebGL 2 offline pada 1366 × 768, 390 × 844 dan 740 × 360. Pratinjau PS, pembelian stik, pembayaran, kas akhir Rp13.000 dan muat ulang lulus tanpa permintaan HTTP eksternal.
- Profil terisolasi memuat data v0.6 setelah pembayaran pertama. Kas Rp25.000, jumlah transaksi, stok, keranjang, kunjungan, pegawai dan versi tetap sama. Tes juga memeriksa siklus High → Low → Medium dari menu, perjalanan otomatis ke toko, peralihan ke Canvas ketika konteks WebGL sengaja dihilangkan, dan pembukaan empat pasangan gambar. Tidak ada kesalahan JavaScript pada uji tersebut. Pemeriksaan WebGL pada pergantian preset, perjalanan dan tur menghasilkan kode nol.

Dari direktori yang memuat `package.json`, gunakan Node 22+ dan Playwright dengan Chromium. `CHROMIUM_PATH` dapat menunjuk ke Chrome yang terpasang. Paket Playwright hanya untuk pengujian. Setelah benchmark, build hanya menormalkan spasi akhir baris pada HTML. Tes Node dan tiga playtest browser dijalankan kembali.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
node tools/check-lighting.cjs
node tools/lighting.cjs 06 shots
node tools/lighting.cjs 07 shots
node tools/lighting.cjs 06 bench 3
node tools/lighting.cjs 07 bench 3
```

Skrip benchmark menambahkan akses sementara ke tur dalam salinan HTML di memori. Browser menerima HTML itu lewat intersepsi Playwright di localhost. Berkas produksi tidak menyertakan akses tersebut. Menjalankan ulang skrip akan memperbarui bukti terkait di `docs/lighting`.

## Batas dan pekerjaan tersisa

- iQOO Z9 5G fisik, WebGL Android, Firefox, Safari dan pengujian termal panjang belum diverifikasi. Viewport sentuh di desktop tidak mewakili GPU ponsel. Perlu mengukur ulang di perangkat fisik, termasuk setelah 15–30 menit bermain.
- Bayangan dinamis terfokus pada interior warnet dengan satu arah dominan. Oklusi bersifat analitis, tanpa SSAO, ray tracing, bayangan terpisah tiap lampu, atau pencahayaan global berbasis simulasi fisika. Detail kecil dan objek di luar batas peta dapat kehilangan bayangan.
- Efek WebGL penuh tidak diterapkan pada Canvas. Lampu jendela bangunan luar masih mengikuti pergantian periode. Efek pantulan lantai memakai perkiraan posisi garis LED.
- Perombakan model, jalur NPC, dan animasi berada di luar Phase 01. Tidak ada push atau deploy.
