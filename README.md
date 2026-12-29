# skill-the-pain

> Skills that stop AI from shipping sloppy UI and APIs. 93 real-world pain points, each with a fix.

Dua skill untuk agen AI seperti Claude Code, supaya hasil kodenya tidak hanya bagus di demo. Frontend dan backend terpisah, jadi bisa dipasang salah satu atau keduanya.

| Skill | Isi | Contoh masalah yang dicegah |
|---|---|---|
| [frontend-ui-quality](skills/frontend-ui-quality/SKILL.md) | 44 masalah UI | Isian modal hilang, tombol diam, filter hilang setelah Back, OTP tidak bisa di-paste |
| [backend-api-quality](skills/backend-api-quality/SKILL.md) | 49 masalah API dan backend | Order ganda, data orang lain terbuka, stok minus, layanan luar tanpa timeout |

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
│       ├── komponen-dan-form.md        1-11, 39-41
│       ├── feedback-dan-overlay.md     12-14, 18-26
│       ├── data-dan-navigasi.md        27-38
│       ├── layout-dan-aksesibilitas.md 15-17, 42-44
│       └── sumber.md
└── backend-api-quality/
    ├── SKILL.md                        Alur kerja, prioritas, tes cepat
    └── references/
        ├── error-dan-kontrak.md        1-5, 38-42
        ├── data-dan-konsistensi.md     6-13
        ├── keamanan.md                 14-25
        ├── performa-dan-integrasi.md   26-37
        ├── operasional.md              43-49
        └── sumber.md
```

Agen membaca `SKILL.md` lebih dulu, lalu hanya membuka referensi yang relevan. Setiap masalah punya nomor tetap supaya mudah dirujuk.

## Batasan

- Sumber dibaca lewat cuplikan hasil pencarian, bukan artikel penuh. Sebagian aturan berasal dari pengetahuan umum dan ditandai di `sumber.md`.
- Contoh kode memakai React, TypeScript, dan PostgreSQL. Sesuaikan dengan stack proyek.
- Skill ini membantu review, tetapi tidak menggantikan audit keamanan atau uji dengan pengguna.

## Lisensi

[MIT](LICENSE)
