# Operasional

## G. Masalah

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 43 ⚠️ | Tidak ada log yang bisa dilacak | `console.log("error")` | Log terstruktur dengan ID permintaan, tanpa password atau token |
| 44 | Tanpa metrik dan alert | Masalah diketahui dari keluhan pengguna | Pantau tingkat error, latensi, dan panjang queue |
| 45 | Health check selalu "ok" | `/health` hanya membalas 200 | Pisahkan liveness dan readiness |
| 46 | Deploy memutus request yang berjalan | Tidak menangani `SIGTERM` | Graceful shutdown |
| 47 | Migrasi mengunci tabel atau tidak bisa mundur | Ganti nama kolom dalam satu langkah | Migrasi bertahap: tambah, pindahkan data, baru hapus |
| 48 | Aksi penting tanpa audit log | Tidak jelas siapa yang mengubah | Catat siapa, melakukan apa, dan kapan |
| 49 | Test hanya jalur sukses | Tidak ada tes untuk 403, 409, atau timeout | Uji akses pengguna lain, permintaan ganda, dan layanan luar yang mati |

## Log dan metrik (43, 44)

```json
{
  "level": "error",
  "time": "2026-01-05T03:12:45Z",
  "request_id": "req_01HXYZ",
  "user_id": 42,
  "route": "POST /orders",
  "status": 500,
  "duration_ms": 183,
  "error": "payment provider timeout"
}
```

- Kembalikan ID permintaan ke klien, dan teruskan ke queue serta layanan lain supaya satu alur bisa ditelusuri.
- Sensor password, token, cookie, header `Authorization`, dan data pribadi di konfigurasi logger, bukan mengandalkan ingatan di tiap pemanggilan.
- Buat alert dari gejala yang dirasakan pengguna, misalnya tingkat 5xx atau latensi p95. Alert yang terlalu sering akan diabaikan.

## Health check dan shutdown (45, 46)

- **Liveness:** apakah proses masih hidup. Jangan mengecek database di sini; gangguan database akan membuat semua instance di-restart.
- **Readiness:** apakah siap menerima trafik. Boleh mengecek ketergantungan yang mutlak diperlukan, dengan timeout pendek.

Urutan saat menerima `SIGTERM`:

1. Tandai readiness gagal supaya trafik baru dialihkan.
2. Berhenti menerima koneksi baru.
3. Tunggu request dan job yang berjalan, dengan batas waktu di bawah batas platform.
4. Tutup koneksi database, lalu keluar.

Platform serverless mengatur sebagian besar proses ini sendiri, jadi ikuti dokumentasinya.

## Migrasi (47)

Contoh mengganti nama kolom tanpa memutus layanan:

1. Tambah kolom baru yang boleh kosong.
2. Rilis kode yang menulis ke kolom lama dan baru.
3. Salin data lama sedikit demi sedikit.
4. Rilis kode yang membaca dari kolom baru.
5. Berhenti menulis ke kolom lama, lalu hapus di rilis berikutnya.

- Kode versi lama dan baru berjalan bersamaan saat deploy, jadi setiap langkah harus cocok dengan keduanya.
- Di PostgreSQL, buat index tabel besar dengan `CREATE INDEX CONCURRENTLY`, yang tidak bisa dijalankan di dalam transaksi. Pasang `lock_timeout` supaya migrasi gagal cepat, bukan menahan semua query.
- Penghapusan kolom atau tabel tidak bisa dikembalikan tanpa backup. Minta persetujuan pengguna sebelum menjalankannya di database yang berisi data nyata.

## Audit log (48)

Catat pelaku, aksi, objek, waktu, dan ID permintaan untuk perubahan role, uang, penghapusan, ekspor data, dan akses admin. Tulis dalam transaksi yang sama dengan perubahannya, dan jangan beri aplikasi hak untuk mengubah atau menghapus catatannya.

## Tes (49)

| Risiko | Tes minimal |
|---|---|
| Hak akses (14, 15) | Pengguna B meminta data A; akun biasa memanggil endpoint admin |
| Permintaan ganda (6, 7) | Dua permintaan lewat `Promise.all`, lalu hitung baris di database |
| Stok (10) | Pembelian bersamaan melebihi stok; stok akhir tidak negatif |
| Layanan luar (33) | Tiruan yang tidak pernah membalas; pastikan timeout bekerja |
| Validasi (16, 18) | Kolom tambahan, body kosong, tipe salah |

Tes bersamaan harus memakai database sungguhan. Database tiruan tidak memiliki constraint dan kunci yang sama.
