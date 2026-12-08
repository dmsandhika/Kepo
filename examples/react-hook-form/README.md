# Contoh: kepo + React Hook Form

Form pendaftaran dengan validasi NIK, NPWP, nomor HP, dan penghasilan memakai adapter
`@dmsandhika/kepo/zod` lewat `@hookform/resolvers`. Pesan error dalam bahasa Indonesia datang
dari kepo; nilai yang dikirim sudah dinormalkan:

| Kolom       | Diketik                   | Hasil              |
| ----------- | ------------------------- | ------------------ |
| NIK         | `3204 1106 0997 0001`     | `3204110609970001` |
| NPWP        | `01.312.166.0-091.000`    | `0013121660091000` |
| HP          | `0812-3456-7890`          | `+6281234567890`   |
| Penghasilan | `Rp5.000.000` atau `5 jt` | `5000000` (number) |

```sh
pnpm install
pnpm dev        # buka alamat yang tampil di terminal
pnpm typecheck
```

- `src/schema.ts`: schema zod. `src/schema.valibot.ts`: padanan valibot dengan bentuk yang sama.
- `src/Form.tsx`: form. Untuk valibot, ganti `zodResolver` dengan `valibotResolver` dan impor
  schema dari `./schema.valibot` (petunjuknya ada di komentar).
- Tipe `DaftarInput` (semua string) dan `DaftarOutput` (setelah normalisasi) dipakai di
  `useForm<DaftarInput, unknown, DaftarOutput>`.

Kode error kepo (mis. `INVALID_LENGTH`) tersedia di `issue.params.kepoCode` pada zod dan
`issue.expected` pada valibot kalau kamu perlu logika di luar pesan.
