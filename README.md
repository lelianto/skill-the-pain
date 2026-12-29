# skill-the-pain

> Skills that stop AI from shipping sloppy UI and APIs. Real-world pain points, each with a fix.

Dua skill untuk agen AI seperti Claude Code, supaya hasil kodenya tidak hanya bagus di demo. Frontend dan backend terpisah, jadi bisa dipasang salah satu atau keduanya.

| Skill | Isi | Contoh masalah yang dicegah |
|---|---|---|
| [frontend-ui-quality](skills/frontend-ui-quality/SKILL.md) | Masalah UI | Isian modal hilang, tombol diam, filter hilang setelah Back, OTP tidak bisa di-paste |
| [backend-api-quality](skills/backend-api-quality/SKILL.md) | Masalah API dan backend | Order ganda, data orang lain terbuka, stok minus, layanan luar tanpa timeout |

## Pemasangan

Butuh Node.js. Jalankan dari folder proyek:

```bash
# Frontend saja
npx skills add lelianto/skill-the-pain --skill frontend-ui-quality

# Backend saja
npx skills add lelianto/skill-the-pain --skill backend-api-quality
```

Tambahkan `-g` supaya berlaku di semua proyek.

**Tanpa Node.js:** salin folder skill yang diinginkan dari `skills/` ke `.claude/skills/` di proyek, atau ke `~/.claude/skills/` untuk semua proyek.

## Pemakaian

Agen memakai skill ini sendiri saat pekerjaannya cocok. Bisa juga diminta langsung:

```text
Review halaman checkout ini pakai frontend-ui-quality
Cek apakah API order siap rilis pakai backend-api-quality
```

Keduanya bekerja dalam dua cara: menerapkan aturan saat menulis kode, atau mereview kode yang ada lalu melaporkan temuan berdasarkan prioritas.

## Struktur

```text
skills/
├── frontend-ui-quality/
│   ├── SKILL.md                        Alur kerja, prioritas, tes cepat
│   └── references/
│       ├── komponen-dan-form.md        Komponen bawaan, form, login
│       ├── feedback-dan-overlay.md     State, modal, toast
│       ├── data-dan-navigasi.md        Tabel, filter, navigasi
│       ├── layout-dan-aksesibilitas.md Layout, mobile, keterbacaan
│       └── sumber.md
└── backend-api-quality/
    ├── SKILL.md                        Alur kerja, prioritas, tes cepat
    └── references/
        ├── error-dan-kontrak.md        Error, desain, dokumentasi
        ├── data-dan-konsistensi.md     Data ganda, transaksi, uang
        ├── keamanan.md                 Hak akses, validasi, secret
        ├── performa-dan-integrasi.md   Beban, cache, pihak ketiga
        ├── operasional.md              Log, deploy, migrasi, tes
        └── sumber.md
```

Agen membaca `SKILL.md` lebih dulu, lalu hanya membuka referensi yang relevan. Setiap masalah punya nomor tetap supaya mudah dirujuk; masalah baru mendapat nomor berikutnya.

## Batasan

- Sumber dibaca lewat cuplikan hasil pencarian, bukan artikel penuh. Sebagian aturan berasal dari pengetahuan umum dan ditandai di `sumber.md`.
- Contoh kode memakai React, TypeScript, dan PostgreSQL. Sesuaikan dengan stack proyek.
- Skill ini membantu review, tetapi tidak menggantikan audit keamanan atau uji dengan pengguna.

## Lisensi

[MIT](LICENSE)
