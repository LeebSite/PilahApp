---
name: pilah-ios-ui
description: Panduan UI iOS anti slop untuk aplikasi Pilah, kartu foto, dan animasi swipe Simpan Buang. Pakai saat mengubah tampilan, kartu, atau animasi di repo ini.
---

# Pilah iOS UI

## Prinsip anti slop
- Satu layar satu pertanyaan. Elemen utama paling besar, sisanya tenang.
- Dilarang gradien besar, blob, pill pelangi, kartu pastel seragam, ikon lingkaran abu-abu identik, emoji sebagai ikon UI.
- Permukaan netral hangat di mode terang, arang di mode gelap. Emerald hanya untuk aksi utama dan Simpan. Merah hanya Buang. Amber hanya Lewati.
- Garis pemisah hairline 1px, bayangan sangat lembut atau tidak ada. Radius konsisten, kartu 20, tombol 16, chip 999.
- Tipografi enam tingkat saja: display 40, headline 26, title 18, body 16, sub 14, caption 12. Angka storage dan progres pakai tabular nums.
- Ikon satu keluarga Ionicons, ukuran konsisten 20 sampai 24, ikon besar hanya untuk latar keputusan swipe.
- Teks Indonesia sederhana, jujur, tanpa janji berlebihan. Metadata foto font mono kecil di bilah bawah kartu.
- Target sentuh minimal 44pt, tombol keputusan di zona jempol bawah, hormati safe area.

## Kartu foto swipe
- Foto adalah pahlawan, memenuhi kartu, resizeMode contain di atas latar hitam kartu.
- Kartu berikutnya mengintip kecil di belakang, skala dan opacity lebih rendah, tidak menutupi latar keputusan.
- Urutan lapisan wajib: kartu berikutnya paling bawah, latar keputusan di tengah, kartu aktif paling atas. Pakai zIndex eksplisit.
- Metadata tidak menutupi tombol dan tidak menghalangi gesture, pointerEvents none.

## Animasi swipe keputusan
- Geser kanan Simpan: kartu mengikuti jari, rotasi maksimal 7 derajat, di belakang terungkap latar hijau gelap penuh dengan ikon jempol besar dan tulisan Simpan besar hijau terang di sisi kiri.
- Geser kiri Buang: cerminnya, latar merah gelap penuh, ikon tong sampah besar, tulisan Buang besar merah terang di sisi kanan.
- Opacity latar mengikuti jarak geser dari 16 sampai ambang 110. Ikon dan tulisan harus benar-benar terlihat saat kartu bergeser, bukan tertutup kartu berikutnya.
- Belum lewat ambang lalu dilepas: kartu memantul balik spring halus, latar memudar.
- Lewat ambang: kartu meluncur keluar 180ms, haptic medium, keputusan tercatat.
- Geser atas Lewati tetap bekerja.
- Dilarang kapsul glow besar, lingkaran ikon di tengah foto, label stempel, dan efek yang menutupi foto atau tombol bawah.
- Animasi hanya transform dan opacity lewat react-native-reanimated, jangan animasikan layout.

## Verifikasi
- Sesudah mengubah UI jalankan npm run typecheck dan npm test.
- Jangan ubah logika keputusan, database, kategori, atau layar lain tanpa diminta.
- Commit Bahasa Indonesia satu fitur satu commit atas nama Muhammad Ghalib Pradipa tanpa Co-authored-by, push hanya ke branch rilis-v060, jangan sentuh main.

## Hero blurry dan kedalaman
- Arah visual pemilik: hero atas bidang warna hidup gradien emerald ke teal dengan semburat kuning lembut di sudut, terasa blurry dan berkedalaman, bukan flat. Ini satu-satunya bidang gradien besar di layar.
- Angka pahlawan besar di atas hero, dua kolom dipisah garis vertikal tipis tembus pandang, chip kecil kaca transparan untuk keterangan.
- Token: gelap latar #0B0F0E kartu #161C1A terangkat #1D2421 teks #F4F7F5 pendukung #9AA8A2. Terang latar #F4F6F4 kartu #FFFFFF teks #12211B pendukung #5C6B64. Emerald #047857, emerald terang #34D399, teal hero #0D9488, semburat kuning #F59E0B opacity rendah, merah Buang #DC2626, amber Lewati #D97706.
- Hero sama di mode terang dan gelap, permukaan di bawahnya yang berubah. Teks hero putih, pendukung rgba(255,255,255,0.78), chip kaca rgba(255,255,255,0.16).
- Rasa blurry berlapis: dasar emerald, teal opacity 0.55 kanan atas, kuning opacity 0.28 sudut kanan bawah, putih opacity 0.06 kiri atas, lapisan dekoratif pointerEvents none, overflow hidden radius hero bawah 28.
- Jangan tambah dependensi gradien tanpa persetujuan. Cek package.json, bila expo-linear-gradient belum ada pakai lapisan View bertumpuk.
- Radius kartu 20, kartu kecil 16, tombol 16, chip 999. Margin layar 16, jarak kartu 12, padding kartu 16.
- Jangan ambil tab bawah, grafik, atau isi aplikasi keuangan dari referensi. Ambil hero, hierarki angka, dan permukaan kartunya saja.
