# Komponen bawaan, formulir, dan login

Contoh memakai HTML dan React. Sesuaikan dengan stack proyek.

## A. Komponen bawaan browser

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 1 | Panah dropdown mepet ke kanan, daftar opsi flat | `<select>` tanpa gaya | Minimal `appearance: none`, ikon sendiri, dan `padding-right`. Untuk daftar opsi custom, pakai komponen yang mendukung keyboard |
| 2 | `alert()` | `alert(` | Pesan inline, modal, atau toast sesuai tingkat pentingnya |
| 3 | Date picker sulit dipakai dan tidak konsisten | `type="date"` pada alur penting | Komponen yang aksesibel; uji zona waktu dan rentang tanggal |
| 4 | `confirm()` dan `prompt()` | `confirm(`, `prompt(` | Modal konfirmasi, atau aksi yang bisa diurungkan |
| 5 | Input file, checkbox, scrollbar, dan pesan validasi bawaan | `required` tanpa pesan sendiri | Samakan gaya dan tulis pesan validasi dalam bahasa aplikasi |

Gaya minimal untuk `<select>` (1):

```css
.select {
  appearance: none;
  padding: 0.5rem 2.5rem 0.5rem 0.75rem;
  background: url("/icons/chevron-down.svg") no-repeat right 0.75rem center / 1rem;
}
```

- Komponen siap pakai: Radix UI, React Aria, atau shadcn/ui. Cek dulu apakah proyek sudah punya salah satunya.
- Dropdown custom wajib bisa dibuka, dipilih, dan ditutup dengan Tab, panah, Enter, dan Escape. Di HP, `<select>` bawaan sering lebih nyaman.
- Tanggal tanpa jam (misalnya tanggal lahir) simpan sebagai `YYYY-MM-DD`. `new Date("2026-01-05")` dibaca sebagai UTC, sehingga bisa tampil sebagai tanggal 4 di zona waktu barat (3).
- Untuk aksi yang bisa dibatalkan, tombol "Urungkan" lebih baik daripada konfirmasi yang lama-lama diklik tanpa dibaca (4).

## B. Formulir

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 6 | Tombol disabled tanpa penjelasan | `disabled={!isValid}` | Biarkan aktif lalu tunjukkan isian yang kurang, atau tulis syaratnya |
| 7 | Error baru muncul setelah submit | Validasi hanya di `onSubmit` | Validasi inline setelah satu kolom selesai diisi |
| 8 | Error muncul saat baru mengetik | Validasi di setiap `onChange` | Tunggu `blur`; setelah error tampil, hapus begitu isian benar |
| 9 | Placeholder dijadikan label | `placeholder` tanpa `<label>` | Label selalu terlihat di atas input |
| 10 | Keyboard HP salah jenis | `type="text"` untuk semua | Atur `type` dan `inputmode` |
| 11 | Tahun lahir mulai dari tahun terbaru | Dropdown berisi 100 tahun | Input ketik untuk tanggal, bulan, dan tahun |

Waktu validasi yang memenuhi 7 dan 8 sekaligus:

1. Pengguna mengetik pertama kali: diam.
2. Pengguna meninggalkan kolom: validasi, tampilkan error bila salah. Kolom kosong yang baru dilewati tidak perlu langsung ditandai.
3. Pengguna memperbaiki kolom yang error: validasi di setiap ketikan dan hapus error begitu benar.
4. Submit: validasi semua, lalu pindahkan fokus ke kolom pertama yang salah.

Kolom dengan label dan error yang terhubung (7, 9, 43):

```tsx
<div className="field">
  <label htmlFor="email">Email</label>
  <input
    id="email"
    name="email"
    type="email"
    autoComplete="email"
    aria-invalid={Boolean(error)}
    aria-describedby={error ? "email-error" : undefined}
  />
  {error && <p id="email-error">{error}</p>}
</div>
```

Pakai `noValidate` pada `<form>` bila menampilkan pesan sendiri, supaya balon bawaan browser tidak ikut muncul (5).

| Isian | Atribut (10) |
|---|---|
| Email | `type="email"` |
| Telepon | `type="tel"` |
| Kode angka | `type="text" inputmode="numeric"` |
| Nominal desimal | `type="text" inputmode="decimal"` |

Hindari `type="number"` untuk kode, nomor kartu, atau nomor identitas: angka nol di depan bisa hilang dan nilainya bisa berubah karena scroll.

## I. Login

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 39 | Kotak OTP terpisah dan tidak bisa di-paste | Enam `<input maxlength="1">` | Satu input dengan `autocomplete="one-time-code"` |
| 40 | Password manager gagal atau paste diblokir | `onPaste` dengan `preventDefault`, input di luar `<form>` | `<form>` dan `autocomplete` yang benar; jangan memformat di setiap ketikan |
| 41 | Aturan password terlalu ketat | Regex wajib simbol, `maxlength` pendek | Kurangi aturan komposisi; dukung password panjang |

```html
<form method="post" action="/login">
  <label for="username">Email</label>
  <input id="username" name="username" type="email" autocomplete="username" />

  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" />

  <button type="submit">Masuk</button>
</form>

<label for="otp">Kode verifikasi</label>
<input id="otp" name="otp" type="text" inputmode="numeric" autocomplete="one-time-code" />
```

- Form daftar dan ganti password memakai `autocomplete="new-password"`.
- Buang spasi dan tanda hubung dari OTP saat submit, dan jangan pasang `maxlength` yang memotong hasil paste seperti `123 456`.
- Tampilan enam kotak masih bisa dibuat lewat CSS di atas satu input.
- Syarat password yang tersisa ditulis sebelum pengguna mengetik, bukan setelah gagal. Batas yang sama harus berlaku di server.
