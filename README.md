# Pilah

Pilah adalah prototipe aplikasi iOS untuk membersihkan galeri dengan cara swipe. Tampilannya mengikuti desain Google Stitch yang disetujui Muhammad: identitas emerald gelap, font Red Hat Text dan Instrument Sans, metadata Source Code Pro, mode terang dan gelap.
Pratinjau foto atau video tampil besar, lalu:

- **Swipe kanan** atau tombol **Simpan**: foto dipertahankan dan tidak ditampilkan lagi di sesi berikutnya.
- **Swipe kiri** atau tombol **Buang**: foto hanya ditandai masuk keranjang peninjauan, belum dihapus.
- **Swipe atas** atau tombol **Lewati**: keputusan ditunda, item bisa muncul lagi setelah 7 hari.

Penghapusan selalu dilakukan dari keranjang peninjauan, sekaligus per batch, dan iOS tetap
menampilkan dialog konfirmasi sistemnya. Aplikasi ini full offline, tanpa backend, dan foto
tidak diunggah ke mana pun. Keputusan simpan, lewati, dan buang disimpan di SQLite lokal
berdasarkan ID aset.

Target perangkat awal: iPhone 11, iOS 27, storage 128 GB.

## Stack

- Expo SDK 58, React Native, TypeScript
- `expo-media-library` untuk izin galeri, daftar aset, album, dan hapus batch
- `expo-file-system` untuk total dan sisa storage perangkat serta ukuran file lokal
- `expo-sqlite` untuk keputusan lokal
- `react-native-gesture-handler` dan `react-native-reanimated` untuk swipe
- `expo-video` untuk memutar video, `expo-haptics` untuk getaran umpan balik
- `@expo/vector-icons` untuk ikon vektor

Bundle identifier sementara: `id.leebsite.pilah`. Ini boleh diganti sebelum build pertama
didistribusikan. Setelah aplikasi pernah diunggah ke App Store Connect, bundle identifier
tidak bisa diganti lagi untuk aplikasi yang sama.

## Menjalankan di Windows

Prasyarat: Node.js versi LTS terbaru dan Git. Mac tidak diperlukan untuk menulis kode dan
mem-build lewat EAS, tetapi menjalankan simulator iOS tetap butuh Mac.

```powershell
cd Pilah
npm install
npm run typecheck
npm test
npx expo start
```

Untuk mencoba di iPhone fisik, cara yang benar adalah development build lewat EAS, karena
aplikasi ini memakai modul native galeri. Expo Go tidak cukup untuk menguji izin dan
penghapusan galeri secara penuh.

## Tes gratis di iPhone lewat sideload

Tanpa Apple Developer berbayar, Pilah bisa dites sebagai aplikasi asli lewat
sideload. Workflow `Build iOS unsigned IPA` di tab Actions membangun
`Pilah-unsigned.ipa` di runner macOS GitHub. Unduh artifact-nya, lalu pasang
dengan AltStore atau SideStore memakai Apple ID biasa. Batas Apple ID gratis:
aplikasi berhenti terbuka setelah 7 hari kalau tidak di-refresh, dan maksimal
3 aplikasi sideload aktif dalam satu perangkat. Jalur ini untuk pembuktian
awal dan pemakaian pribadi. Refresh mingguan adalah harga dari jalur gratis
ini; TestFlight dan App Store tidak dipakai karena membutuhkan Apple
Developer berbayar.

## Build development dan TestFlight lewat EAS

Kamu perlu akun Expo dan akun Apple Developer berbayar (99 USD per tahun) untuk memasang
aplikasi secara permanen di iPhone, membagikannya lewat TestFlight, dan menerbitkannya ke
App Store. Tanpa akun berbayar, aplikasi native tidak bisa dipasang permanen lewat jalur
resmi Apple.

```powershell
npm install --global eas-cli
eas login
eas build:configure
eas build --platform ios --profile development
```

Setelah build selesai, EAS memberi tautan atau QR untuk memasang development build di
iPhone yang terdaftar. Jalankan server pengembangan dengan:

```powershell
npx expo start --dev-client
```

Untuk TestFlight:

```powershell
eas build --platform ios --profile production
eas submit --platform ios --latest
```

Profil `development`, `preview`, dan `production` sudah disiapkan di `eas.json`. Login
Apple ID dan pembayaran akun developer selalu kamu lakukan sendiri, jangan pernah mengirim
password Apple ID lewat chat.

## Cara kerja ukuran file

Pilah tidak memindai ukuran semua foto di galeri. Alasannya, mengambil URI file asli bisa
memicu unduhan original dari iCloud dan membebani HP.

- Dashboard hanya menghitung jumlah foto dan video dari metadata ringan, plus total dan sisa
  storage perangkat.
- Kategori Video terbesar memeriksa ukuran maksimal 60 kandidat video terpanjang yang
  filenya ada di perangkat, lalu mengurutkannya dari yang terbesar.
- Di sesi swipe dan keranjang, ukuran dihitung bertahap hanya untuk item yang ditinjau.
- Item yang masih di iCloud ditandai sebagai belum terhitung, bukan diunduh diam-diam.
  Karena itu total keranjang adalah total yang sudah terhitung, dan UI menyebutnya apa adanya.

## Batasan iOS yang penting

- Pilah hanya mengelola galeri Photos. Cache dan data aplikasi lain, misalnya WhatsApp,
  tidak bisa dibersihkan dari aplikasi ini karena iOS mengisolasi data tiap aplikasi.
- Foto dan video yang dihapus masuk album **Recently Deleted** selama 30 hari. Ruang baru
  benar-benar lapang setelah album itu dikosongkan manual dari aplikasi Photos, atau setelah
  masa 30 hari lewat.
- Jika **iCloud Photos** aktif, menghapus di iPhone berarti menghapus juga di iCloud dan
  perangkat lain dengan akun Apple yang sama.
- Jika kamu memberi **akses terbatas**, Pilah hanya melihat foto dan video yang kamu pilih.
  Pilihan bisa ditambah dari tombol di dashboard atau layar izin.
- Memutar video yang file aslinya masih di iCloud bisa membutuhkan internet untuk mengunduh
  file tersebut, sesuai perilaku Photos. Fitur lain tetap offline.

## Struktur proyek

```text
App.tsx                     orkestrasi layar dan state utama
index.ts                    entry point
src/components/             kartu swipe dan komponen UI bersama
src/screens/                izin, dashboard, sesi swipe, keranjang
src/services/media.ts       akses galeri, storage, kategori, hapus batch
src/db/decisionsDb.ts       SQLite keputusan simpan/lewati/buang
src/lib/                    format ukuran/tanggal dan logika keputusan murni
src/theme.ts                token warna terang dan gelap
tests/                      tes logika murni
```

## Verifikasi yang sudah dijalankan

Di lingkungan Linux pembuat prototipe:

- `npm run typecheck`: bersih, tanpa error TypeScript.
- `npm test`: 5 tes lolos (format ukuran, durasi, total keranjang, transisi keputusan,
  masa tunda lewati).
- `npx expo config --type public`: konfigurasi terbaca, SDK 58.0.0, bundle identifier dan
  izin foto tampil benar.
- `npx expo export --platform ios`: bundle iOS berhasil dibuat.
- `npx expo-doctor`: 20 dari 20 pemeriksaan lolos.

Yang **belum** teruji: perilaku di iPhone fisik, termasuk dialog izin, akses terbatas,
preview video dari galeri asli, dialog konfirmasi hapus iOS, dan performa pada galeri besar.
Itu harus diuji lewat development build di iPhone 11 kamu sebelum aplikasi dianggap siap
dipakai menghapus foto sungguhan. Uji pertama sebaiknya memakai foto uji yang memang boleh
dihapus.

## Usulan tahap dan commit berikutnya

Belum ada commit atau push yang dibuat untuk prototipe ini. Usulan urutan tahap bila nanti
proyek ini dimasukkan ke GitHub atas nama Muhammad:

1. `chore: scaffold Expo SDK 58 dan konfigurasi Pilah`
2. `feat: dashboard storage dan kategori sesi`
3. `feat: sesi swipe simpan buang lewati dengan undo`
4. `feat: keranjang peninjauan dan hapus batch`
5. `docs: README, batasan iOS, dan panduan build EAS`
6. Berikutnya setelah uji iPhone: perbaikan hasil uji perangkat, lalu deteksi duplikat dan
   foto mirip sebagai fase kedua.
