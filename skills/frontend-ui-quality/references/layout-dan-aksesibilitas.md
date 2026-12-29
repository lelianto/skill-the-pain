# Layout, mobile, dan aksesibilitas

## D. Layout dan interaksi

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 15 | Layout bergeser saat loading | `<img>` tanpa ukuran, spinner kecil diganti konten tinggi | Isi `width` dan `height`; sediakan ruang untuk konten yang menyusul |
| 16 | Filter membekukan halaman setiap kali opsi dipilih | Seluruh halaman diblokir selama memuat | Muat di latar belakang, atau sediakan tombol "Terapkan" |
| 17 | Versi mobile terbengkalai | Lebar tetap dalam px, aksi hanya lewat hover | Uji di HP sungguhan; periksa area sentuh dan lebar layout |

Gambar tanpa pergeseran (15):

```html
<img src="/produk.jpg" alt="Tas kanvas warna krem" width="800" height="600" />
```

```css
img { max-width: 100%; height: auto; }
```

- Skeleton harus setinggi konten akhirnya. Banner yang menyusul diberi ruang sejak awal atau ditampilkan sebagai overlay.
- Untuk 16, tunda pencarian teks sekitar 300 ms dan batalkan permintaan lama, supaya hasil lama tidak menimpa hasil baru. Tombol "Terapkan" cocok bila query lambat atau pengguna biasa memilih banyak filter.
- Untuk 17:
  - Area sentuh yang nyaman sekitar 44 x 44 px; WCAG 2.2 tingkat AA mensyaratkan minimal 24 x 24 px dengan beberapa pengecualian.
  - Pakai ukuran font input minimal 16 px, karena Safari di iPhone memperbesar halaman bila lebih kecil.
  - Pakai `100dvh`, bukan `100vh`, untuk tinggi layar penuh.
  - Semua aksi yang muncul saat hover harus punya jalan lain di layar sentuh.
  - Emulator browser membantu, tetapi tidak menggantikan HP sungguhan. Sebut bila belum diuji di perangkat asli.

## J. Keterbacaan dan aksesibilitas

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 42 | Teks terlalu pucat | Abu-abu muda di atas putih | Kontras minimal 4,5:1 untuk teks biasa |
| 43 | Input tanpa label | `<input>` tanpa `<label>` | Hubungkan `<label>` ke setiap input |
| 44 | Tombol ikon tanpa nama | `<button><Icon /></button>` | Tambahkan teks atau `aria-label` |

```tsx
<button type="button" aria-label="Hapus Tas kanvas">
  <TrashIcon aria-hidden="true" />
</button>
```

- Hitung kontras dengan alat (DevTools, axe, atau Lighthouse), bukan perkiraan mata. Teks besar serta batas komponen boleh 3:1. Periksa juga mode gelap dan teks di atas gambar.
- Kolom pencarian yang secara desain tanpa label terlihat tetap butuh `aria-label`. Untuk formulir biasa, pakai label yang terlihat (9).
- Nama tombol menjelaskan aksi dan objeknya. "Hapus Tas kanvas" lebih berguna daripada dua puluh tombol bernama "Hapus".
- Warna saja tidak cukup untuk menandai error atau status; tambahkan teks atau ikon.
- Alat otomatis hanya menemukan sebagian masalah. Tetap coba alur utama dengan keyboard.
