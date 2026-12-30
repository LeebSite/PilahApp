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
