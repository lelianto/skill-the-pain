---
name: backend-api-quality
description: Mencegah dan memperbaiki 49 masalah API dan backend yang sering muncul, termasuk pada kode buatan AI, dari error handling, data ganda, transaksi, hak akses, validasi, secret, rate limit, pagination, retry, webhook, sampai log dan deploy. Gunakan setiap kali membuat, mengubah, atau mereview endpoint, server action, query database, autentikasi, webhook, atau integrasi pihak ketiga di bahasa dan framework apa pun, termasuk saat pengguna hanya bilang "buatkan endpoint", "bikin CRUD", "order kebuat dua kali", "stok minus", atau "siap rilis belum?". Use when building, fixing, or reviewing any API, backend, database write, auth, payment, webhook, or third-party integration, and before a production release, even if the user does not mention security or reliability. Bukan untuk tampilan UI; untuk itu pakai frontend-ui-quality.
---

# Kualitas API dan Backend

Kode backend sering lolos uji jalur sukses tetapi gagal saat ada dua permintaan bersamaan, pengguna usil, atau layanan luar yang mati. Skill ini berisi 49 masalah semacam itu beserta perbaikannya. Nomor masalah (1-49) tetap sama di semua file, jadi pakai nomor itu saat melapor.

## Pilih mode kerja

- **Membuat atau mengubah backend:** terapkan aturan yang relevan sejak awal, lalu tulis tes untuk risiko utamanya.
- **Review atau audit:** baca kode, cocokkan dengan referensi, lalu laporkan memakai format di bagian akhir. Jangan mengubah kode kecuali diminta.
- **Memperbaiki bug:** cari akar masalahnya, buat tes yang gagal, perbaiki, lalu cek pola yang sama di endpoint lain.

## Langkah

1. Kenali stack, database, cara autentikasi, dan format error yang sudah ada. Ikuti kontrak yang berjalan; mengubah format respons bisa merusak klien lama (40).
2. Tentukan apa yang dipertaruhkan: data pribadi, uang, stok, atau biaya layanan berbayar.
3. Baca hanya referensi yang sesuai:

| Sedang mengerjakan | Baca | Nomor |
|---|---|---|
| Error, kode status, desain endpoint, dokumentasi | [references/error-dan-kontrak.md](references/error-dan-kontrak.md) | 1-5, 38-42 |
| Order, pembayaran, stok, transaksi, uang, waktu | [references/data-dan-konsistensi.md](references/data-dan-konsistensi.md) | 6-13 |
| Auth, hak akses, validasi, secret, upload, webhook masuk | [references/keamanan.md](references/keamanan.md) | 14-25 |
| Rate limit, query, cache, queue, layanan pihak ketiga | [references/performa-dan-integrasi.md](references/performa-dan-integrasi.md) | 26-37 |
| Log, monitoring, deploy, migrasi, tes | [references/operasional.md](references/operasional.md) | 43-49 |
| Asal klaim | [references/sumber.md](references/sumber.md) | - |

4. Jalankan tes. Kalau ada yang tidak bisa diuji, katakan apa yang belum diuji.

## Urutan prioritas

| Tahap | Nomor |
|---|---|
| Sebelum rilis | 5, 14, 15, 16, 18, 19 |
| Kalau ada uang atau stok | 6, 7, 8, 10, 37 |
| Sebelum trafik naik | 26, 27, 33, 43 |
| Setelah itu | Sisanya, sesuai kebutuhan |

Sesuaikan dengan ukuran proyek. Outbox (11) dan circuit breaker (36) sering berlebihan untuk MVP kecil: sebutkan sebagai pilihan nanti, jangan langsung dipasang.

## Prinsip untuk kasus yang tidak tercantum

- **Klien tidak bisa dipercaya.** ID, role, harga, dan body bisa diubah siapa saja. Ambil identitas dari sesi dan harga dari database.
- **Biarkan database menjaga aturan.** Pengecekan di kode kalah oleh dua permintaan bersamaan; constraint dan update atomik tidak.
- **Anggap setiap permintaan bisa datang dua kali.** Timeout tidak berarti aksinya belum terjadi.
- **Gagal dengan jelas.** Klien menerima pesan umum dan ID permintaan, log menyimpan detailnya.

## Tes cepat

Jalankan di lingkungan lokal atau pengujian milik proyek, bukan di produksi.

- [ ] Login sebagai A, buka ID milik B: ditolak (14)
- [ ] Panggil endpoint admin dengan akun biasa: ditolak (15)
- [ ] Kirim `role: "admin"` saat update profil: diabaikan atau ditolak (16)
- [ ] Kirim POST yang sama dua kali bersamaan dengan key yang sama: hanya satu data dibuat (6, 7)
- [ ] Kirim body kosong, tipe salah, dan teks sangat panjang: 4xx, bukan 500 (18)
- [ ] Salah password berkali-kali: terkena batas (26)
- [ ] Minta `limit=1000000`: dibatasi server (27)
- [ ] Matikan layanan pihak ketiga: gagal dengan cepat dan jelas (33, 36)
- [ ] Picu error 500: tidak ada stack trace di respons, tetapi ada di log (5, 43)

## Format laporan review

Urutkan dari risiko terbesar. Laporkan hanya yang benar-benar ditemukan di kode; nomor yang tidak relevan tidak perlu disebut. Bila menemukan secret, tulis lokasinya saja dan jangan salin nilainya.

```markdown
## Hasil review backend

| Prioritas | No. | Lokasi | Skenario gagal | Perbaikan |
|---|---|---|---|---|
| Tinggi | 14 | src/orders.ts:31 | Pengguna A bisa membuka order B | Tambahkan filter pemilik di query |

**Belum bisa dipastikan:** hal yang bergantung pada konfigurasi atau infrastruktur.
```
