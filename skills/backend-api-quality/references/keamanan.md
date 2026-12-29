# Keamanan

## C. Masalah

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 14 ⚠️ | Ganti ID di URL, data orang lain terbuka | `findById(params.id)` tanpa pemilik | Cek kepemilikan di setiap akses data yang memakai ID dari pengguna |
| 15 ⚠️ | Hak akses hanya dicek di frontend | Tombol admin disembunyikan, endpoint terbuka | Cek role di server, termasuk endpoint admin |
| 16 ⚠️ | Body langsung masuk ke database | `update(req.body)`, `{ ...body }` | Whitelist kolom lewat skema |
| 17 | Respons membocorkan kolom sensitif | `res.json(user)` | Tentukan skema respons secara eksplisit |
| 18 ⚠️ | Validasi hanya di form | Handler memakai body tanpa parse | Validasi ulang di server secara terpisah |
| 19 ⚠️ | Secret di kode atau terkirim ke frontend | Key di repositori, `NEXT_PUBLIC_` atau `VITE_` pada secret | Secret manager, rotasi, dan pemindaian repositori |
| 20 | Token tanpa kedaluwarsa atau tidak bisa dicabut | JWT tanpa `exp` | Masa berlaku pendek, refresh token, dan pencabutan |
| 21 | Query dirangkai dari string | Template string berisi input | Parameterized query |
| 22 | CORS terbuka untuk semua origin | `origin: "*"`, atau origin dipantulkan | Batasi origin; CORS bukan pengganti autentikasi |
| 23 | Server mengambil URL kiriman pengguna (SSRF) | `fetch(body.url)` | Allowlist tujuan dan blokir jaringan internal |
| 24 | Upload tanpa batas ukuran dan pengecekan tipe | Percaya pada `Content-Type` atau ekstensi | Batasi ukuran, periksa isi file, simpan di luar server aplikasi |
| 25 | Webhook masuk tanpa verifikasi | Handler langsung memproses body | Verifikasi tanda tangan memakai body mentah |

## Hak akses (14, 15)

Taruh pemilik di dalam query, supaya tidak ada jalan yang lupa mengeceknya:

```ts
const order = await db.order.findFirst({
  where: { id: params.id, userId: session.userId },
});
if (!order) throw new NotFoundError(); // 404 agar keberadaan ID tidak terbongkar
```

- Berlaku juga untuk update, delete, ekspor, unduhan file, aksi massal, dan ID di dalam body, bukan hanya GET.
- Di aplikasi multi-tenant, filter tenant wajib di setiap query. `tenantId` diambil dari sesi, bukan dari body.
- UUID menyulitkan tebakan tetapi bukan pengganti pengecekan.
- Server action dan route internal juga bisa dipanggil langsung, jadi perlakukan seperti endpoint publik.
- Tolak secara bawaan: endpoint baru tertutup sampai aturan aksesnya ditulis.

## Masukan dan keluaran (16, 17, 18)

```ts
const UpdateProfile = z.object({
  name: z.string().trim().min(1).max(100),
  bio: z.string().max(500).optional(),
}).strict(); // kolom lain, misalnya role, ditolak

const data = UpdateProfile.parse(req.body);
const user = await db.user.update({
  where: { id: session.userId },
  data,
  select: { id: true, name: true, bio: true },
});
```

- Validasi juga parameter URL, query, dan header yang dipakai. Beri batas panjang teks, jumlah item array, dan ukuran body.
- Harga, total, diskon, dan status pembayaran dihitung di server.
- Pastikan kegagalan validasi menjadi 4xx, bukan 500.

## Secret dan token (19, 20)

- Semua variabel yang masuk ke bundle browser bersifat publik.
- Secret yang pernah masuk Git harus dirotasi. Menghapusnya dari commit terbaru tidak cukup karena masih ada di riwayat.
- Jangan menulis nilai secret di laporan, log, atau chat. Rotasi dilakukan oleh pemilik akun.
- Di browser, simpan token sesi di cookie `HttpOnly`, `Secure`, dan `SameSite`. Endpoint yang memakai cookie juga butuh perlindungan CSRF.
- Ganti password dan logout dari semua perangkat harus mencabut refresh token.

## Query, CORS, dan SSRF (21, 22, 23)

- Parameter hanya melindungi nilai. Nama kolom untuk pengurutan harus dipilih dari daftar tetap.
- CORS hanya membatasi browser; skrip dan server lain tetap bisa memanggil API. Jangan memantulkan `Origin` apa pun bersama `credentials: true`.
- Untuk SSRF, allowlist host adalah pilihan utama. Bila URL bebas memang dibutuhkan:
  - Izinkan hanya `http` dan `https`.
  - Tolak hasil DNS yang mengarah ke alamat privat, loopback, link-local, dan metadata cloud, untuk IPv4 maupun IPv6.
  - Sambungkan ke IP yang sudah diperiksa, karena DNS bisa berubah setelah pengecekan.
  - Periksa ulang setiap redirect, lalu batasi waktu dan ukuran respons.

## Upload (24)

- Tegakkan batas ukuran saat data mengalir, bukan setelah seluruh file masuk memori.
- Buat nama file sendiri; nama dari pengguna hanya untuk tampilan.
- Simpan di object storage. Sajikan file pengguna dari domain terpisah atau dengan `Content-Disposition: attachment`, karena SVG dan HTML bisa menjalankan skrip.

## Webhook masuk (25)

Pakai fungsi verifikasi dari SDK penyedia bila ada. Bila harus manual:

```ts
const expected = createHmac("sha256", secret).update(rawBody).digest();
const received = Buffer.from(signatureHex, "hex");
const valid = received.length === expected.length && timingSafeEqual(received, expected);
```

- Pakai body mentah. Hasil `JSON.parse` lalu `JSON.stringify` bisa berbeda dari yang ditandatangani.
- Format tanda tangan berbeda di tiap penyedia, jadi ikuti dokumentasinya.
- Periksa timestamp bila disediakan, untuk menolak kiriman ulang yang lama. Penanganan event ganda ada di nomor 37.
