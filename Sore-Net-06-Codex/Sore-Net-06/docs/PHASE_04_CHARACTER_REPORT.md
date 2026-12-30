# Sore.net v0.7 · Phase 04 — Karakter dan animasi

30 Desember 2026 · [Mainkan HTML mandiri](../Sore-Net-07.html) · [Geser 19 pasang foto](characters/index.html) · [Sumber dan izin aset](../assets/README.md)

## Perubahan yang terlihat

Di kasir, Raka sekarang meraih uang dari saku, mengulurkannya dan menerima kembalian. Ayu di belakangnya bisa melihat HP. Setelah transaksi, kamera bisa mengikuti pelanggan ke PC, melihatnya menyesuaikan headset, lalu menggunakan keyboard dan mouse. Di sofa, dua pemain memakai stik dan bereaksi terhadap hasil pertandingan.

| Adegan pada kamera yang sama | Phase 03 | Phase 04 |
| --- | --- | --- |
| Wajah, jari dan uang | ![Pembayaran sebelum](characters/previous-bayar-17.jpg) | ![Pembayaran sesudah](characters/people-bayar-17.jpg) |
| Menyesuaikan headset | ![Duduk sebelum](characters/previous-duduk-17.jpg) | ![Duduk sesudah](characters/people-duduk-17.jpg) |
| Bimo di samping meja | ![Bimo sebelum](characters/previous-bimo-17.jpg) | ![Bimo sesudah](characters/people-bimo-17.jpg) |

Galeri juga mencakup [kembalian](characters/people-kembali-17.jpg), [rombongan](characters/people-grup-17.jpg), [antrean](characters/people-antre-17.jpg), [berjalan](characters/people-jalan-17.jpg), [keyboard dan mouse](characters/people-kerja-17.jpg), [PS](characters/people-stik-17.jpg), [selebrasi](characters/people-reaksi-17.jpg), [gangguan PC](characters/people-rusak-17.jpg), [Dini](characters/people-dini-17.jpg), [pulang](characters/people-pulang-17.jpg) dan [penjual komputer](characters/people-toko-17.jpg).

Foto diambil dengan Chrome 1366 × 768, preset High. Setiap pasangan memakai posisi kamera, arah pandang, waktu dunia dan skenario yang sama. Alat uji mengatur waktu transaksi, kerusakan, usia sesi atau posisi kerja untuk membekukan momen yang sulit ditangkap. Foto kasir awal menyertakan HUD. Foto lain menyembunyikan HUD. Urutan gerakan diuji terpisah.

## Model dan peran

[Warga.glb](../assets/warga.glb) dibuat dari penampang tubuh yang dibentuk khusus, kurva dan permukaan pakaian. Siluet rahang, hidung, telinga, kelopak, iris, alis, rambut, lima jari per tangan, ujung sepatu dan tali terlihat dari dekat. Lima belas tampilan berbagi satu bentuk dasar. Variasi mencakup tinggi 93,8–104,1%, lebar 89–113%, warna kulit dan rambut, potongan rambut, kacamata, topi, dasi, kerah, jersey serta seragam.

| Peran | Tokoh |
| --- | --- |
| Pelajar | Ayu, Dimas |
| Mahasiswa | Reza, Fitri, Rini |
| Gamer kompetitif | Raka, Tari, Beni |
| Pekerja kantoran | Nisa, Ardi |
| Pelanggan langganan | Bagas, Mila |
| Pegawai dan toko | Dini di kasir, Bimo di kebersihan, penjual komputer |

Peran visual dipilih dari [daftar tokoh](../src/avatar.js). Pengenalan pelanggan tetap berasal dari riwayat kunjungan masing-masing di simpanan.

## Animasi dan perilaku

- WebGL 2 memakai satu skin glTF dengan 22 sendi. [Pengatur pose](../src/pose.js) membaca hierarki, posisi istirahat dari matriks inverse bind dan klip napas tiga detik. Shader [WebGL](../src/gl.js) membobot posisi dan normal tiap titik dengan matriks sendi. Bobot di bahu, siku, pinggul dan lutut mengubah permukaan saat menekuk.
- Klip napas dipadukan dengan gerak prosedural pada kerangka. Jarak tempuh mengatur langkah dan ayunan lengan, kecepatan mengubah jalan menjadi lari kecil. IK dua ruas menempatkan kaki dan tangan. Bobot pose mengatur duduk, berdiri, menoleh, menunggu, memakai HP, meraih saku, membayar, menerima uang, menyesuaikan headset, mengetik, menggeser mouse, memegang stik, merayakan kemenangan, kecewa dan mengelap meja. Rahang, kelopak serta alis ikut bergerak.
- [Status pelanggan](../src/crowd.js) mengikuti urutan **masuk → antre → pesan → bayar → berjalan → duduk → bermain → selesai → pulang**. Waktu tiket, posisi antrean dan daftar keluar yang sudah ada menentukan status, termasuk ketika simpanan dimuat. Di loket, pelanggan yang kehabisan kesabaran bisa langsung pulang. Pelanggan pertama tetap menunggu sampai pemain siap. Setelah transaksi pertama, jatah tunggu berikutnya 29 detik saat ramai dan 46 detik saat sepi, ditambah 12 detik bagi yang pernah datang.
- [Jalur](../src/navigation.js) mengikuti lorong dan gerakan kursi. Empat iterasi koreksi jarak memberi ruang terhadap pemain, pelanggan dan pegawai. Koreksi menguji batas meja, kursi dan perabot sebelum menggeser orang yang berjalan. Pelanggan yang duduk, menyerahkan uang atau bekerja di meja tetap di tempat.
- [Aktivitas antrean](../src/motion.js) mencakup pengantar yang menunggu sebentar lalu pulang dan pasangan sewa PS. Jumlah penagihan tetap mengikuti tiket. Siang dan malam memengaruhi antrean, penggunaan HP, paket dan [dialog](../src/decor.js). Pelanggan merespons lama menunggu, warnet penuh, kunjungan ulang, permainan dan PC mati.
- Dini berpindah di belakang konter untuk mengecek billing, melayani transaksi otomatis dan beristirahat. Bimo mendatangi sisi meja lewat lorong, mengelapnya pada bagian akhir siklus lima detik, lalu menuju tugas berikutnya atau kembali ke pos. Saat senggang ia berjalan sebentar untuk mengecek HP. Memori posisi pegawai dan pengantar bersifat sementara. Ekonomi, upah, waktu sewa dan format simpanan v4 tetap.

## Anggaran render

Satu buffer vertex statis memuat semua bagian tubuh. Indeks tiap kombinasi pakaian, LOD dan headset digunakan ulang. Setiap karakter yang terlihat memakai satu panggilan gambar untuk mesh berkerangka. Benda di tangan dan bayangan dihitung terpisah. Tekstur lambang berupa PNG terkompresi 1.087 byte dengan mipmap. Palet vertex menangani sebagian besar warna tanpa tekstur besar atau kompresi tekstur khusus GPU.

Karakter di luar bidang pandang atau melebihi 32 m dilewati saat menggambar mesh. Detail wajah, tangan, tali sepatu dan aksesori dikurangi setelah 3,6 m pada Low atau 6,7 m pada Medium dan High. Pose menengah dapat disampel setiap 46 ms, pose jauh setiap 92 ms atau 129 ms pada Low. Posisi dunia tetap diperbarui tiap frame. Resolusi adaptif tetap aktif. Ketiga mode WebGL memakai model berkerangka. Canvas mempertahankan [model sederhana](../src/people.js) tanpa skinning.

## Performa sebelum dan sesudah

[Data Phase 03](characters/previous-bench.json) · [Data Phase 04](characters/people-bench.json)

Kedua build diuji ulang di laptop Intel Core i5-1035G7, Intel Iris Plus (ANGLE D3D11), RAM kelas 8 GB. Chrome 159.0.8154.113 berjalan headless dengan WebGL 2 perangkat keras dan viewport 1366 × 768. Pengukuran ini memakai ulang HTML checkpoint Phase 03 yang disalin sebelum pengerjaan karakter. Angka Phase 03 di laporan interior berasal dari sesi sebelumnya dengan kondisi beban yang berbeda.

Setiap build menjalani tiga putaran Low → Medium → High. Tiap putaran memakai halaman baru, pemanasan 1,2 detik dan [tur 20 detik](../src/probe.js) dari kasir mengelilingi ruang dengan enam PC, dua pemain PS yang masuk bertahap, dua pegawai serta antrean. FPS adalah jumlah frame dibagi total durasi interval. Waktu P50, P95 dan P99 memakai peringkat terdekat dari interval frame yang digambar setelah pembatas FPS. Pengukuran ini mencakup penjadwalan browser dan tidak memisahkan waktu CPU dari GPU.

### Median dari tiga hasil setiap metrik

| Fase dan mode | FPS | P50 ms | P95 ms | P99 ms | Rentang resolusi dunia |
| --- | ---: | ---: | ---: | ---: | --- |
| 03 · Low · Hemat | 35,99 | 33,3 | 33,6 | 33,8 | 962×541 |
| 04 · Low · Hemat | 35,99 | 33,3 | 33,6 | 33,8 | 875×492 – 962×541 |
| 03 · Medium · Sedang | 44,85 | 17,0 | 33,6 | 33,9 | 1327×746 |
| 04 · Medium · Sedang | 44,79 | 17,0 | 33,6 | 34,0 | 1208×679 – 1327×746 |
| 03 · High · Tinggi | 55,19 | 16,7 | 33,3 | 34,0 | 1038×584 – 1243×699 |
| 04 · High · Tinggi | 55,79 | 16,7 | 33,2 | 49,1 | 1038×584 – 1243×699 |

### Semua pengukuran

| Fase dan mode | Putaran | Frame | FPS | P50 ms | P95 ms | P99 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 03 · Low · Hemat | 1 | 720 | 35,99 | 33,3 | 33,6 | 33,8 |
| 03 · Low · Hemat | 2 | 720 | 35,99 | 33,3 | 33,7 | 33,8 |
| 03 · Low · Hemat | 3 | 720 | 35,99 | 33,3 | 33,6 | 33,8 |
| 04 · Low · Hemat | 1 | 720 | 35,99 | 33,3 | 33,6 | 33,8 |
| 04 · Low · Hemat | 2 | 720 | 35,99 | 33,3 | 33,6 | 33,7 |
| 04 · Low · Hemat | 3 | 720 | 35,99 | 33,3 | 33,6 | 33,8 |
| 03 · Medium · Sedang | 1 | 900 | 44,99 | 17,0 | 33,6 | 33,9 |
| 03 · Medium · Sedang | 2 | 898 | 44,85 | 16,9 | 33,6 | 33,9 |
| 03 · Medium · Sedang | 3 | 895 | 44,74 | 17,0 | 33,6 | 33,8 |
| 04 · Medium · Sedang | 1 | 889 | 44,44 | 17,0 | 33,6 | 34,0 |
| 04 · Medium · Sedang | 2 | 900 | 44,99 | 16,9 | 33,5 | 33,8 |
| 04 · Medium · Sedang | 3 | 896 | 44,79 | 17,0 | 33,6 | 34,0 |
| 03 · High · Tinggi | 1 | 1111 | 55,54 | 16,7 | 33,3 | 34,3 |
| 03 · High · Tinggi | 2 | 1104 | 55,19 | 16,7 | 33,4 | 33,9 |
| 03 · High · Tinggi | 3 | 1103 | 55,14 | 16,7 | 33,3 | 34,0 |
| 04 · High · Tinggi | 1 | 1120 | 55,99 | 16,7 | 33,2 | 33,9 |
| 04 · High · Tinggi | 2 | 1108 | 55,39 | 16,7 | 33,2 | 50,1 |
| 04 · High · Tinggi | 3 | 1116 | 55,79 | 16,7 | 33,0 | 49,1 |

Pada laptop ini seluruh putaran berada dalam target FPS. Perbedaan median FPS Phase 04 terhadap Phase 03 sebesar 0,00 di Low, −0,06 di Medium dan +0,60 di High. Variasi antarputaran dan perubahan resolusi membatasi kesimpulan tentang biaya tambahan karakter. Pada Low dan Medium, putaran pertama sempat turun ke resolusi lebih rendah. **Median P99 High memburuk dari 34,0 menjadi 49,1 ms** dan mencapai 50,1 ms pada putaran kedua. Pemain masih dapat merasakan jeda pendek meski median FPS High mencapai 55,79. Penyebab lonjakan perlu diperiksa dengan profil CPU dan GPU.

## Verifikasi

| Pemeriksaan | Hasil |
| --- | --- |
| Model akhir | glTF Validator 2.0.0-dev.3.10 melaporkan 0 kesalahan dan 0 peringatan. Ada 6.686 vertex di seluruh pilihan bagian, termasuk LOD. |
| Unit dan regresi | `npm.cmd test` lulus 80/80, tanpa tes dilewati. [Sepuluh tes karakter](../tests/characters.test.mjs) meliputi kontrak GLB, bobot, IK, langkah, semua variasi, sembilan status, simpanan saat berpindah, jarak pribadi, kerja pegawai, rombongan, kesabaran dan reaksi PS. |
| Kontak | Setiap varian pelanggan diuji pada 31 waktu saat bermain di PC 01. Titik terendah mesh jari setelah skinning tetap di atas permukaan meja 0,79 m. Dua skenario Bimo menguji dua tugas berurutan di baris yang sama dan berbeda sampai kembali ke pos. |
| Build | `npm.cmd run build` berhasil. `dist/index.html` identik dengan `Sore-Net-07.html`. Ukuran naik dari 259.487 byte ke 836.433 byte termasuk model yang dikodekan base64. |
| [13 langkah di Chrome](characters/playtest.json) | Kembalian salah mempertahankan Rp20.000. Menyerahkan kembalian benar lalu menekan Enter lagi menghasilkan satu transaksi dan saldo Rp25.000. Pelanggan berjalan, duduk dan memakai headset. Jeda berfungsi. |
| Warnet penuh | Skenario terpisah berisi 15 orang di dalam ruangan, termasuk enam pengguna PC, dua pemain PS dan dua pegawai. PC 01 diberi gangguan. Pelanggan PC 02 berdiri dan pulang. Bimo mengelap dan kembali ke pos. Satu meja dibersihkan, Rp1.000 dipotong sekali. Tidak ada kesalahan WebGL pada 13 pemeriksaan. |
| HTML mandiri offline | Chrome 1366 × 768, 390 × 844 dan 740 × 360 lulus pratinjau dan pembelian PS, pembayaran serta muat ulang. Dua viewport kecil memakai simulasi sentuh. Transaksi juga tersimpan setelah pelanggan duduk. PC 06 bisa ditinggalkan dan dibersihkan. Bengkel, PS dan kembali ke kasir berfungsi. |
| Kompatibilitas | Data v0.6 dimuat dengan kas dan transaksi terjaga. Pergantian preset, rute otomatis ke toko dan perpindahan ke Canvas setelah kehilangan konteks WebGL berhasil. Semua 19 pasang gambar dapat dibuka secara lokal dan galeri muat pada lebar 390 piksel. Galeri tiga fase sebelumnya tetap berfungsi. |

Uji urutan karakter memakai salinan HTML dalam memori dengan langkah waktu hingga 50 ms. Pengujian offline, transaksi dan pemulihan data juga dijalankan terhadap berkas produksi. Alat dan data uji tidak masuk ke game.

### Menjalankan ulang

Gunakan Node.js 22+ dari folder proyek. Sesi ini menggunakan Node.js 24.22.0 dan Playwright 1.66.1. Langkah instalasi alat uji cukup dilakukan sekali. Untuk mengukur ulang Phase 03, `SORE_PHASE03_HTML` harus menunjuk salinan HTML sebelum Phase 04. Pada sesi ini salinan berada di folder sementara komputer. SHA-256 checkpoint tersebut `F577F537270B6A09805E423EC0F4FF6E3B0BFBC7E9CEA2E1A7679A391850CBC2`. SHA-256 Phase 04 `19DF061C0A0FD94A09ADBA6D9046903DB09BCC56F4E87557CA5B0ABD49E9BA8F`.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd install --prefix "$env:TEMP/sore-audit06" --no-audit --no-fund --ignore-scripts playwright@1.66.1
$env:NODE_PATH="$env:TEMP/sore-audit06/node_modules"
$env:CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
$env:SORE_PHASE03_HTML="$env:TEMP/sore-phase03-F577F537.html"
if (Test-Path -LiteralPath $env:SORE_PHASE03_HTML) {
  node tools/lighting.cjs previous shots
  node tools/lighting.cjs previous bench 3
}
node tools/lighting.cjs people shots
node tools/lighting.cjs people bench 3
node tools/check-characters.cjs
node tools/browser.cjs
node tools/check-interior.cjs
node tools/check-lighting.cjs
```

## Keterbatasan dan pekerjaan tersisa

- Bentuk wajah masih bergaya dan berasal dari satu dasar. Lima jari terlihat dari dekat, tetapi tekuk jari memakai satu sendi bersama per tangan. Kontak tiap jari dengan tombol atau uang belum disimulasikan sendiri.
- Headset berpindah dari penyangga ke kepala mengikuti waktu gerak tangan. Pengambilan dari dudukan belum dilacak sepanjang lintasan. Lengan kasir memakai penyesuaian perspektif khusus sudut pandang orang pertama.
- Kontak diuji pada lintasan dan pose tertentu. Saat berputar, berpapasan dengan banyak orang atau berpindah LOD, telapak dapat bergeser dan bagian tubuh masih mungkin bersinggungan. Penghindaran bersifat lokal. Teman pengantar belum memiliki pesanan atau memori sendiri.
- Perlu profil lanjutan untuk P99 High, pengujian bermain lama dan pengukuran di iQOO Z9 5G fisik. Simulasi sentuh di Chrome desktop hanya menguji tata letak dan masukan.

Pekerjaan berhenti di Phase 04. Seluruh hasil berada di workspace lokal tanpa commit, push atau deploy.

