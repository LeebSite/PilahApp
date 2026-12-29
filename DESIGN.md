# PILAH — Spesifikasi Teknis dan Desain UI

## Disclaimer

Dokumen ini hanya merancang **bagaimana UI Pilah didesain dan bagaimana
desain itu diterjemahkan ke kode**. Dokumen ini bukan tampilan akhir dan
bukan izin mengubah produk.

Alur kerjanya:

1. AI desainer membaca dokumen ini dan menghasilkan rancangan UI beserta
   penalarannya: struktur layar, token, komponen, dan keadaan tiap layar.
2. Pemilik menilai dan menyetujui rancangan itu.
3. Hasil rancangan dilempar kembali ke Muse untuk diimplementasikan ke
   kode React Native yang sudah ada, per tahap, dengan verifikasi.
4. AI desainer tidak menulis kode produksi, tidak mengubah logika, dan
   tidak menambah fitur di luar dokumen ini.

Metode desain mengikuti artikel Halo Designers, "Cara bikin UI mobile
app pakai AI buat UI/UX designer": arah visual ditulis di dokumen,
versi pertama dibuat, lalu revisi satu masalah per putaran dengan urutan
layer dekoratif, skala teks, baru font, ikon, dan warna. Dark mode
terakhir. Keputusan yang disetujui dicatat balik ke dokumen ini.

---

## 1. Produk

**Pilah** adalah aplikasi iOS pribadi untuk membersihkan galeri foto dan
video yang penuh. Pengguna meninjau media satu per satu dengan swipe:
kanan Simpan, kiri Buang (ditandai dulu, bukan langsung dihapus), atas
Lewati. Item yang ditandai masuk keranjang peninjauan, lalu dihapus
sekaligus setelah ditinjau ulang.

- Pemilik dan pengguna tunggal: Muhammad Ghalib Pradipa, Pekanbaru.
- Perangkat acuan: iPhone 11, iOS 26, storage 128 GB mudah penuh.
- Galeri acuan: sekitar 6.684 foto, 394 video, 619 screenshot.
- Hasil nyata: 672 item dipilah, 695 MB dibebaskan, sisa 9,11 GB dari
  121,95 GB, duplikat 350 kelompok berpotensi lega 1,37 GB.
- Repo: github.com/LeebSite/PilahApp, publik, open source, MIT.
- Versi terbit terakhir: v0.5.0. Redesign ini untuk versi berikutnya.
- Bahasa antarmuka: Bahasa Indonesia sederhana, tanpa jargon.
- Full offline. Foto tidak pernah diunggah. Privasi adalah nilai jual
  utama, ditampilkan tenang, bukan badge mencolok.

Bukan Pilah: bukan editor foto, bukan cloud backup, bukan pembersih
cache aplikasi lain (iOS tidak mengizinkan), bukan media sosial.

---

## 2. Stack dan struktur kode saat ini

- Expo SDK 58, React Native 0.88, React 19, TypeScript.
- Navigasi: state manual di `App.tsx`, tanpa library navigasi.
- Ikon: Ionicons dari `@expo/vector-icons`, satu keluarga.
- Font: Red Hat Text, Instrument Sans, Source Code Pro lewat
  `@expo-google-fonts/*` dan `expo-font`.
- Galeri: `expo-media-library`. Video: `expo-video` dengan URI
  PhotoKit `ph://`. Storage: `expo-file-system`.
- Keputusan swipe: SQLite lewat `expo-sqlite`, per asset ID.
- Gesture: `react-native-gesture-handler` + `react-native-reanimated`.
- Haptics: `expo-haptics`. Safe area: `react-native-safe-area-context`.
- Distribusi: sideload gratis AltStore, tanda tangan 7 hari. Tidak ada
  App Store, TestFlight, atau akun Apple berbayar.

Struktur file yang sudah ada dan menjadi acuan implementasi:

```text
App.tsx                        state layar, judul kategori, alur sesi
index.ts                       entry point
src/types.ts                   CategoryId, Decision, SessionMode,
                               MediaItem, StorageInfo
src/theme.ts                   token warna light/dark, font, useTheme()
src/services/media.ts          query galeri, kategori, storage, hapus
src/db/decisionsDb.ts          SQLite keputusan dan statistik
src/lib/decisions.ts           aturan Simpan, Lewati, Tinjau ulang
src/lib/duplicates.ts          pengelompokan duplikat dan mirip
src/lib/smartCategories.ts     kategori sampah cerdas
src/lib/stats.ts               statistik hasil bersih-bersih
src/lib/format.ts              format byte, tanggal, durasi milidetik
src/components/ui.tsx          komponen bersama
src/components/SwipeCard.tsx   kartu swipe, label keputusan, video
src/screens/DashboardScreen.tsx  beranda atau menu utama
src/screens/SwipeScreen.tsx      sesi swipe
src/screens/DuplicatesScreen.tsx duplikat dan mirip
src/screens/ReviewScreen.tsx     keranjang peninjauan
src/screens/PermissionScreen.tsx izin galeri
tests/*.test.ts                tes logika, dijalankan tsx --test
```

Aturan teknis yang tidak boleh dilanggar rancangan:

- Sesi swipe maksimal 50 item, kandidat diambil per halaman.
- Simpan tidak muncul lagi di mode Belum ditinjau. Lewati kembali
  setelah 7 hari. Tinjau ulang menampilkan Simpan dan Lewati mulai
  keputusan paling lama. Keranjang tidak tampil di sesi mana pun.
- Hapus masuk Recently Deleted 30 hari. iCloud Photos aktif berarti
  hapus berlaku di semua perangkat. Peringatan wajib sebelum hapus.
- Durasi dan waktu metadata dalam milidetik.
- Ukuran item hanya-iCloud tidak dihitung bila memicu unduh original.
  Total diberi label diketahui atau perkiraan.
- iOS tidak punya penanda resmi hasil kamera. Kategori Hasil kamera
  disaring dari metadata dan labelnya harus jujur soal dugaan.

---

## 3. Layar dan pertanyaan utamanya

Satu layar menjawab satu pertanyaan. Lima pertanyaan dalam satu layar
adalah dashboard, dan itu yang dihindari.

### 3.1 Beranda

Pertanyaan: "Berapa ruang yang masih bisa kupakai, dan mulai pilah
dari mana?"

Komponen dari atas: header logo dan penanda offline, hero satu angka
utama sisa storage dengan progres dan hasil bersih-bersih, segmented
control Belum ditinjau atau Tinjau ulang, daftar kategori, banner
keranjang bila berisi, statistik, tombol utama Lanjut pilah 50 item di
area jempol, aksi kecil reset keputusan dan pilih foto lain.

Urutan kategori: Hasil kamera, Video terbesar, Duplikat dan mirip,
Screenshot, Foto terlama, Rekaman layar, Media WhatsApp, Unduhan dan
simpan, Gambar kecil, Video panjang, Semua media. Tiap baris menampilkan
jumlah belum ditinjau dan total.

### 3.2 Sesi swipe

Pertanyaan: "Item ini simpan, buang, atau lewati?"

Kartu media besar, kartu berikutnya mengintip, label SIMPAN, BUANG,
LEWATI mengikuti geser, progress dan hitungan x dari 50, metadata
tanggal, ukuran, resolusi, durasi, album, tombol Buang, Lewati, Simpan,
undo, tombol play video di luar area gesture, gesture mati selama
video diputar.

### 3.3 Duplikat dan mirip

Pertanyaan: "Kelompok mana yang paling banyak membebaskan ruang?"

Kelompok foto sama persis dan jepretan beruntun, satu ditandai Simpan,
sisanya bisa ditandai ke keranjang, tidak ada hapus langsung, label
jujur bahwa mirip adalah dugaan metadata.

### 3.4 Keranjang peninjauan

Pertanyaan: "Item ini benar-benar kuhapus?"

Grid thumbnail, total ukuran diketahui, keluarkan item satu per satu,
peringatan Recently Deleted dan iCloud, tombol hapus batch berjumlah.

### 3.5 Izin galeri

Pertanyaan: "Kenapa Pilah butuh akses galeri?"

Logo P, penjelasan privasi singkat, satu tombol utama, keadaan akses
terbatas dan ditolak dengan bahasa tenang.

---

## 4. Aturan mobile

- Frame acuan 393x852. Margin layar 16, gap 12.
- Satu layar satu pertanyaan, angka utama paling atas.
- Maksimal 1 kartu besar dan 1 bar besar per layar.
- Tombol utama di area jempol, status bar tidak dihilangkan.
- Target sentuh minimal 44pt.
- Light mode dikunci dulu, dark mode terakhir dari token.

---

## 5. Arah visual dan anti-template

Identitas yang disetujui pemilik: logo P desain pemilik, emerald warna
primer di atas permukaan netral, tidak tok hijau. Hijau hanya aksi
utama, progres, dan Simpan. Merah hanya Buang, amber hanya Lewati.
Warna kategori satu keluarga emerald muda ke tua, bukan pelangi.

Hindari yang membuat tampilan terasa AI: gradien besar generik,
tumpukan kartu putih membulat setara, shadow tebal di semua elemen,
ikon lingkaran abu sama untuk semua kategori, ketebalan teks seragam
dengan hierarki datar, emoji sebagai ikon, ilustrasi stok, gambar
generate AI, copy promosi dan klaim tidak terbukti.

Layer dekoratif berasal dari produknya: hero beranda memakai strip
thumbnail asli galeri pengguna yang diredupkan, angka utama di atasnya,
satu kartu pratinjau miring maksimal 3 derajat, bawahnya daftar biasa
maksimal 1 kartu. Batas angka wajib, dekorasi tanpa batas kebablasan.

---

## 6. Token dan kit komponen untuk implementasi

Rancangan harus bisa diterjemahkan langsung ke `src/theme.ts` dan
`src/components/ui.tsx`. AI desainer menyerahkan token, bukan gambar
saja.

Skala teks enam token, tidak ada ukuran lain:

```ts
export const typeScale = {
  display:  { fontSize: 40, lineHeight: 44 },
  headline: { fontSize: 26, lineHeight: 30 },
  title:    { fontSize: 18, lineHeight: 24 },
  body:     { fontSize: 16, lineHeight: 22 },
  sub:      { fontSize: 14, lineHeight: 20 },
  caption:  { fontSize: 12, lineHeight: 16 },
} as const;
```

Token warna mengikuti bentuk `Theme` yang sudah ada di `src/theme.ts`:
background, surface, surfaceMuted, surfaceContainer, text, textMuted,
border, primary, onPrimary, primaryContainer, onPrimaryContainer,
secondary, accent, pale, heroBackground, heroText, heroMuted, keep,
keepContainer, trash, trashSolid, trashContainer, onTrashContainer,
skip, skipContainer, onSkipContainer, warningBackground, warningText,
overlay. Rancangan boleh mengusulkan nilai baru, tidak boleh menambah
peran warna tanpa alasan tertulis.

Kit komponen yang dirancang, masing-masing dengan props dan keadaan:

- `AppHeader`: logo, nama, penanda offline.
- `StorageHero`: angka utama, total, rasio progres, hasil bersih.
- `ModeSwitch`: Belum ditinjau dan Tinjau ulang, keadaan aktif.
- `CategoryRow`: ikon, judul, subjudul, hitungan, chevron, ditekan.
- `TrashBanner`: jumlah item, total ukuran, ditekan.
- `StatsRow`: dibebaskan, dipilah, belum ditinjau, keranjang.
- `PrimaryButton`: label, ikon opsional, nonaktif, ditekan.
- `SwipeCard`: media, label keputusan, metadata, video, loading, error.
- `DecisionBar`: Buang, Lewati, Simpan, undo.
- `StateView`: loading, kosong, error, akses terbatas.

Setiap layar dirancang dalam semua keadaannya: loading, kosong, error,
akses terbatas, keranjang kosong dan berisi, mode Tinjau ulang, light
dan dark. Rancangan yang hanya menunjukkan keadaan ideal ditolak.

---

## 7. Kategori Hasil kamera, rancangan teknis

Fitur baru yang menyertai redesign: semua foto dan video hasil jepretan
kamera bisa dipilah khusus, tanpa tercampur screenshot, unduhan, dan
kiriman aplikasi lain.

- Tambah `hasil-kamera` ke `CategoryId` di `src/types.ts`.
- Tambah hitungan total dan belum ditinjau ke `StorageInfo`.
- Query di `src/services/media.ts`: media foto dan video, saring keluar
  subtype screenshot dan rekaman layar, utamakan nama file pola kamera
  seperti `IMG_` dan `IMG_E`, keluarkan album WhatsApp dan unduhan.
- Aturan saring ditulis sebagai fungsi murni di `src/lib/` supaya bisa
  dites tanpa galeri asli, dengan tes nama file kamera, screenshot,
  kiriman, dan unduhan.
- Label UI jujur: hasil kamera adalah dugaan metadata karena iOS tidak
  memberi penanda resmi.
- Kategori ini masuk urutan teratas daftar beranda dan sesi swipe yang
  sama, tanpa layar baru.

---

## 8. Urutan revisi dan format penalaran

Satu masalah per putaran, pemilik menilai tiap putaran.

1. Layer dekoratif: hero thumbnail galeri, satu kartu pratinjau,
   daftar biasa. Jangan sentuh struktur, isi, urutan, logika.
2. Skala teks dan komponen: audit ukuran sekarang, pangkas enam token,
   kit komponen, susun ulang layar dari kit. Jangan sentuh warna, font.
3. Font, ikon, warna: tiga pasangan font dirender berdampingan,
   pemilik memilih, ikon satu keluarga, warna kategori emerald muda
   ke tua. Jangan sentuh layout dan ukuran.
4. Dark mode: diturunkan dari token, latar gelap netral, kartu lebih
   terang, hero diturunkan, cek kontras teks sekunder.

Setiap putaran diserahkan dalam empat bagian: masalah spesifik,
referensi dan bagian yang diambil, perubahan dengan batas angka, dan
yang tidak disentuh. Prompt "bikin lebih bagus" dilarang.

Hasil serah terima ke Muse untuk implementasi:

- Gambar PNG tiap layar dan keadaan, bisa dinilai dari HP. HTML
  preview tidak bisa dilihat pemilik, jangan jadikan satu-satunya hasil.
- Tabel token warna dan teks final.
- Spesifikasi komponen: nama, props, keadaan, perilaku ditekan.
- Catatan penalaran per keputusan, singkat dan spesifik.
- Daftar yang sengaja tidak diubah.

---

## 9. Implementasi dan verifikasi oleh Muse

Setelah rancangan disetujui pemilik, Muse mengimplementasikan per
tahap, satu tahap satu commit Bahasa Indonesia atas nama pemilik saja,
tanpa bot dan tanpa Co-authored-by:

1. Token tema dan skala teks di `src/theme.ts`.
2. Kit komponen di `src/components/ui.tsx`.
3. Beranda baru di `src/screens/DashboardScreen.tsx`.
4. Kategori Hasil kamera di types, media service, dan tes.
5. Layar lain mengikuti kit yang sama.
6. Dark mode dan audit kontras.

Verifikasi tiap tahap: `npm run typecheck`, `npm test`, Expo Doctor,
export bundle iOS, lalu CI. Build IPA unsigned lewat GitHub Actions dan
install menimpa lewat AltStore supaya data keputusan tidak hilang.
Jangan mengklaim terverifikasi di iPhone fisik sebelum pemilik menguji.

Batasan proses: jangan push ke main PilahApp sebelum pemilik
menyelesaikan force-push riwayat v0.5.0 dari laptopnya. Kerja lokal
dulu. Tutorial ditandai perangkatnya, (di laptop) dan (di HP).

---

## 10. Kriteria selesai

- Beranda menjawab pertanyaan utamanya dalam 3 detik pertama.
- Tidak ada gradien generik dan tumpukan kartu setara.
- Tepat enam ukuran teks, satu keluarga ikon.
- Hasil kamera ada, label dugaannya jujur, tes saringannya lolos.
- Semua keadaan layar tampil, dark mode kontrasnya terbaca.
- Typecheck dan tes hijau, pemilik menyetujui gambar sebelum kode.

---

## 11. Referensi rasa yang disetujui pemilik (30 Desember 2026)

- AI Cleaner App, Smart Clean and Storage Optimization (Dribbble
  27830667): diambil rasa gauge storage setengah lingkaran dengan angka
  raksasa sebagai hero, narasi sebelum dan sesudah, dan layar selesai
  yang dirayakan singkat. Tidak diambil gradien pastel dan badge promo.
- iOS Cleaning App (Dribbble 26091423): diambil identitas per fitur dan
  konsistensi struktur daftar. Tidak diambil ikon 3D render, gradien
  pelangi, dan paywall.
- Kontak duplikat layak masuk rencana berikutnya. Email tidak bisa
  dibersihkan dari aplikasi iOS biasa dan jalan Gmail API bertabrakan
  dengan janji offline Pilah.
- Glow sesi swipe: emerald dari sisi kiri dengan ikon folder untuk
  Simpan, merah dari sisi kanan dengan ikon tong sampah untuk Buang.
  Glow hanya di tengah sisi kartu, tidak memakan tepi atas dan bawah,
  ujungnya membulat supaya tidak terpotong di dekat tombol.
