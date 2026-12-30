# Lanjutkan Sore.net di Codex

## Buka proyek

Ekstrak ZIP. Contoh lokasi proyek di Windows adalah `D:\Sore-Net-06`. Buka folder yang berisi `package.json` dan `src` di Codex. Untuk menjalankan game saja, buka file HTML langsung.

Gunakan Node.js 22 atau lebih baru beserta npm untuk build dan tes. Gunakan Git bila ingin membuat checkpoint. Dari PowerShell pada folder proyek, cek versi lalu jalankan tes.

```powershell
node --version
npm --version
npm test
npm run build
```

Build dan tes inti tidak memerlukan paket tambahan. Build menghasilkan `Sore-Net-07.html` dan `dist/index.html` dengan isi yang sama. Ubah sumber di `src`, `template.html`, dan `build.mjs`. Edit langsung di HTML hasil build akan hilang ketika build berjalan lagi.

## Pilihan untuk Codex

Di Codex CLI, buka `/plugins`, cari **Game Studio** dari OpenAI, dan jika tersedia pasang lalu mulai sesi baru. Periksa [panduan plugin Codex](https://developers.openai.com/codex/plugins/) dan [daftar kemampuan Game Studio](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/game-studio/SKILL.md). Game tetap bisa dikembangkan tanpa plugin.

| Prioritas | Kemampuan | Gunakan untuk |
| --- | --- | --- |
| 1 | game-playtest | Menjalankan alur game, menguji input dan memeriksa tampilan di browser |
| 2 | game-ui-frontend | Menata HUD, tombol sentuh, toko dan panel PS |
| 3 | web-game-foundations | Menjaga batas antara simulasi, renderer dan penyimpanan |
| Jika ada aset eksternal | web-3d-asset-pipeline | Menyiapkan GLB, LOD dan tekstur terkompresi |
| Jika memilih migrasi | three-webgl-game | Eksperimen Three.js dengan data dunia yang sama |

Sore.net 0.7 memakai WebGL 2 langsung dan renderer Canvas yang dipertahankan dari versi lama. Three.js, React, Blender, hosting, dan database belum diperlukan untuk menjalankan build ini.

## Uji di browser

Untuk skrip browser lokal, instal Playwright dan Chromium sekali di folder proyek. Langkah ini memerlukan internet. Tesnya sendiri mematikan jaringan dan membuka HTML lokal melalui profil sementara.

```powershell
npm install --no-save playwright
npx playwright install chromium
npm run test:browser
```

Skrip `tools/browser.cjs` memeriksa PS, perubahan saldo, transaksi pertama, dan muat ulang di tiga ukuran layar. Untuk memilih Chromium yang sudah ada, tetapkan `CHROMIUM_PATH` ke lokasi executable yang kompatibel. Cek juga kualitas visual saat bermain langsung. Menu **Jeda → Tes HP 20 detik** menggunakan simulasi padat terpisah dari saldo pemain. Hasil untuk satu perangkat hanya berlaku pada perangkat dan browser tersebut.

Untuk pengujian Phase 07, pilih Chrome dengan akselerasi GPU untuk mengukur preset WebGL. Jalankan satu per satu dari folder proyek. Pengujian browser menulis ulang foto dan laporan di `docs/final/`.

```powershell
$env:CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
npm.cmd run test:final
npm.cmd run test:soak
npm.cmd run perf -- desktop 3 8
npm.cmd run perf -- mobile 3 8
npm.cmd run perf -- software 3 8
```

Uji sesi panjang berjalan minimal 15 menit dengan data contoh dalam profil terpisah. Parameter setelah platform menentukan jumlah pengulangan dan durasi tur dalam detik. `mobile` memakai emulasi layar ponsel di GPU laptop. `software` mematikan WebGL. Lihat [laporan Phase 07](docs/PHASE_07_FINAL_REPORT.md) untuk hasil dan batas pengujian.

## Peta kode

| Berkas | Tanggung jawab |
| --- | --- |
| src/core.js | Ekonomi, pelanggan, stok, staf, validasi dan migrasi simpanan |
| src/front.js, src/front.css, template.html | Pemuatan, menu awal, tutorial, konfirmasi dan pengaturan |
| src/options.js, src/probe.js | Profil grafis, preferensi lokal dan tur pengukur FPS |
| src/lighting.js, src/effects.js | Jam cahaya, resolusi adaptif, peta bayangan, bloom dan penghalusan tepi |
| src/engine.js, src/gl.js | Kamera, Canvas, WebGL 2 dan pemilihan kualitas |
| src/room.js, src/salon.js, src/neon.js | Ruangan, meja kasir, PC, kursi, tekstur dan pencahayaan |
| src/lounge.js | Sofa, konsol, TV, stik, animasi bola, pratinjau dan kamera |
| src/people.js, src/motion.js | Model, pakaian dan gerak pengunjung |
| src/ui.js, src/features.js, src/workshop.js | HUD, kembalian, pembelian dan layanan |
| src/play.js, src/backup.js | Input, ritme simulasi dan cadangan |
| src/store.js, src/city.js, src/route.js, src/tower.js | Toko, kota, perjalanan dan isi casing |

## Prompt pertama yang bisa langsung dipakai

> Lanjutkan Sore.net 0.7 dari source di folder ini. Baca AGENTS.md, entri terbaru docs/PROGRESS.md dan bagian terkait dari docs/PRD.md. Jalankan npm test dan npm run build. Uji kasir, area gaming, PS Lounge, pembelian stik, dan toko di browser. Ambil tampilan awal di 1366 × 768, 390 × 844, dan 740 × 360. Prioritaskan perbaikan visual yang terukur, bandingkan tampilan sebelum dan sesudah, lalu tes lagi. Pertahankan gameplay, format simpanan v4, kontrol sentuh, renderer cadangan, dan satu HTML mandiri. Pisahkan hasil perangkat fisik dari emulasi. Catat hanya hasil yang benar-benar diuji. Jangan push atau deploy tanpa permintaan.
