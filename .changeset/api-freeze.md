---
'@dmsandhika/kepo': minor
---

Perapian API menjelang 1.0. Ada perubahan yang tidak kompatibel (boleh di rilis 0.x):

- **`region`: `listRegencies`, `listDistricts`, dan `listVillages` mengembalikan array kosong** (bukan `null`) untuk kode induk yang tidak dikenal, konsisten dengan `findByPostalCode` dan langsung aman dipakai untuk dropdown. Tipe hasilnya menjadi `Result<readonly X[]>`. `get*` dan `lookupNik` tetap `null`.
- **`currency`: `formatRupiah` default `decimals: 'auto'`** (sebelumnya `0`). Bilangan bulat dan `bigint` tetap tanpa desimal; angka berdesimal ditampilkan seperlunya (minimal 2 digit, maksimal 10) sehingga tidak ada pembulatan diam-diam: `formatRupiah(1250000.5)` kini `Rp1.250.000,50` (sebelumnya `Rp1.250.001`). Pembulatan hanya terjadi kalau kamu menyebut `decimals` angka.
- **`nik`: `validateNik` kini menerima NIK berpemisah** (spasi, titik, strip), seperti `validateNpwp` dan `normalizePhone`. `parseNik` dipertahankan sebagai alias.
- **`phone`: `OperatorId` menjadi union terbuka** (`'telkomsel' | 'indosat' | 'xlsmart' | (string & {})`) karena operator bisa bertambah; `switch` perlu cabang `default`.
- Dokumentasi: hanya `error.code` yang stabil (teks `error.message` boleh berubah di rilis minor), konvensi "tidak ketemu bukan error", dan perbedaan default adapter (`npwp()`/`phoneId()`) dengan `formatNpwp`/`formatPhone`.
