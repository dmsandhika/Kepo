# @dmsandhika/kepo

## 1.0.0-rc.0

### Major Changes

- [#38](https://github.com/dmsandhika/Kepo/pull/38) [`23e5e8f`](https://github.com/dmsandhika/Kepo/commit/23e5e8f5a86fce4b396e1fec72778cdd0ed5d64d) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Release candidate pertama 1.0. API publik dibekukan: modul `nik`, `phone`, `npwp`, `currency`, `region`, serta adapter `zod` dan `valibot`. Setelah ini perubahan hanya perbaikan bug dan masukan dari rc, tanpa perubahan bentuk API kecuali ada masalah serius.
  
  Coba dengan `npm install @dmsandhika/kepo@rc`. Tag `latest` tetap `0.7.0` sampai 1.0.0 stabil terbit.
  
  Ringkasan kontrak yang dibekukan:
  
  - Semua fungsi mengembalikan `Result<T, Code>` dan tidak pernah melempar untuk input apa pun. Yang stabil adalah `error.code`; teks `error.message` boleh diperbaiki di rilis minor.
  - Pencarian yang tidak ketemu bukan error: `ok: true` dengan `null` (`get*`, `lookupNik`, `detectOperator`) atau array kosong (`list*`, `findByPostalCode`).
  - NIK, NPWP, dan nomor HP menerima pemisah (spasi, titik, strip); hasilnya selalu bentuk polos.
  - `formatRupiah` default `decimals: 'auto'`, tanpa pembulatan diam-diam.
  - Data wilayah (`region`) dan prefix operator (`phone`) adalah potret satu rilis; pembaruan data terbit sebagai rilis patch.

## 0.7.0

### Minor Changes

- [#35](https://github.com/dmsandhika/Kepo/pull/35) [`8698a80`](https://github.com/dmsandhika/Kepo/commit/8698a805394daa2f16fcfc4a279c2b65a1e4ec88) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Perapian API menjelang 1.0. Ada perubahan yang tidak kompatibel (boleh di rilis 0.x):
  
  - **`region`: `listRegencies`, `listDistricts`, dan `listVillages` mengembalikan array kosong** (bukan `null`) untuk kode induk yang tidak dikenal, konsisten dengan `findByPostalCode` dan langsung aman dipakai untuk dropdown. Tipe hasilnya menjadi `Result<readonly X[]>`. `get*` dan `lookupNik` tetap `null`.
  - **`currency`: `formatRupiah` default `decimals: 'auto'`** (sebelumnya `0`). Bilangan bulat dan `bigint` tetap tanpa desimal; angka berdesimal ditampilkan seperlunya (minimal 2 digit, maksimal 10) sehingga tidak ada pembulatan diam-diam: `formatRupiah(1250000.5)` kini `Rp1.250.000,50` (sebelumnya `Rp1.250.001`). Pembulatan hanya terjadi kalau kamu menyebut `decimals` angka.
  - **`nik`: `validateNik` kini menerima NIK berpemisah** (spasi, titik, strip), seperti `validateNpwp` dan `normalizePhone`. `parseNik` dipertahankan sebagai alias.
  - **`phone`: `OperatorId` menjadi union terbuka** (`'telkomsel' | 'indosat' | 'xlsmart' | (string & {})`) karena operator bisa bertambah; `switch` perlu cabang `default`.
  - Dokumentasi: hanya `error.code` yang stabil (teks `error.message` boleh berubah di rilis minor), konvensi "tidak ketemu bukan error", dan perbedaan default adapter (`npwp()`/`phoneId()`) dengan `formatNpwp`/`formatPhone`.

## 0.6.0

### Minor Changes

- [#28](https://github.com/dmsandhika/Kepo/pull/28) [`bb8a91c`](https://github.com/dmsandhika/Kepo/commit/bb8a91ca4cd9b2a73209f40ee8f13e119b342b64) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah modul `@dmsandhika/kepo/region`: data wilayah administrasi Indonesia menurut Kepmendagri 300.2.2-2138 Tahun 2025.
  
  - Sinkron (dibundel, sekitar 49 KB brotli): `listProvinces`, `getProvince`, `getRegency`, `getDistrict`, `listRegencies`, `listDistricts`, dan `lookupNik` (NIK atau 6 digit pertamanya ke provinsi, kab/kota, dan kecamatan).
  - Async (dimuat per provinsi saat dipakai): `listVillages`, `getVillage` untuk 83.762 desa/kelurahan, dan `findByPostalCode`.
  - Kode yang rapi tapi tidak dikenal menghasilkan `null`, bukan error: kode wilayah di NIK lama bisa sudah tidak ada setelah pemekaran. Kode pos adalah data upaya terbaik dari repositori komunitas.
  - Data dihasilkan oleh `scripts/generate-region-data.ts` dari rilis `cahyadsn/wilayah` dan `cahyadsn/wilayah_kodepos` yang dipin (MIT, lihat `THIRD_PARTY_NOTICES.md`).

## 0.5.0

### Minor Changes

- [#25](https://github.com/dmsandhika/Kepo/pull/25) [`0f91a70`](https://github.com/dmsandhika/Kepo/commit/0f91a70ff90bc86b2f6b180cc2795b1297bbff4e) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah adapter schema `@dmsandhika/kepo/zod` (zod 4) dan `@dmsandhika/kepo/valibot` (valibot 1): `nik()`, `npwp()`, `phoneId()`, dan `rupiah()`. Pesan error dan kode error kepo ikut terbawa ke issue, dan hasil parse sudah dinormalkan. Peer dependency dipersempit menjadi `zod ^4.0.0` dan `valibot ^1.0.0`. Tambah contoh React Hook Form di `examples/react-hook-form`.

## 0.4.0

### Minor Changes

- [#22](https://github.com/dmsandhika/Kepo/pull/22) [`5540e2c`](https://github.com/dmsandhika/Kepo/commit/5540e2cd27777e8cb7c812944cb920713f60dd61) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah modul `currency` (`@dmsandhika/kepo/currency`): `formatRupiah` (`Rp1.250.000`, number dan bigint), `parseRupiah` (termasuk `Rp1.250.000,-` dan satuan seperti `1,2 jt`), `abbreviateRupiah` (`rb`, `jt`, `M`, `T`), dan `terbilang` (angka ke kata bahasa Indonesia, sampai 999 triliun).

## 0.3.0

### Minor Changes

- [#19](https://github.com/dmsandhika/Kepo/pull/19) [`13dc249`](https://github.com/dmsandhika/Kepo/commit/13dc2498150dd1edc8a6157ec0894f13fc155b77) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah modul `npwp` (`@dmsandhika/kepo/npwp`): `validateNpwp` (15 digit lama, `0` + 15 digit, dan 16 digit NIK; digit pengaman opsional lewat `checkDigit`), `toNpwp16` (tambah `0` di depan NPWP 15 digit sesuai PMK 112/2022), dan `formatNpwp` (gaya `dotted` dan `plain`).

## 0.2.0

### Minor Changes

- [#15](https://github.com/dmsandhika/Kepo/pull/15) [`0c58da1`](https://github.com/dmsandhika/Kepo/commit/0c58da1437df3b8b3191ed81e7311ea450a47285) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah modul `phone` (`@dmsandhika/kepo/phone`): `normalizePhone` (0812 / 62812 / +62812 / 0062812 ke bentuk nasional dan E.164), `detectOperator` (best-effort: Telkomsel, Indosat Ooredoo Hutchison, XLSmart, dengan merek opsional; `null` untuk prefix yang belum dikenal), dan `formatPhone` (gaya `national`, `international`, `e164`).

## 0.1.1

### Patch Changes

- [#12](https://github.com/dmsandhika/Kepo/pull/12) [`0cba178`](https://github.com/dmsandhika/Kepo/commit/0cba178c26a96afc951b0195947ad7349ceb7bd7) Thanks [@dmsandhika](https://github.com/dmsandhika)! - NIK: pesan error kini spesifik (menyebut jumlah karakter, kode provinsi, dan alasan gagal) dalam bahasa Indonesia dan Inggris. `Result` mendapat parameter tipe kedua opsional untuk kode error, dan `validateNik`/`parseNik` mengembalikan `Result<NikInfo, NikErrorCode>` sehingga `switch` pada `error.code` bisa diperiksa kelengkapannya. Tambah tes property-based (fast-check).

## 0.1.0

### Minor Changes

- [#6](https://github.com/dmsandhika/Kepo/pull/6) [`ab1786c`](https://github.com/dmsandhika/Kepo/commit/ab1786c0833be06076805240d7da186ead0567da) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah modul `kepo/nik`: `validateNik`, `parseNik`, `maskNik`, plus `Result` dan pesan error ID/EN di core.
