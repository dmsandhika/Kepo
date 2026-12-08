---
'@dmsandhika/kepo': major
---

Release candidate pertama 1.0. API publik dibekukan: modul `nik`, `phone`, `npwp`, `currency`, `region`, serta adapter `zod` dan `valibot`. Setelah ini perubahan hanya perbaikan bug dan masukan dari rc, tanpa perubahan bentuk API kecuali ada masalah serius.

Coba dengan `npm install @dmsandhika/kepo@rc`. Tag `latest` tetap `0.7.0` sampai 1.0.0 stabil terbit.

Ringkasan kontrak yang dibekukan:

- Semua fungsi mengembalikan `Result<T, Code>` dan tidak pernah melempar untuk input apa pun. Yang stabil adalah `error.code`; teks `error.message` boleh diperbaiki di rilis minor.
- Pencarian yang tidak ketemu bukan error: `ok: true` dengan `null` (`get*`, `lookupNik`, `detectOperator`) atau array kosong (`list*`, `findByPostalCode`).
- NIK, NPWP, dan nomor HP menerima pemisah (spasi, titik, strip); hasilnya selalu bentuk polos.
- `formatRupiah` default `decimals: 'auto'`, tanpa pembulatan diam-diam.
- Data wilayah (`region`) dan prefix operator (`phone`) adalah potret satu rilis; pembaruan data terbit sebagai rilis patch.
