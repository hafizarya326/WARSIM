# Sore.net v0.7 · Phase 02 — Material & Texture HD

30 Desember 2026 · Acuan lokal `b00c92c` · [Perbandingan interaktif](materials/index.html) · [Mainkan HTML mandiri](../Sore-Net-07.html)

## Perubahan visual

Tujuh pasangan gambar menggunakan kamera, waktu, keadaan pelanggan dan preset High yang sama pada 1366 × 768. Foto detail memakai PC dan sofa tanpa pelanggan. Tampilan umum memakai tur warnet penuh tanpa HUD tes. Kasir memakai kondisi awal permainan dengan HUD.

| Tampilan | Phase 01 | Phase 02 |
|---|---|---|
| Kursi · 13.00 | [![Kursi · 13.00 sebelum](materials/before-kursi-13.jpg)](materials/before-kursi-13.jpg) | [![Kursi · 13.00 setelah](materials/after-kursi-13.jpg)](materials/after-kursi-13.jpg) |
| Casing PC · 16.00 | [![Casing PC · 16.00 sebelum](materials/before-pc-16.jpg)](materials/before-pc-16.jpg) | [![Casing PC · 16.00 setelah](materials/after-pc-16.jpg)](materials/after-pc-16.jpg) |
| Sofa · 19.00 | [![Sofa · 19.00 sebelum](materials/before-sofa-19.jpg)](materials/before-sofa-19.jpg) | [![Sofa · 19.00 setelah](materials/after-sofa-19.jpg)](materials/after-sofa-19.jpg) |
| Kasir · 13.00 | [![Kasir · 13.00 sebelum](materials/before-kasir-13.jpg)](materials/before-kasir-13.jpg) | [![Kasir · 13.00 setelah](materials/after-kasir-13.jpg)](materials/after-kasir-13.jpg) |
| Ruang PC · 13.00 | [![Ruang PC · 13.00 sebelum](materials/before-ruang-13.jpg)](materials/before-ruang-13.jpg) | [![Ruang PC · 13.00 setelah](materials/after-ruang-13.jpg)](materials/after-ruang-13.jpg) |
| Sore · 17.00 | [![Sore · 17.00 sebelum](materials/before-lorong-17.jpg)](materials/before-lorong-17.jpg) | [![Sore · 17.00 setelah](materials/after-lorong-17.jpg)](materials/after-lorong-17.jpg) |
| Malam · 21.00 | [![Malam · 21.00 sebelum](materials/before-lorong-21.jpg)](materials/before-lorong-21.jpg) | [![Malam · 21.00 setelah](materials/after-lorong-21.jpg)](materials/after-lorong-21.jpg) |

## Material dan model

| Permukaan | Detail yang dibuat | Respons cahaya |
|---|---|---|
| Kayu meja | Empat papan dengan lengkung serat mengikuti mata kayu, pori, sambungan dan bekas gesekan | Pantulan berubah mengikuti normal serat dan lapisan pelindung |
| Kaca tempered | Rangka bersudut bulat, baut, kisi atas, tombol daya dan gambar komponen sesuai rasio casing | Kaca berwarna tipis dengan pantulan jendela dan LED mengikuti kamera |
| Aluminium sikat | Bingkai, dudukan, kaki kursi dan lis laci | Kilau logam dengan gurat memanjang dan kekasaran bervariasi |
| Plastik matte | Bingkai monitor, rumah keyboard dan papan tombol | Sorotan lebar dan redup |
| Kulit sintetis | Panel berpola belah ketupat, jahitan, bantalan sisi, penopang pinggang dan engsel | Tekstur pori dan kilau di sudut rendah |
| Kain sofa | Tenunan silang, jahitan tepi, lis dan bantalan | Pantulan menyebar di serat dan tepi |
| Lantai vinyl | Sambungan ubin, variasi warna, goresan halus dan debu | Kilau lembut dari garis lampu di plafon dan sisi ruangan |
| Beton dan panel akustik | Pori beton, panel timbul dan alur diagonal berselang-seling di bawah jendela | Pantulan rendah dengan bayangan mikro |

## Teknis dan anggaran

- `src/materials.js` menambahkan komponen PBR pada WebGL 2. Sorotan langsung memakai Cook–Torrance dengan distribusi GGX, Fresnel Schlick dan visibilitas Smith. Nilai metallic untuk aluminium diturunkan dari respons goresan, sedangkan material dielektrik memakai nol. Difus, cahaya lokal, bayangan dinamis, waktu, bloom dan kurva filmic tetap memakai jalur Phase 01. ID material dititipkan di atribut instance yang sebelumnya kosong.
- Atlas tunggal RGBA8 berukuran 1024 × 512 dibentuk deterministik dari kode. Kanal RG menyimpan komponen normal, B roughness, A ambient occlusion mikro yang melengkapi AO ruangan. Delapan sel 256² masing-masing memiliki area inti 224² dan batas melingkar 16 piksel. Mip 0–4 membutuhkan 2.793.472 byte atau sekitar 2,66 MiB sebelum overhead driver. Ukuran ini hanya untuk atlas, tidak termasuk gambar warna, target render, atau memori sementara JavaScript.
- Koordinat memakai meter dunia. Distorsi ringan dan variasi per ubin mengurangi pengulangan. Gradien UV dihitung sebelum pembungkusan untuk memilih mip. Serat kayu kasir digambar tanpa ubin di permukaan 1600 × 386. Tidak ada tekstur baru 4K.
- Pengaruh detail normal memudar sampai 3,5 m pada Low, 6 m pada Medium dan 10 m pada High. Panel kursi tambahan dibatasi pada 2,7 m di Low atau 5,5 m di preset lain. Kaca casing menampilkan komponen hingga 388 × 474 pada jarak dekat di Medium dan High. Resolusi turun menjadi 194 × 158 lalu 97 × 79. Gambar jauh tidak perlu diperbarui tiap frame. Panel inspeksi tetap memakai koordinat interaksi lama.
- HTML mandiri bertambah dari 225.319 menjadi 238.537 byte. Tidak ada permintaan aset runtime tambahan, impor model eksternal atau perubahan pada ekonomi, simpanan v4 dan proksi tabrakan.

## Asal dan lisensi

Semua tambahan visual dibuat khusus untuk proyek ini lewat kode prosedural. Tidak ada unduhan tekstur, aset berlisensi pihak ketiga baru atau paket CC0. Hak penggunaan tambahan mengikuti ketentuan proyek. Tidak ada pemberian lisensi publik baru.

| Sumber lokal | Isi |
|---|---|
| `src/materials.js` | Konstruksi atlas, normal, kekasaran, metallic, AO dan pantulan |
| `src/furnishings.js`, `src/neon.js` | Walnut, ventilasi, pelapis kursi, panel dinding, debu dan lantai |
| `src/salon.js`, `src/tower.js`, `src/lounge.js` | Geometri, casing, perabot dan sofa dari model prosedural proyek |
| `fonts/400Regular.woff`, `fonts/700Bold.woff` | Font DM Sans bawaan Phase 01, SIL OFL 1.1 dalam [OFL.txt](../fonts/OFL.txt) |

## Benchmark

Tes ulang kedua fase menggunakan Intel Core i5-1035G7, Intel Iris Plus Graphics, RAM kelas 8 GB, Chrome headless melalui Playwright dan ANGLE D3D11. Ukuran viewport 1366 × 768, DPR 1. Tiga putaran Low → Medium → High per fase, masing-masing 20 detik setelah pemanasan 1,2 detik. Skrip membaca HTML acuan langsung dari Git tanpa mengubah working tree. Setiap tur menggunakan profil terpisah dan jam tes bawaan.

FPS dihitung dari jumlah interval render dibagi waktu total. Persentil dalam milidetik memakai nearest rank atas timestamp requestAnimationFrame yang lolos pembatas render. Hasil mencakup penjadwalan dan penyesuaian resolusi. Beban latar tidak dikunci. Foto High diambil saat skala penuh dan tidak selalu mewakili resolusi selama tur.

Median dari tiga tur untuk tiap kolom ditampilkan di bawah ini. Resolusi adalah rentang buffer dunia yang terekam selama tur.

| Fase dan mode | FPS | P50 ms | P95 ms | P99 ms | Resolusi terukur |
|---|---:|---:|---:|---:|---|
| 01 · Low · Hemat | 35.41 | 33.30 | 33.70 | 34.90 | 692×389 – 962×541 |
| 01 · Medium · Sedang | 42.49 | 16.90 | 33.60 | 50.10 | 916×515 – 1327×746 |
| 01 · High · Tinggi | 53.14 | 16.70 | 33.40 | 50.30 | 888×499 – 1243×699 |
| 02 · Low · Hemat | 35.61 | 33.30 | 33.70 | 34.50 | 692×389 – 962×541 |
| 02 · Medium · Sedang | 42.04 | 16.90 | 33.70 | 50.20 | 916×515 – 1327×746 |
| 02 · High · Tinggi | 50.74 | 16.70 | 33.50 | 66.90 | 888×499 – 1243×699 |

### Semua tur

| Fase dan mode | Tur | FPS | P50 ms | P95 ms | P99 ms | Frame |
|---|---:|---:|---:|---:|---:|---:|
| 01 · Low · Hemat | 1 | 32.89 | 33.30 | 50.00 | 83.70 | 658 |
| 01 · Low · Hemat | 2 | 35.41 | 33.30 | 33.70 | 34.90 | 709 |
| 01 · Low · Hemat | 3 | 35.89 | 33.30 | 33.60 | 33.90 | 718 |
| 01 · Medium · Sedang | 1 | 38.90 | 17.00 | 48.60 | 84.20 | 778 |
| 01 · Medium · Sedang | 2 | 42.74 | 16.90 | 33.60 | 50.10 | 855 |
| 01 · Medium · Sedang | 3 | 42.49 | 16.90 | 33.60 | 50.10 | 850 |
| 01 · High · Tinggi | 1 | 52.99 | 16.70 | 33.40 | 66.80 | 1060 |
| 01 · High · Tinggi | 2 | 55.39 | 16.70 | 33.30 | 50.00 | 1108 |
| 01 · High · Tinggi | 3 | 53.14 | 16.70 | 33.40 | 50.30 | 1063 |
| 02 · Low · Hemat | 1 | 34.52 | 33.40 | 33.70 | 66.20 | 691 |
| 02 · Low · Hemat | 2 | 35.61 | 33.30 | 33.70 | 34.50 | 713 |
| 02 · Low · Hemat | 3 | 35.76 | 33.30 | 33.60 | 33.90 | 716 |
| 02 · Medium · Sedang | 1 | 42.94 | 16.80 | 33.60 | 49.40 | 859 |
| 02 · Medium · Sedang | 2 | 34.04 | 19.20 | 66.50 | 100.10 | 681 |
| 02 · Medium · Sedang | 3 | 42.04 | 16.90 | 33.70 | 50.20 | 841 |
| 02 · High · Tinggi | 1 | 50.74 | 16.70 | 33.50 | 66.90 | 1015 |
| 02 · High · Tinggi | 2 | 53.19 | 16.70 | 33.50 | 50.30 | 1064 |
| 02 · High · Tinggi | 3 | 49.84 | 16.70 | 33.60 | 67.00 | 997 |

[Hasil Phase 01](materials/before-bench.json) · [Hasil Phase 02](materials/after-bench.json)


Semua tur Phase 02 mencapai sasaran FPS rata-rata masing-masing preset dari Phase 01. Dibandingkan pengukuran ulang checkpoint, median Low berubah +0,20 FPS, Medium −0,45 FPS dan High −2,40 FPS. Selisih kecil perlu dibaca bersama variasi kondisi mesin. High mengalami penurunan sekitar 4,5% dan P99 naik dari 50,3 menjadi 66,9 ms. Pada tur kedua Medium, P99 mencapai 100,1 ms. Angka rata-rata yang cukup tinggi masih dapat disertai jeda sesaat. Langkah optimasi yang tersisa adalah memisahkan biaya unggahan tekstur casing, shader, dan alokasi ulang buffer saat resolusi berubah dengan profil GPU.

## Pengujian

- 57/57 tes Node lulus. Tiga tes baru memeriksa reproduksibilitas atlas, batas tiap sel dan variasi kanal normal, roughness serta AO.
- Build produksi berhasil. SHA-256 identik pada HTML mandiri dan `dist/index.html` dengan nilai `3BD376906FD31F96A7EB5BF73873F9FE041512AF883B287CA1DA90FB3506F5C1`.
- Chrome 159.0.8154.113 offline, viewport 1366 × 768, 390 × 844 dan 740 × 360. Pratinjau PS, pembelian stik, kasir, saldo dan muat ulang lulus pada ketiga ukuran.
- Pemeriksaan tambahan lulus untuk data v0.6, pergantian preset, perjalanan ke toko, kehilangan konteks WebGL dengan fallback Canvas dan pemuatan semua pasangan gambar di kedua pembanding. Kode kesalahan WebGL nol pada akhir setiap tur dan sesi tangkapan layar.

Untuk mengulang dari folder proyek, gunakan Node 22+, Playwright dan Chrome atau Chromium. Setel `CHROMIUM_PATH` bila diperlukan. Perintah dokumentasi hanya menulis ke `docs/materials` untuk mode before dan after. Hook kamera dan pengukur hanya aktif di salinan HTML dalam memori.

```powershell
npm.cmd test
npm.cmd run build
node tools/lighting.cjs before shots
node tools/lighting.cjs after shots
npm.cmd run test:browser
node tools/check-lighting.cjs
node tools/lighting.cjs before bench 3
node tools/lighting.cjs after bench 3
```

## Keterbatasan

- Pendekatan PBR bersifat hibrida. Pantulan direkonstruksi secara analitis dari posisi sumber cahaya, tanpa ray tracing atau pantulan penuh karakter. Kaca mengomposisikan ilustrasi komponen dinamis dan kilau pada satu bidang. Komponen internal bukan geometri 3D terpisah.
- Pengulangan halus masih mungkin terlihat dari dekat. Pada perpindahan jarak LOD, beberapa detail kecil muncul atau menghilang. Jalur Canvas mempertahankan gambar warna tanpa shader PBR WebGL.
- Belum ada pengukuran puncak VRAM, uji termal panjang, atau validasi langsung iQOO Z9 5G. Viewport seluler pada desktop tidak mengukur performa GPU Android.
