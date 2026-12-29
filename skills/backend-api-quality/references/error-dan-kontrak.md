# Error handling dan kontrak API

Contoh memakai TypeScript. Sesuaikan dengan stack proyek.

## A. Error handling

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 1 ⚠️ | Error ditangkap tetapi diabaikan | `catch {}`, `catch` yang hanya `console.log` | Tangani, atau teruskan ke satu handler global yang mencatat dan membalas konsisten |
| 2 ⚠️ | Status 200 padahal gagal | `{ success: false }` dengan status 200 | Pakai kode status sesuai arti |
| 3 | Format error berbeda di tiap endpoint | `error`, `message`, dan `msg` bercampur | Satu format, misalnya RFC 9457 |
| 4 | Pesan cuma "An error occurred" | Tidak ada kode atau detail kolom | Kode yang bisa dibaca mesin, pesan jelas, dan error per kolom |
| 5 ⚠️ | Stack trace atau query bocor ke klien | `res.json({ error: err.message })` | Detail masuk log; klien menerima pesan umum dan ID permintaan |

| Kode | Dipakai saat |
|---|---|
| 400 | Permintaan tidak bisa dibaca, misalnya JSON rusak |
| 401 | Belum login atau token tidak berlaku |
| 403 | Sudah login tetapi tidak berhak |
| 404 | Tidak ada, atau keberadaannya tidak boleh diketahui |
| 409 | Bentrok dengan keadaan sekarang |
| 422 | Terbaca tetapi isinya tidak valid |
| 429 | Terlalu banyak permintaan |
| 500, 502, 503, 504 | Kesalahan server, layanan di belakangnya gagal, sedang tidak tersedia, atau timeout |

Kalau proyek sudah konsisten memakai 400 untuk validasi, pertahankan. Konsistensi lebih penting daripada pindah ke 422.

Contoh respons:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://api.contoh.com/errors/validation",
  "title": "Data tidak valid",
  "status": 422,
  "detail": "Ada 1 kolom yang perlu diperbaiki.",
  "instance": "/orders",
  "request_id": "req_01HXYZ",
  "errors": [
    { "pointer": "#/quantity", "detail": "Harus lebih dari 0" }
  ]
}
```

`request_id` dan `errors` adalah kolom tambahan, yang memang diperbolehkan RFC 9457.

Satu handler global (1, 3, 5), contoh Express:

```ts
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const known = err instanceof AppError; // error yang sengaja dibuat aplikasi
  const status = known ? err.status : 500;
  req.log.error({ err, requestId: req.id }, "request failed");
  res.status(status).type("application/problem+json").json({
    type: known ? err.type : "about:blank",
    title: known ? err.title : "Terjadi kesalahan di server",
    status,
    request_id: req.id,
  });
});
```

- `catch` yang sah: menambah konteks lalu melempar lagi, mengubah ke error yang dikenal, atau memakai fallback yang memang direncanakan dan dicatat.
- Express 4 tidak meneruskan error dari handler async secara otomatis; Express 5 meneruskannya.
- Di respons login dan lupa password, jangan bedakan "email tidak terdaftar" dari "password salah".

## F. Desain dan kontrak

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 38 | Semua endpoint POST, atau GET yang mengubah data | `GET /delete?id=1` | Method sesuai arti; GET tidak boleh mengubah data |
| 39 | Penamaan dan bentuk respons campur aduk | `user_id` dan `userId` bersamaan | Satu gaya penamaan dan satu bentuk respons daftar |
| 40 | Perubahan merusak klien lama | Kolom dihapus atau diganti nama langsung | Versioning dan masa transisi |
| 41 | Dokumentasi tidak cocok dengan kode | OpenAPI ditulis tangan | Hasilkan dari skema yang sama dengan validasi |
| 42 | Kode status dan enum tidak terdokumentasi | Hanya respons 200 yang tertulis | Cantumkan semua nilai dan kemungkinan error |

- GET bisa dipanggil otomatis oleh prefetch, crawler, dan cache. Karena itu GET yang mengubah data berbahaya (38).
- Bentuk daftar yang disarankan: `{ "data": [...], "next_cursor": "..." }`. Mengembalikan array langsung menyulitkan penambahan pagination nanti (39).
- Aman untuk klien lama: menambah kolom respons atau parameter opsional. Merusak: menghapus, mengganti nama, mengubah tipe, atau mewajibkan parameter baru (40).
- Nilai enum baru juga bisa merusak klien. Dokumentasikan bahwa klien harus siap menerima nilai yang belum dikenal (42).
