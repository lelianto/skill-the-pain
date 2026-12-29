# Tabel, dashboard, dan navigasi

## G. Tabel dan dashboard

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 27 | Filter hilang setelah kembali | Filter hanya di `useState` | Simpan filter, urutan, dan halaman di URL |
| 28 | Tidak ada "Hapus semua filter" | Reset harus satu per satu | Satu tombol reset |
| 29 | "Pilih semua" hanya memilih halaman yang tampil | Seleksi dari baris yang dirender | Tulis jumlah terpilih dan tawarkan memilih seluruh hasil |
| 30 | Header hilang saat scroll | `<th>` tanpa `sticky` | Header sticky |
| 31 | Kolom nama ikut tergeser | Tabel lebar tanpa kolom beku | Bekukan kolom pertama |
| 32 | Scroll horizontal kembali ke awal setelah sort atau filter | Tabel diganti spinner lalu dirender ulang | Pertahankan posisi scroll saat data diperbarui |
| 33 | Angka rata kiri, format campur | `toString()` atau format manual | Rata kanan, `tabular-nums`, satu format angka |

Filter di URL (27, 28):

```ts
function setFilter(key: string, value: string | null) {
  const params = new URLSearchParams(location.search);
  if (value) params.set(key, value);
  else params.delete(key);
  params.delete("page"); // hasil berubah, jadi mulai lagi dari halaman 1
  router.replace(`${location.pathname}?${params}`);
}
```

- `replace` cocok untuk perubahan kecil seperti mengetik pencarian, supaya Back tidak mundur per huruf. `push` cocok untuk pindah halaman hasil.
- Validasi nilai dari URL sebelum dipakai; pengguna bisa mengubahnya.
- Jangan simpan data pribadi atau token di URL.

Pilih semua (29): tampilkan "25 baris di halaman ini dipilih. Pilih semua 1.240 hasil". Bila pengguna memilih seluruh hasil, kirim filternya ke server, bukan daftar ID di layar, dan sebut jumlahnya lagi sebelum aksi massal.

Header dan kolom beku (30, 31, 33):

```css
.table-wrap { overflow: auto; max-height: 70vh; }
.table th { position: sticky; top: 0; z-index: 2; background: var(--surface); }
.table :is(th, td):first-child { position: sticky; left: 0; z-index: 1; background: var(--surface); }
.table th:first-child { z-index: 3; }
.table .number { text-align: right; font-variant-numeric: tabular-nums; }
```

- `sticky` menempel pada induk terdekat yang punya `overflow`. Kalau tidak bekerja, periksa induknya dulu.
- Sel yang membeku butuh latar solid, kalau tidak isi lain akan terlihat di belakangnya.
- Untuk 32, biarkan tabel lama terpasang selama memuat (misalnya redup dengan indikator) dan jangan mengganti `key` wadah scroll.
- Format angka lewat `Intl.NumberFormat("id-ID")` di satu fungsi bersama.

## H. Navigasi

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 34 | Ctrl+klik tidak membuka tab baru | `<div onClick={() => router.push(...)}>` | `<a href>` atau komponen `Link` dari router |
| 35 | Posisi scroll hilang setelah Back | `scrollTo(0, 0)` di setiap perubahan route | Aktifkan pemulihan scroll di router |
| 36 | Refresh kembali ke tab atau langkah pertama | `useState(0)` untuk tab | Simpan tab atau langkah aktif di URL |
| 37 | Judul tab browser sama semua | `<title>` hanya di layout | Judul unik per halaman |
| 38 | Shortcut browser dibajak | `preventDefault` untuk Ctrl+F, Ctrl+P, dan sejenisnya | Jangan timpa shortcut standar |

- Aturan 34: pindah halaman memakai link, melakukan aksi memakai `<button>`.
- Baris tabel yang bisa diklik: jadikan nama di kolom pertama sebagai link sungguhan. Membungkus `<tr>` dengan `<a>` bukan HTML yang valid.
- Kalau terpaksa menangani klik link sendiri, biarkan browser bekerja bila ada tombol bantu:

```ts
if (event.defaultPrevented || event.button !== 0 ||
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
```

- Pemulihan scroll (35) gagal bila daftar masih kosong saat halaman kembali tampil. Simpan data di cache agar tinggi halaman sudah benar.
- Pada wizard (36), URL menyimpan langkahnya sedangkan isian disimpan sebagai draft. Jangan loloskan pengguna ke langkah yang syaratnya belum terpenuhi.
- Format judul (37): yang paling spesifik di depan, misalnya `Order 1042 - Nama Aplikasi`.
- Shortcut satu huruf (38) tidak boleh aktif saat pengguna mengetik di input.
