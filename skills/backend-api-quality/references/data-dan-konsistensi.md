# Data ganda dan konsistensi

Contoh SQL memakai PostgreSQL. Sesuaikan dengan database proyek.

## B. Masalah

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 6 ⚠️ | Retry membuat order atau pembayaran ganda | POST penting tanpa key | Terima `Idempotency-Key`, simpan hasil pertama, tolak key sama dengan parameter berbeda |
| 7 ⚠️ | Cek dulu, baru insert | `findOne` diikuti `create` | Unique constraint di database, lalu tangani konfliknya |
| 8 ⚠️ | Banyak penulisan tanpa transaksi | Beberapa `await db...` berurutan | Bungkus dalam satu transaksi database |
| 9 | Update saling menimpa | `UPDATE` tanpa syarat versi | Cek versi atau `updated_at`; balas 409 jika sudah berubah |
| 10 | Stok atau saldo dihitung di kode lalu ditulis | `stock = product.stock - qty` | Update atomik atau row lock |
| 11 | Data tersimpan tetapi event gagal terkirim, atau sebaliknya | `publish()` setelah commit | Pola outbox |
| 12 | Uang disimpan sebagai float | `FLOAT`, `DOUBLE`, `parseFloat` | Integer satuan terkecil atau decimal |
| 13 | Waktu tanpa zona | `TIMESTAMP` tanpa zona, format lokal | Simpan UTC, kirim format ISO 8601 |

## Idempotency (6)

1. Klien membuat satu key acak, misalnya UUID v4, untuk satu aksi dan memakainya lagi saat retry.
2. Server menyimpan key dengan unique constraint, per pengguna, bersama hash parameternya.
3. Key baru: proses, lalu simpan kode status dan isi respons.
4. Key sama, parameter sama: kembalikan respons yang tersimpan.
5. Key sama, parameter berbeda: tolak.
6. Key sama, permintaan pertama masih berjalan: balas 409 dan minta klien mencoba lagi.
7. Hapus key lama secara berkala.

```sql
CREATE TABLE idempotency_keys (
  user_id         bigint      NOT NULL,
  key             text        NOT NULL,
  request_hash    text        NOT NULL,
  response_status int,        -- NULL = masih diproses
  response_body   jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);

INSERT INTO idempotency_keys (user_id, key, request_hash)
VALUES (:user_id, :key, :request_hash)
ON CONFLICT DO NOTHING
RETURNING key;
-- 1 baris = permintaan pertama, boleh diproses
-- 0 baris = key sudah ada, baca barisnya lalu ikuti langkah 4-6
```

Pilih cara menyimpan sesuai pekerjaannya:

- **Hanya menulis ke database sendiri:** taruh insert key, perubahan data, dan penyimpanan respons dalam satu transaksi. Bila gagal, semuanya batal dan key bisa dipakai lagi. Permintaan kedua akan menunggu yang pertama, sehingga keadaan "masih diproses" tidak pernah terlihat.
- **Memanggil layanan luar, misalnya pembayaran:** commit key lebih dulu, baru panggil layanannya, dan teruskan key yang sama ke layanan itu bila didukung. Siapkan pemulihan untuk baris yang tersangkut karena server mati di tengah jalan: tanyakan status ke penyedia, jangan langsung mengulang.

Hash dihitung dari method, path, dan body yang sudah divalidasi.

## Cek lalu insert (7)

```sql
ALTER TABLE users ADD CONSTRAINT users_email_unique UNIQUE (email);
```

Tangkap error unique violation (`23505` di PostgreSQL), lalu balas 409. Pengecekan awal boleh tetap ada untuk pesan yang ramah, tetapi constraint yang menjamin. Bersihkan data ganda yang sudah ada sebelum menambah constraint. Untuk email, samakan huruf besar dan kecil dulu.

## Transaksi (8)

- Pakai koneksi transaksi untuk semua query di dalamnya. Memakai `db` alih-alih `tx` membuat query itu berada di luar transaksi tanpa peringatan.
- Jangan memanggil layanan luar di dalam transaksi: kunci tertahan lama dan panggilannya tidak bisa di-rollback.

## Update bersamaan (9, 10)

```sql
-- Stok (10)
UPDATE products
SET stock = stock - :qty
WHERE id = :id AND stock >= :qty;
-- 0 baris berubah = stok tidak cukup (atau produk tidak ada)

-- Versi (9)
UPDATE documents
SET title = :title, version = version + 1
WHERE id = :id AND version = :version;
-- 0 baris berubah = sudah diubah orang lain (atau tidak ada)
```

- Pastikan `:qty` lebih dari 0. Nilai negatif akan menambah stok.
- Selalu periksa jumlah baris yang berubah; tanpa itu kegagalan tidak terlihat.
- Tambahkan `CHECK (stock >= 0)` sebagai pengaman terakhir.
- Pakai `SELECT ... FOR UPDATE` bila perhitungannya terlalu rumit untuk satu query. Kunci baris dalam urutan yang sama di semua tempat untuk mencegah deadlock.

## Outbox (11)

Simpan event ke tabel `outbox` dalam transaksi yang sama dengan datanya, lalu worker terpisah mengirimnya. Event bisa terkirim lebih dari sekali, jadi penerimanya harus idempotent. Untuk MVP kecil, job rekonsiliasi berkala sering sudah cukup.

## Uang dan waktu (12, 13)

- Simpan kode mata uang bersama nominalnya. Jumlah desimal berbeda per mata uang dan per penyedia pembayaran, jadi ikuti dokumentasi penyedianya.
- Tentukan satu tempat dan satu aturan pembulatan.
- Pakai `timestamptz` di PostgreSQL. Untuk jadwal di masa depan, simpan juga nama zona seperti `Asia/Jakarta`.
- Tanggal tanpa jam, misalnya tanggal lahir, disimpan sebagai `DATE` dan tidak dikonversi ke UTC.
