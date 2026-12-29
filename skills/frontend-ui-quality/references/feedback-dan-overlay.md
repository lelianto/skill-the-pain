# State, modal, dan toast

## C. State dan feedback

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 12 | Klik tombol, tidak ada reaksi | Handler async tanpa state loading atau `catch` | Loading, cegah kirim ganda, lalu tampilkan sukses atau gagal |
| 13 | State hover, focus, active, dan disabled terlewat | `outline: none` tanpa pengganti | Definisikan semua state di komponen dasar |
| 14 | Hanya bagus dengan data contoh | Tidak ada cabang untuk kosong atau error | Uji teks panjang, data kosong, koneksi lambat, dan error |

Pola submit (12):

```tsx
const inFlight = useRef(false);
const [pending, setPending] = useState(false);
const [error, setError] = useState<string | null>(null);

async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  if (inFlight.current) return; // state React belum tentu berubah saat klik kedua
  inFlight.current = true;
  setPending(true);
  setError(null);
  try {
    await save(new FormData(event.currentTarget));
    onSaved();
  } catch {
    setError("Gagal menyimpan. Isian Anda masih ada, silakan coba lagi.");
  } finally {
    inFlight.current = false;
    setPending(false);
  }
}
```

- Bila proyek sudah memakai library form atau data (React Hook Form, TanStack Query, server action), pakai state pending dari sana.
- Pencegahan di UI tidak cukup untuk pembayaran atau order. Server tetap perlu idempotency key, karena jaringan bisa mengirim ulang permintaan.
- `fetch` tidak melempar error untuk status 4xx dan 5xx. Periksa `response.ok`.

State fokus yang aman (13):

```css
.button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
```

Setiap tampilan data punya empat keadaan (14): loading, kosong (jelaskan apa yang bisa dilakukan), error (dengan tombol coba lagi), dan berisi. Bedakan "belum ada data" dari "tidak ada yang cocok dengan filter".

## E. Modal

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 18 | Klik di luar, isian hilang | `onClick={onClose}` di overlay form | Matikan tutup-otomatis jika ada isian, atau simpan draft |
| 19 | Tertutup saat menyeleksi teks | Overlay memakai `onClick` saja | Tutup hanya jika klik dimulai dan berakhir di luar |
| 20 | Tombol Back tidak menutup modal | State modal hanya di memori | Back menutup overlay terlebih dahulu |
| 21 | Data lama tampil sekilas di modal edit | State form tidak direset saat item berganti | Kosongkan state; tampilkan loading |
| 22 | Modal di dalam modal, scroll di dalam scroll | Komponen modal bersarang | Pindahkan ke halaman sendiri |
| 23 | Halaman di belakang ikut ter-scroll | Tidak ada scroll lock | Kunci scroll halaman; `overscroll-behavior: contain` |

Overlay yang aman (18, 19):

```tsx
const startedOutside = useRef(false);

function requestClose() {
  if (isDirty) setAskDiscard(true); // tampilkan "Buang perubahan?" di dalam modal ini
  else onClose();
}

<div
  className="overlay"
  onPointerDown={(e) => { startedOutside.current = e.target === e.currentTarget; }}
  onClick={(e) => {
    if (startedOutside.current && e.target === e.currentTarget) requestClose();
  }}
>
  <div role="dialog" aria-modal="true" aria-labelledby="judul-modal">...</div>
</div>
```

- Escape dan tombol X harus melewati `requestClose` yang sama. Kalau tidak, isian tetap bisa hilang lewat jalan lain.
- Utamakan `<dialog>` dengan `showModal()` atau komponen dialog proyek, karena pengelolaan fokus sudah tersedia. Overlay buatan sendiri harus mengurung fokus dan mengembalikannya ke tombol pembuka.
- Untuk 20, cara paling sederhana adalah menaruh modal di URL, misalnya `?edit=42`. Membuka berarti menambah riwayat, dan Back otomatis menutupnya. Bila ada isian, Back juga perlu konfirmasi.
- Untuk 21, `key={item.id}` pada form React mereset state saat item berganti. Abaikan juga respons lama yang datang terlambat (`AbortController`).

```css
html:has(dialog[open]) { overflow: hidden; }
dialog { overscroll-behavior: contain; }
```

## F. Toast

| No. | Masalah | Tanda di kode | Perbaikan |
|---|---|---|---|
| 24 | Pesan hilang sebelum terbaca | Durasi pendek untuk teks panjang | Perpanjang, beri tombol tutup, atau sediakan riwayat notifikasi |
| 25 | Error penting hanya lewat toast | `toast.error` di `catch` form | Error menetap di dekat sumbernya |
| 26 | Menutupi tombol atau menumpuk | Tanpa batas jumlah | Atur posisi dan batasi jumlah yang tampil |

| Jenis pesan | Tempat |
|---|---|
| Kolom salah | Di bawah kolom |
| Simpan gagal | Menetap di dekat tombol atau di atas form |
| Berhasil, tanpa tindakan lanjutan | Toast |
| Tindakan berbahaya | Modal konfirmasi atau tombol urungkan |

- Hentikan hitungan waktu saat toast di-hover atau difokus.
- Tombol yang hanya ada di toast, termasuk "Urungkan", harus punya jalan lain karena toast bisa terlewat.
- Beri `role="status"` untuk pesan biasa supaya dibacakan pembaca layar.
