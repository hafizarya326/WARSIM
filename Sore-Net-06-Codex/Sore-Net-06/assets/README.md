# Warga Sore.net

[Model warga.glb](warga.glb) · [Sumber pembuat aset](../tools/author-actor.mjs) · [Tampilan di game](../docs/characters/index.html)

## Asal dan penggunaan

Badan, wajah, rambut, sepatu, pakaian, aksesori, pola matahari, kerangka, bobot dan gerak napas dibuat khusus untuk Sore.net dari penampang dan kurva yang ditulis di proyek ini. Gerak lain dihitung oleh [pengatur pose](../src/pose.js). Seluruhnya orisinal. Tidak ada model, tekstur, rekaman gerak atau pemindaian orang dari luar proyek. Penggunaan mengikuti izin proyek Sore.net. Berkas ini tidak memberikan lisensi CC0 atau lisensi distribusi terpisah.

## Isi dan batas pemuat

- glTF 2.0 biner, 412.400 byte, satuan meter, Y ke atas dan muka menghadap −Z. SHA-256 `CBFCF5CDC5AE498C5192F0FD1B9BC5141B6DB0394CBE519045F00DACC84955F1`.
- Lima adegan pratinjau memakai 19 bagian pilihan dan satu skin dengan 22 sendi. Adegan awal menampilkan Raka. Klip `Idle` menggerakkan dada selama tiga detik. Pemilihan bagian dan warna per tokoh ada di [avatar.js](../src/avatar.js).
- Posisi istirahat memakai translasi. Maksimal dua bobot aktif per titik, disimpan dalam `WEIGHTS_0` 8 bit ternormalisasi. `JOINTS_0` memakai indeks 8 bit. Indeks segitiga memakai 16 bit. Pertahankan urutan sendi dan nama bagian saat mengekspor ulang.
- `COLOR_0` untuk pratinjau, `_DYE` untuk palet game. Lambang memakai PNG 64 × 64 tertanam dengan kompresi zlib. Game membuat mipmap saat PNG selesai didekode. Pemuat di game khusus untuk struktur GLB ini.

## Pembuatan ulang

Build biasa cukup dengan Node.js 22+ dan `npm.cmd run build`. Model yang sudah ada akan disematkan ke HTML tanpa mengakses jaringan. Perintah PowerShell berikut diperlukan hanya untuk membuat ulang GLB dari folder utama proyek. Alat glTF Transform dan glTF Validator berada di luar paket permainan.

```powershell
npm.cmd install --prefix "$env:TEMP/sore-actors-pipeline" --no-audit --no-fund --ignore-scripts "gltf-validator@2.0.0-dev.3.10" "@gltf-transform/core@4.5.1" "@gltf-transform/functions@4.5.1"
$env:NODE_PATH="$env:TEMP/sore-actors-pipeline/node_modules"
node tools/author-actor.mjs
npm.cmd test
npm.cmd run build
```

Generator menjalankan `dedup`, `prune` dan validator sebelum menulis GLB. Hasil validasi ekspor ini 0 kesalahan dan 0 peringatan. Tes juga membaca kembali data dari berkas, memeriksa bobot dan memeriksa penyematan ke HTML.

