# Sore.net 0.7 · Warnet Tycoon 3D

Buka **Sore-Net-07.html** di Edge atau Chrome. Game berjalan offline dari satu file. Untuk mengembangkan lewat Codex, buka folder hasil ekstraksi ZIP yang berisi `package.json` dan `AGENTS.md`. Lihat **MULAI-CODEX.md** untuk langkah pertama.

## Coba dalam satu menit

1. Tekan **P** atau pilih **Usaha → Pojok PS**. Tekan **Lihat stik** untuk mendekat. Pratinjau menampilkan kelima barang. Tombol **Beli** mengurangi kas dan memasang satu barang. Tutup dengan **×** atau **Esc**.
2. Kembali dengan **R**. Terima uang Raka dengan **E**, pilih pecahan Rp5.000 dengan **3**, lalu **Enter**. Saldo awal Rp20.000 menjadi Rp25.000 bila belum berbelanja.
3. Tekan **M** untuk berjalan ke Toko Rakit PC di seberang taman. Dekati rak, tekan **E**, tambahkan komponen, dan bayar di kasir toko. Meja rakit memakai persediaan dari gudang.

## Kontrol

| Tombol | Fungsi |
| --- | --- |
| WASD atau joystick | Bergerak |
| Seret atau tombol panah | Melihat sekeliling |
| E atau ketuk aksi | Interaksi terdekat |
| 1 hingga 6, Backspace, Enter | Ambil uang, tarik satu lembar, serahkan |
| R | Kembali ke kasir |
| M | Mulai atau hentikan perjalanan ke toko |
| P | PS Lounge dan pratinjau stik |
| B | Kelola usaha dan rekrut pegawai |
| T | Meja rakit |
| G | Gudang |
| I | Inspeksi PC, pilih komponen lewat gambar casing |
| L | Layanan PC |
| Esc | Kembali atau buka menu jeda |

## Grafis dan simpanan

Game menggunakan WebGL 2 dengan akselerasi perangkat keras saat tersedia. Di perangkat tanpa WebGL 2 atau yang terdeteksi memakai SwiftShader atau llvmpipe, jalur otomatis menggunakan Canvas. Ketuk opsi grafis di menu Jeda untuk berpindah mode. Pada GPU perangkat keras, **Jeda → Medium · Sedang** beralih ke **High · Tinggi**, **Low · Hemat**, lalu kembali ke Medium. Kualitas disimpan terpisah dari progres permainan. SwiftShader tetap dapat dipilih manual, tetapi kecepatannya bisa rendah.

- **Low** membatasi dunia hingga 520 ribu piksel dengan bayangan ringan dan pijar lokal.
- **Medium** memakai hingga 990 ribu piksel, bloom selektif, dan penghalusan tepi.
- **High** memakai hingga 2,1 juta piksel dengan penyaringan bayangan lebih halus dan multisampling bila didukung.

Resolusi dunia menyesuaikan beban, sementara HUD tetap tajam. Pilih **Jeda → Tes HP 20 detik** untuk tur warnet penuh. Lihat [perbandingan visual](docs/lighting/index.html) dan [laporan Phase 01](docs/PHASE_01_LIGHTING_REPORT.md).

Simpanan memakai skema v4. Jika browser memisahkan data berdasarkan lokasi HTML, buka versi lama lalu pilih **Jeda → Simpanan → Unduh cadangan JSON**. Di game baru pilih **Jeda → Simpanan → Pilih berkas JSON**. Periksa saldo sebelum menekan **Muat dan ganti progres**.

Font DM Sans disertakan sesuai SIL OFL 1.1. Lisensi ada di `fonts/OFL.txt` dan di dalam HTML. Tekstur, karakter, ruangan, shader dan sekuens pertandingan dibuat lewat kode.
