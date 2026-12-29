# Pilah

[![CI](https://github.com/LeebSite/PilahApp/actions/workflows/ci.yml/badge.svg)](https://github.com/LeebSite/PilahApp/actions/workflows/ci.yml)

Pilah adalah aplikasi iOS open source dan gratis untuk membersihkan galeri dengan cara swipe. Pratinjau foto atau video tampil besar, lalu kamu putuskan satu per satu:

- **Swipe kanan** atau tombol **Simpan**: foto dipertahankan dan tidak ditampilkan lagi di sesi berikutnya.
- **Swipe kiri** atau tombol **Buang**: foto hanya ditandai masuk keranjang peninjauan, belum dihapus.
- **Swipe atas** atau tombol **Lewati**: keputusan ditunda, item bisa muncul lagi setelah 7 hari.

Penghapusan selalu dilakukan dari keranjang peninjauan, sekaligus per batch, dan iOS tetap menampilkan dialog konfirmasi sistemnya. Pilah full offline, tanpa backend, dan foto tidak diunggah ke mana pun. Keputusan simpan, lewati, dan buang disimpan di SQLite lokal berdasarkan ID aset.

## Pasang gratis di iPhone

Pilah tidak ada di App Store dan tidak membutuhkan Apple Developer berbayar. Cara pasangnya lewat sideload:

1. Unduh `Pilah-unsigned.ipa` dari [rilis terbaru](https://github.com/LeebSite/PilahApp/releases/latest).
2. Pasang dengan [AltStore](https://altstore.io/) atau SideStore memakai Apple ID biasa.
3. Buka Pilah dan beri izin akses galeri. Akses terbatas juga didukung.

Batas Apple ID gratis: aplikasi berhenti terbuka setelah 7 hari kalau tidak di-refresh, dan maksimal 3 aplikasi sideload aktif dalam satu perangkat. Refresh mingguan adalah harga dari jalur gratis ini.

## Fitur

- Deteksi duplikat persis (dikonfirmasi hash isi file) dan foto mirip jepretan beruntun, dengan saran satu foto yang disimpan dan sisanya ditandai ke keranjang.
- Kategori Hasil kamera untuk jepretan kamera, disaring dari metadata dan diberi label dugaan karena iOS tidak memberi penanda resmi.
- Dashboard storage: total dan sisa ruang perangkat, jumlah foto dan video, serta kategori sesi seperti screenshot dan video terbesar.
- Kategori sampah cerdas dari metadata galeri: rekaman layar, media album WhatsApp, album unduhan dan simpan, gambar beresolusi kecil, dan video berdurasi 5 menit atau lebih.
- Statistik hasil: ruang yang sudah dibebaskan dari penghapusan lewat Pilah, jumlah item yang sudah dipilah, sisa belum ditinjau, dan isi keranjang.
- Sesi swipe dengan progress, indikator ditandai buang, kartu berikutnya mengintip, dan undo.
- Keranjang peninjauan: tinjau ulang keputusan, lihat total ruang yang akan lega, lalu hapus sekaligus per batch.
- Reset keputusan Simpan dan Lewati bila ingin memilah ulang dari awal.
- Mode terang dan gelap.

## Batasan iOS yang penting

- Pilah hanya mengelola galeri Photos. Cache dan data aplikasi lain, misalnya WhatsApp, tidak bisa dibersihkan dari aplikasi ini karena iOS mengisolasi data tiap aplikasi.
- Foto dan video yang dihapus masuk album **Recently Deleted** selama 30 hari. Ruang baru benar-benar lapang setelah album itu dikosongkan manual dari aplikasi Photos, atau setelah masa 30 hari lewat.
- Jika **iCloud Photos** aktif, menghapus di iPhone berarti menghapus juga di iCloud dan perangkat lain dengan akun Apple yang sama.
- Item yang file aslinya masih di iCloud tidak diunduh diam-diam. Ukurannya ditandai belum terhitung, dan memutar video seperti itu bisa membutuhkan internet sesuai perilaku Photos.

## Stack

- Expo SDK 58, React Native, TypeScript
- `expo-media-library` untuk izin galeri, daftar aset, album, dan hapus batch
- `expo-file-system` untuk total dan sisa storage perangkat serta ukuran file lokal
- `expo-sqlite` untuk keputusan lokal
- `react-native-gesture-handler` dan `react-native-reanimated` untuk swipe
- `expo-video` untuk memutar video, `expo-haptics` untuk getaran umpan balik

## Pengembangan

Prasyarat: Node.js versi LTS terbaru dan Git.

```bash
npm install
npm run typecheck
npm test
npx expo start
```

Workflow `Build iOS unsigned IPA` di tab Actions membangun `Pilah-unsigned.ipa` di runner macOS GitHub, jadi Mac tidak diperlukan untuk membuat IPA sideload.

## Lisensi

MIT. Lihat [LICENSE](LICENSE).
