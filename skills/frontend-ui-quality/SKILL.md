---
name: frontend-ui-quality
description: Mencegah dan memperbaiki 44 masalah UI yang sering dikeluhkan pengguna, dari dropdown bawaan browser, form, modal, toast, tabel, navigasi, login/OTP, sampai aksesibilitas. Gunakan setiap kali membuat, mengubah, atau mereview tampilan web (React, Vue, Svelte, Next.js, HTML/CSS), termasuk saat pengguna hanya bilang "buatkan form", "bikin halaman admin", "tambahkan modal", "tombolnya tidak bereaksi", "filter hilang setelah back", atau "rapikan UI". Use when building, fixing, or reviewing any web UI - forms, modals, dropdowns, toasts, data tables, dashboards, navigation, login screens, or accessibility - even if the user does not mention UX quality. Bukan untuk API, database, atau logika server; untuk itu pakai backend-api-quality.
---

# Kualitas UI Frontend

UI sering terlihat selesai di demo tetapi mengecewakan saat dipakai: isian hilang, tombol diam, Ctrl+klik rusak. Skill ini berisi 44 masalah semacam itu beserta perbaikannya. Nomor masalah (1-44) tetap sama di semua file, jadi pakai nomor itu saat melapor.

## Pilih mode kerja

- **Membuat atau mengubah UI:** terapkan aturan yang relevan sejak awal, lalu jalankan tes cepat di bawah pada bagian yang disentuh.
- **Review atau audit:** baca kode, cocokkan dengan referensi, lalu laporkan memakai format di bagian akhir. Jangan mengubah kode kecuali diminta.
- **Memperbaiki keluhan:** cari akar masalahnya, perbaiki, lalu cek apakah pola yang sama ada di komponen lain.

## Langkah

1. Kenali stack, komponen dasar, dan gaya yang sudah ada. Pakai ulang komponen dan library proyek; menambah library baru untuk satu dropdown biasanya tidak sepadan.
2. Baca hanya referensi yang sesuai dengan bagian yang dikerjakan:

| Sedang mengerjakan | Baca | Nomor |
|---|---|---|
| Dropdown, date picker, dialog bawaan, form, login, OTP | [references/komponen-dan-form.md](references/komponen-dan-form.md) | 1-11, 39-41 |
| Tombol, loading, modal, toast | [references/feedback-dan-overlay.md](references/feedback-dan-overlay.md) | 12-14, 18-26 |
| Tabel, filter, dashboard, link, routing | [references/data-dan-navigasi.md](references/data-dan-navigasi.md) | 27-38 |
| Layout, mobile, kontras, label | [references/layout-dan-aksesibilitas.md](references/layout-dan-aksesibilitas.md) | 15-17, 42-44 |
| Asal klaim atau angka | [references/sumber.md](references/sumber.md) | - |

3. Perbaiki di komponen dasar bila masalahnya berulang, bukan di tiap halaman.
4. Uji di browser bila tersedia. Kalau tidak bisa, katakan apa yang belum diuji.

## Dahulukan ini

Tujuh masalah ini membuat pengguna kehilangan pekerjaan atau buntu, jadi periksa lebih dulu:

| No. | Masalah | Yang diharapkan |
|---|---|---|
| 12 | Klik tombol, tidak ada reaksi | Loading terlihat, kirim ganda dicegah, hasil ditampilkan |
| 6 | Tombol disabled tanpa alasan | Tombol aktif lalu menunjukkan isian yang kurang, atau syaratnya tertulis |
| 7 | Error baru muncul setelah submit | Validasi setelah satu kolom selesai diisi |
| 18 | Klik di luar modal menghapus isian | Modal berisi input tidak tertutup begitu saja |
| 27 | Filter hilang setelah kembali | Filter, urutan, dan halaman ada di URL |
| 34 | Ctrl+klik tidak membuka tab baru | Navigasi memakai `<a href>` |
| 39 | OTP tidak bisa di-paste | Satu input dengan `autocomplete="one-time-code"` |

## Prinsip untuk kasus yang tidak tercantum

- **Jangan hilangkan pekerjaan pengguna.** Isian, filter, posisi scroll, dan langkah aktif harus bertahan (18, 19, 27, 35, 36).
- **Jangan rusak perilaku browser.** Back, tab baru, paste, pencarian, dan password manager harus tetap jalan (20, 34, 38, 39, 40).
- **Jangan diam.** Setiap aksi punya tanda sedang diproses, berhasil, atau gagal (12, 24, 29).

Komponen bawaan browser tidak selalu salah. `<select>` bawaan sering lebih nyaman di HP, dan komponen custom yang tidak mendukung keyboard lebih buruk daripada bawaan. Ganti hanya jika penggantinya setara secara aksesibilitas.

## Tes cepat

- [ ] Klik tombol simpan dua kali dengan cepat: hanya satu permintaan terkirim (12)
- [ ] Putuskan jaringan lalu simpan: error jelas dan isian tetap ada (12, 25)
- [ ] Isi modal, klik di luar, lalu seleksi teks sampai kursor keluar modal: isian tetap ada (18, 19)
- [ ] Pasang filter, buka detail, tekan Back: filter dan posisi scroll kembali (27, 35)
- [ ] Ctrl+klik setiap link dan baris tabel yang membuka halaman: tab baru terbuka (34)
- [ ] Jalankan alur utama hanya dengan keyboard: fokus terlihat dan tidak ada yang terlewat (1, 13)
- [ ] Coba data kosong, teks sangat panjang, dan jaringan lambat (14)
- [ ] Buka di lebar 375 px: tidak ada scroll horizontal pada halaman (17)
- [ ] Paste OTP dan isi login lewat password manager (39, 40)

## Format laporan review

Urutkan dari dampak terbesar. Laporkan hanya yang benar-benar ditemukan di kode; nomor yang tidak relevan tidak perlu disebut.

```markdown
## Hasil review UI

| Prioritas | No. | Lokasi | Dampak ke pengguna | Perbaikan |
|---|---|---|---|---|
| Tinggi | 18 | src/EditModal.tsx:42 | Isian hilang saat klik di luar | Cegah tutup jika form berubah |

**Belum bisa dipastikan:** hal yang perlu diuji di browser atau HP.
```
