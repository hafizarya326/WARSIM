# Sore.net 0.7 · Warnet Tycoon 3D

Buka **Sore-Net-07.html** di Edge atau Chrome. Game berjalan offline dari satu file. Untuk mengembangkan lewat Codex, buka folder hasil ekstraksi ZIP yang berisi `package.json` dan `AGENTS.md`. Lihat **MULAI-CODEX.md** untuk langkah pertama.

## Coba dalam satu menit

1. Pilih **Tutorial interaktif** untuk berlatih tanpa mengganti simpanan. Tekan **E** untuk menerima uang Raka, **3** untuk mengambil Rp5.000, lalu **Enter** untuk menyerahkan kembalian. Pada layar sentuh, ketuk **Terima**, **5.000**, lalu **Serahkan**.
2. Tekan **M** atau pilih **Toko PC**. Setelah sampai, buka **Petunjuk toko**, pilih rak dengan **1–5**, lalu tekan **E** untuk melihatnya. Pilih satu komponen dengan **1–3**. Di depan kasir, buka **Keranjang** dengan **E**, bayar dengan **Enter**, lalu pilih **Selesai**. Semua langkah bisa dilakukan dengan mengetuk tombol.
3. Pilih **Mulai permainan baru** atau **Lanjutkan permainan**. Kas awal Rp20.000 menjadi Rp25.000 setelah transaksi pertama. Di permainan utama, pilih sendiri jumlah komponen di rak dan jalan ke kasir untuk membayar. Buka gudang dengan **G**.
4. Tekan **P** atau pilih **Usaha → Pojok PS**. Tekan **Lihat stik** untuk mendekat. Pratinjau menampilkan kelima barang. Tombol **Beli** mengurangi kas dan memasang satu barang. Tutup dengan **×** atau **Esc**.

[Galeri menu, tutorial dan kontrol sentuh](docs/final/index.html) · [Laporan Phase 07](docs/PHASE_07_FINAL_REPORT.md)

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
| I | Inspeksi PC 3D, pilih komponen langsung di casing |
| L | Layanan PC |
| Esc | Kembali atau buka menu jeda |

## PS Lounge dan PC

- Tekan **P** untuk melihat ruangan, pertandingan, pemain atau detail stik. Pembelian lima barang membuka rental berdua Rp12.000 per laga. Selama sewa, **Tonton** menjalankan pertandingan dan jam usaha. **Jeda laga** membuka kembali panel. Jika stik macet, buka casing, bersihkan, lalu pasang dan tes.
- Tekan **I** untuk memeriksa PC dan **T** untuk merakit. Seret untuk memutar, gulir atau gunakan dua jari untuk zoom. Tombol **Urai 3D** memisahkan komponen secara visual. Ketuk komponen atau pilih **1–5**. Saat di bengkel, **O** membuka panel, **X** mengurai komponen dan **R** mengatur ulang kamera.
- Beli komponen di toko sebelum merakit. Pilih dari stok gudang, lakukan tes nyala dan pasang PC. Di layar inspeksi, komponen yang dilepas atau diganti kembali ke gudang. Bersihkan debu, perbarui pasta termal dan rapikan kabel saat PC kosong.

[Galeri PS Lounge dan PC](docs/hardware/index.html) · [Laporan Phase 05](docs/PHASE_05_HARDWARE_REPORT.md)

## Grafis dan simpanan

Pilih **Pengaturan** dari menu utama atau **Jeda**. **Auto Detect** memilih profil awal sesuai kemampuan perangkat. Pada laptop 8 GB, mulai dari Auto Detect atau Low. Jika permainan tersendat, coba Potato, aktifkan resolusi dinamis dan batasi FPS ke 24 atau 30. Tombol kualitas di menu Jeda mengganti preset dengan cepat dan mereset penyesuaian grafis. Volume dan sensitivitas kamera dipertahankan.

| Preset WebGL 2 | Batas FPS awal | Skala | Fitur |
| --- | ---: | ---: | --- |
| Potato | 30 | 80% | Tanpa peta bayangan dan pascaproses |
| Low | 36 | 100% | Bayangan ringan dan lalu lintas sepi |
| Medium | 45 | 100% | Refleksi, bloom dan penghalusan tepi |
| High | 60 | 100% | Tekstur detail, kota ramai dan MSAA jika tersedia |
| Ultra | 60 | 110% | Bayangan lebih rinci pada desktop yang memenuhi syarat |

Terapkan perubahan untuk menyimpan pengaturan pada perangkat ini, terpisah dari progres usaha. Auto Detect memakai Canvas bila WebGL 2 tidak tersedia atau memakai SwiftShader atau llvmpipe. Pilihan efek khusus WebGL dinonaktifkan pada Canvas.

Resolusi dunia menyesuaikan beban, sementara HUD tetap tajam. Pilih **Jeda → Tes HP 20 detik** untuk tur warnet penuh. Lihat [perbandingan material Phase 02](docs/materials/index.html), [laporan material](docs/PHASE_02_MATERIAL_REPORT.md) dan [laporan pencahayaan Phase 01](docs/PHASE_01_LIGHTING_REPORT.md).

Pada WebGL 2, kelima preset menampilkan [karakter berkerangka](assets/README.md) dengan detail yang menyesuaikan jarak kamera. Canvas memakai karakter sederhana. Buka [galeri sebelum dan sesudah](docs/characters/index.html) atau [laporan Phase 04](docs/PHASE_04_CHARACTER_REPORT.md) untuk melihat perubahannya.

Simpanan otomatis memakai skema v4. **Jeda → Menu awal** menyimpan sesi dan kembali ke layar judul. Jika browser memisahkan data berdasarkan lokasi HTML, buka versi lama lalu pilih **Jeda → Simpanan → Unduh cadangan JSON**. Di game baru pilih **Jeda → Simpanan → Pilih berkas JSON**. Periksa saldo sebelum menekan **Muat dan ganti progres**. Bila penyimpanan browser diblokir, unduh cadangan sebelum menutup tab atau memuat ulang.

Font DM Sans disertakan sesuai SIL OFL 1.1. Lisensi ada di `fonts/OFL.txt` dan di dalam HTML. Tekstur, karakter, ruangan, shader dan sekuens pertandingan dibuat lewat kode.
