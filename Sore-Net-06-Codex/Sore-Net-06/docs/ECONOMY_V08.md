# SORE.NET v0.8 · Ekonomi dan pengujian

## Apakah 51 transaksi dalam 15 menit bisa dicapai?

Ya. Chrome offline menjalankan HTML v0.7 dengan kas Rp200.000, empat PC Standar, pembayaran Raka, Dini dan Bimo. Penguji berjalan ke toko dan melakukan servis dengan kontrol permainan. Pada detik dinding 900,56, jam simulasi menunjukkan 895,42 detik dan 51 transaksi. Saat jam simulasi melewati 15 menit, hasilnya 51 transaksi termasuk Raka, empat pelanggan pergi, 47 meja dibersihkan dan delapan perbaikan. Waktu dinding mencapai 906,63 detik dan waktu simulasi 901,47 detik. [Log sesi independen](business/before-soak.json) mencatat validasi save, galat Chrome dan WebGL. [Tampilan awal](business/before.jpg).

Pada [sesi Chrome v0.8](business/soak.json) dengan modal, pegawai, rute dan PC awal yang sama, jam simulasi mencapai 902,46 detik dalam 921,87 detik dinding. Hasil akhir 45 transaksi, 45 meja dibersihkan, tujuh perbaikan dan nol pelanggan pergi. Seluruh 17 sampel valid, tanpa galat konsol maupun WebGL. Penjualan sempat berhenti di angka 17 dan 45 saat jadwal tutup reguler. Pengujian tidak mempercepat jam dan tidak mengaktifkan paket malam. Beberapa tes lain berjalan bersamaan. Versi yang dimuat pada awal sesi mendahului perbaikan ikon tab, jalur langsung lantai dua ke cabang dan sinkronisasi pemilih berkas. Ketiganya diuji terpisah pada build akhir.

## Perbandingan yang bisa diulang

Jalankan `npm run economy` di folder proyek. Simulator membaca fungsi v0.7 dari HTML lama dan v0.8 dari `src/core.js`. Keduanya memakai langkah 0,2 detik dan seed 17, 2026, 48271. Seed mengubah jeda keputusan operator antara satu hingga empat detik. Pola tamu dalam game tetap deterministik. Bot menangani kembalian secara tepat, membersihkan meja bila Bimo belum masuk, dan memperbaiki kerusakan. Pada skenario pegawai, rekrutmen dimulai sesudah empat pembayaran manual dan hanya ketika kas serta rekor memenuhi syarat. Pengujian Chrome di atas merekrut keduanya segera sesudah Raka.

- [Seluruh rata-rata, metrik per waktu dan hasil ekspansi](business/summary.md) · [117 sampel v0.7](business/before.json) · [165 sampel v0.8](business/after.json).
- Modal Rp20.000 dan Rp200.000, dengan dan tanpa pegawai, empat dan enam PC untuk kedua versi, ditambah sepuluh PC untuk v0.8. Kapasitas awal sudah terpasang dan tidak dipotong dari modal. Uji tetap memakai paket bawaan, tanpa PS, renovasi, servis router atau AC, dan tanpa penjualan komponen.
- Angka berikut khusus empat PC, Rp200.000 dan dua pegawai. Laba bersih memakai biaya operasional ketika timbul. Biaya rekrutmen dan pembelian aset masuk arus kas investasi. Nilai tiket adalah omzet penjualan dibagi jumlah tiket. PS berdua dihitung sebagai satu transaksi dan dua pelanggan. Grafik kasir memasukkan pendapatan lain, termasuk hadiah dan sponsor.
- Balik modal diukur ketika laba operasional kumulatif pertama kali menyamai modal tunai awal. Ini bukan pengembalian nilai seluruh gedung atau waktu menutup seluruh investasi. Kolom waktu mentah dalam JSON memakai detik, kecuali `minutes`. Okupansi uji memakai semua detik termasuk tutup. Laporan di permainan memakai waktu buka untuk mengukur pemanfaatan jam operasional.

| Versi | Menit | Kotor | Bersih | Transaksi | Tiket rata-rata | Okupansi | Balik modal |
|---|---:|---:|---:|---:|---:|---:|---:|
| 0.7 | 15 | Rp695.000 | Rp553.000 | 51 | Rp13.627 | 80,3% | 4,60 mnt |
| 0.8 | 15 | Rp482.000 | Rp127.328 | 46 | Rp10.478 | 51,0% | Belum |
| 0.7 | 30 | Rp1.385.000 | Rp1.094.000 | 101 | Rp13.713 | 80,1% | 4,60 mnt |
| 0.8 | 30 | Rp1.158.000 | Rp332.587 | 106 | Rp10.925 | 56,2% | 19,67 mnt |
| 0.7 | 60 | Rp2.771.667 | Rp2.182.667 | 200,3 | Rp13.835 | 80,4% | 4,60 mnt |
| 0.8 | 60 | Rp2.294.000 | Rp704.818 | 195 | Rp11.764 | 55,6% | 19,67 mnt |
| 0.7 | 120 | Rp5.523.333 | Rp4.337.667 | 399 | Rp13.843 | 80,4% | 4,60 mnt |
| 0.8 | 120 | Rp4.538.667 | Rp1.326.930 | 392,7 | Rp11.559 | 56,3% | 19,67 mnt |

## Keputusan penyeimbangan

Empat PC manual bermodal Rp20.000 masih memberikan laba rata-rata Rp397.794 pada menit ke-15, dibanding Rp851.000 sebelumnya. Otomatisasi memberi waktu untuk merakit dan berkeliling, dengan biaya yang membuatnya kurang efisien daripada operator yang selalu siap. Pada menit ke-120, kas awal Rp20.000 dengan pegawai dan enam PC menghasilkan Rp2.007.306 laba rata-rata. Sepuluh PC pada Basic hanya menghasilkan Rp1.371.259. Menambah perangkat yang menganggur, tanpa merawat fasilitas, bisa mengurangi laba. Dalam uji empat PC Rp200.000 dengan pegawai, reputasi rata-rata tersisa 3,3 setelah 120 menit. Peringatan servis dan kepadatan di Dashboard membantu mencegah kondisi ini. Angka ini masih perlu dievaluasi bersama pemain manusia.

Pola pertumbuhan diuji terpisah hingga 300 menit. Bot mengklaim target, membeli komponen Gaming, PS, fasilitas, VIP, gedung dan cabang, melayani perpanjangan, mengganti paket internet, membuka malam, mengadakan turnamen dan merawat fasilitas. Pembelian dilakukan melalui fungsi transaksi asli tanpa simulasi waktu berjalan fisik atau mencari tombol. Lihat [progres per level](PROGRESSION_V08.md). Ini merupakan taksiran jalur cepat. Hasil otomatis tidak membuktikan durasi permainan orang sungguhan.

## Uji browser dan performa

Pengujian menggunakan Chrome 159.0.8154.113 dan Intel Iris Plus. Tes unit dan simulasi ekonomi memakai Node. Tes browser memakai Playwright yang tersedia di luar paket distribusi. Tidak ada dependensi jaringan untuk memainkan HTML.

| Bukti | Lingkup |
|---|---|
| [Sesi awal](business/before-soak.json) | v0.7, jam nyata, empat PC dan staf |
| [Sesi setelah ekspansi](business/soak.json) | v0.8, kondisi awal Chrome yang sama, tanpa membeli ekspansi |
| [Antarmuka dan rute](business/playtest.json) | Salinan dalam memori, langkah 50 ms, level dan kas disiapkan agar transaksi ekspansi dapat diperiksa langsung |
| [Akses web lokal](business/http.json) | HTML produksi dari direktori keluaran Vercel, muat ulang, tutup dan buka kembali |
| [Regresi antarmuka](business/regression/checks.json) | Tutorial, JSON, sentuh, WebGL dan Canvas offline |

Pengukuran tur enam PC dilakukan di 1366 × 768 pada preset Medium, tiga putaran delapan detik per versi. Gunakan `node tools/performance.cjs desktop 3 8 medium`, tambahkan `--reference07` untuk pembanding. Tur lama menggunakan adegan uji tersendiri dengan dua pemain PS dan dua pegawai. Tur ini tidak mengukur kapasitas sepuluh PC atau cabang secara khusus.

| Uji | FPS per putaran | Median |
|---|---|---:|
| [v0.7, pembanding sesi ini](business/reference07-desktop.json) | 21,10 · 22,92 · 23,04 | 22,92 |
| [v0.8, pengukuran awal](business/initial-desktop.json) | 20,35 · 15,60 · 18,06 | 18,06 |
| [v0.8, pengukuran ulang](business/pilot-desktop.json) | 23,47 · 25,84 · 28,33 | 25,84 |

Angka berubah cukup besar antarputaran. Pengukuran ulang v0.8 dilakukan setelah melewati penyusunan kunci cache Canvas di jalur WebGL. Beban perangkat juga berubah, jadi selisih itu tidak dapat dikaitkan dengan satu perubahan kode. Median Medium historis 43,72 FPS dari Phase 07 belum tercapai kembali, termasuk ketika HTML v0.7 dijalankan ulang. Pengukuran v0.8 mendahului koreksi ikon tab, perencanaan jalur lintas lantai dan sinkronisasi impor. Belum ada uji semua preset pada v0.8, HP fisik, Safari atau Firefox.

## Aturan buku kas

- Satu jam permainan berlangsung 22 detik aktif. Hari penuh 528 detik. Hari pertama dimulai Senin pukul 13.00. Buka reguler pukul 06.00–23.00. Paket begadang memperpanjang layanan melewati tengah malam. Menutup manual menahan penerimaan baru hingga dibuka kembali. Sesi berjalan tetap selesai.
- Setiap pergantian jam, meter membagi interval pada batas jam. Daya dikali jam dan Rp1.100 per kWh. PC lengkap dalam keadaan idle memakai 42 W dan monitor 9 W. Saat aktif, rakitan lengkap Hemat, Standar dan Gaming memakai 123, 193 dan 338 W ditambah monitor 32 W. PC yang dimatikan lewat Billing memakai 0 W. Konsol dan TV memakai 24 dan 15 W saat idle serta 170 dan 120 W saat bermain. AC 840 W atau 540 W setelah renovasi, kipas 45 atau 85 W, lampu 180 atau 75 W dan jaringan 32 W saat buka atau 8 W saat tutup.
- Internet dihitung proporsional per jam. Basic 30 Mbps untuk 3 pengguna, Rp12.500/hari, stabilitas 92%. Regular 75 untuk 5, Rp24.000, 95%. Fast 150 untuk 8, Rp44.000, 97%. Pro 300 untuk 10, Rp69.000, 99%. Enterprise 500 untuk 16, Rp95.000, 100%. Beban melebihi kapasitas menurunkan kualitas 13 poin per pengguna. PS menghitung dua pemain. Tunggakan mengurangi 20 poin.
- Sewa Rp36.000/hari sampai gedung dibeli. Upah waktu Rp480 per jam buka per pegawai ditambah Rp240 per jam sesudah 8 jam. Dini menerima Rp2.000 per transaksi dan Bimo Rp1.000 per meja secara langsung. XP dan bonus Rp4.500 selama 8 jam kerja memperpendek waktu tugas. Pengganti stik melalui servis tiga langkah dikenai Rp600 bila kas cukup. Servis PC Rp700 bila mampu, di luar PSU. Pembersihan memakai Rp100 bahan atau Rp50 dengan meja laminasi. Bahan teh Rp1.200 dan mi Rp3.200.
- Keausan 80% menambah beban AC 220 W atau menurunkan kapasitas router dua pengguna dan stabilitas 10 poin. Servis dibuka sejak 20%, AC Rp16.000 dan router Rp9.000. Ruang Anggrek menambah Rp900 per jam, Rp3.400 saat operator bekerja dan Rp380 per PC aktif per jam. Pendapatan dan biaya cabang masuk buku konsolidasi satu kali.
- Laba operasional menghitung seluruh pendapatan dikurangi biaya periode tersebut. Arus kas merupakan perubahan saldo aktual. Pembelian perangkat, komponen untuk gudang, perekrutan dan renovasi menjadi investasi. Penjualan stok menambah arus kas. Kontribusi per perangkat menghitung tiket dan perpanjangan dikurangi komisi kasir, listrik aktif dan servis langsung yang dicatat per perangkat. Biaya bersama tidak dibagi rata ke meja.
- Pembayaran dini, tutup manual dan pergantian hari membaca sisa yang sama. Pecahan rupiah disimpan per kategori. Komisi dan biaya yang dibayar langsung tidak masuk tagihan lagi. Saldo minimum nol. Sisa masuk tunggakan saat pelunasan akhir, dan tunggakan di tengah malam mengurangi reputasi tiga poin. Simpanan mencatat 28 laporan harian, satu laporan tutup terakhir, delapan ulasan dan akumulasi laba lintas hari.

## Risiko dan pemulihan

Tiket memiliki ID dan pemeriksaan antrean untuk menolak pembayaran berulang. Upgrade permanen tidak dapat dibeli dua kali. Komponen yang dijual mengurangi stok dan bernilai separuh harga beli. Servis darurat dapat dilakukan tanpa kas dan PSU dapat dibatasi dayanya. Saat kas di bawah Rp10.000, kontrak cetak menghasilkan Rp5.000 dengan jeda 66 detik simulasi tersimpan. Matikan mode otomatis dan aktifkan kembali PC dari Billing bila perlu. Membuka dan menutup kembali pada hari yang sama tidak menghapus biaya terutang. Save JSON lokal dapat disunting pemilik berkas. Validasi bentuk dan rentang tidak menjamin keaslian saldo.
