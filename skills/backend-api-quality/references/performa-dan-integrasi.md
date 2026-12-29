# Beban, performa, dan layanan pihak ketiga

## D. Beban dan performa

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 26 ⚠️ | Tanpa rate limit | Login atau endpoint AI terbuka | Batasi per pengguna dan per IP; balas 429 dengan `Retry-After` |
| 27 ⚠️ | Daftar tanpa pagination | `findMany()` tanpa batas | Batasi `limit` di server; cursor untuk data besar |
| 28 | Query N+1 | `await` query di dalam loop | Join atau batch |
| 29 | Kolom filter tanpa index | `WHERE` pada kolom tanpa index | Tambahkan index sesuai query nyata; periksa dengan `EXPLAIN` |
| 30 | Pekerjaan berat di dalam request | Ekspor, PDF, atau email massal di handler | Queue, balas 202, sediakan endpoint status |
| 31 | Koneksi database habis | Client baru di tiap request, umum di serverless | Connection pooling |
| 32 | Data pribadi ikut ter-cache publik | Tanpa `Cache-Control` | `private` atau `no-store` untuk data pengguna |

**Rate limit (26).** Dahulukan login, OTP, email, dan fitur AI berbayar.

- Simpan hitungan di tempat bersama seperti Redis. Hitungan di memori tidak berlaku lintas instance.
- Login dibatasi per akun dan per IP. Hanya per IP mudah diakali, sedangkan mengunci akun total bisa dipakai untuk mengganggu pemiliknya.
- Baca IP dari `X-Forwarded-For` hanya bila diisi oleh proxy yang dipercaya, karena klien bisa memalsukannya.
- Fitur berbayar juga butuh batas biaya harian, bukan hanya batas per menit.

**Pagination (27).**

```ts
const requested = Number(query.limit);
const limit = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 100) : 20;
```

```sql
SELECT id, created_at, total
FROM orders
WHERE user_id = :user_id
  AND (created_at, id) < (:cursor_created_at, :cursor_id) -- hilangkan di halaman pertama
ORDER BY created_at DESC, id DESC
LIMIT :limit_plus_one;
```

`id` memastikan urutan tetap saat `created_at` sama. Ambil satu baris ekstra untuk mengetahui apakah masih ada halaman berikutnya.

**Index (29).** Untuk query di atas: `(user_id, created_at DESC, id DESC)`. Setiap index memperlambat penulisan, jadi jangan menambahkannya di semua kolom. Uji `EXPLAIN` dengan jumlah data yang mirip produksi.

**Pekerjaan berat (30).** Job bisa dijalankan ulang, jadi harus idempotent. Endpoint status juga wajib mengecek pemiliknya (14).

**Koneksi (31).** Total koneksi = ukuran pool x jumlah instance, dan harus di bawah batas database. Di serverless, pakai pooler atau driver yang disarankan penyedia database.

**Cache (32).** Key cache di server harus memuat pengguna atau tenant bila isinya berbeda per pengguna.

## E. Layanan pihak ketiga

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 33 ⚠️ | Tanpa timeout | `fetch(url)` tanpa `signal` | Timeout koneksi dan permintaan di setiap panggilan jarak jauh |
| 34 | Retry langsung dan terus-menerus | `while (true)`, retry tanpa jeda | Exponential backoff, jitter, dan batas percobaan |
| 35 | Retry di semua lapisan | SDK, service, dan queue sama-sama retry | Retry di satu lapisan saja |
| 36 | Satu layanan mati, semuanya ikut mati | Tidak ada jalur saat gagal | Circuit breaker dan fallback |
| 37 | Webhook diproses dua kali atau tidak berurutan | Tidak menyimpan ID event | Simpan ID event, balas cepat, proses di queue |

> Retry hanya aman untuk operasi yang idempotent. Timeout tidak berarti aksinya belum terjadi.

```ts
async function getWithRetry(url: string, attempts = 3): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5_000) });
      const retryable = res.status === 429 || res.status >= 500;
      if (!retryable || attempt >= attempts) return res;
      await res.body?.cancel();
    } catch (err) {
      if (attempt >= attempts) throw err;
    }
    const ceiling = Math.min(200 * 2 ** attempt, 5_000);
    await new Promise((resolve) => setTimeout(resolve, Math.random() * ceiling));
  }
}
```

- Contoh ini khusus GET. Untuk POST, sertakan idempotency key yang didukung penyedianya (6).
- Hormati `Retry-After` bila ada. Jangan mengulang 4xx lain karena hasilnya akan sama.
- Total waktu semua percobaan harus lebih pendek daripada timeout pemanggil Anda.
- Periksa retry bawaan SDK sebelum menambah retry sendiri (35).
- Untuk 36, mulai dari timeout dan fallback sederhana, misalnya data cache atau menonaktifkan fitur terkait. Circuit breaker baru sepadan bila layanan sering dipanggil dan kegagalannya menghabiskan sumber daya.

**Webhook (37).**

1. Verifikasi tanda tangan (25).
2. Simpan ID event dengan unique constraint. Bila sudah ada, balas 2xx dan berhenti.
3. Simpan atau antrekan pekerjaannya sebelum membalas 2xx, supaya event tidak hilang bila server mati.
4. Proses di worker. Jangan mengandalkan urutan: ambil keadaan terbaru dari penyedia, atau abaikan event yang lebih lama.
