# @dmsandhika/kepo

## 0.2.0

### Minor Changes

- [#15](https://github.com/dmsandhika/Kepo/pull/15) [`0c58da1`](https://github.com/dmsandhika/Kepo/commit/0c58da1437df3b8b3191ed81e7311ea450a47285) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah modul `phone` (`@dmsandhika/kepo/phone`): `normalizePhone` (0812 / 62812 / +62812 / 0062812 ke bentuk nasional dan E.164), `detectOperator` (best-effort: Telkomsel, Indosat Ooredoo Hutchison, XLSmart, dengan merek opsional; `null` untuk prefix yang belum dikenal), dan `formatPhone` (gaya `national`, `international`, `e164`).

## 0.1.1

### Patch Changes

- [#12](https://github.com/dmsandhika/Kepo/pull/12) [`0cba178`](https://github.com/dmsandhika/Kepo/commit/0cba178c26a96afc951b0195947ad7349ceb7bd7) Thanks [@dmsandhika](https://github.com/dmsandhika)! - NIK: pesan error kini spesifik (menyebut jumlah karakter, kode provinsi, dan alasan gagal) dalam bahasa Indonesia dan Inggris. `Result` mendapat parameter tipe kedua opsional untuk kode error, dan `validateNik`/`parseNik` mengembalikan `Result<NikInfo, NikErrorCode>` sehingga `switch` pada `error.code` bisa diperiksa kelengkapannya. Tambah tes property-based (fast-check).

## 0.1.0

### Minor Changes

- [#6](https://github.com/dmsandhika/Kepo/pull/6) [`ab1786c`](https://github.com/dmsandhika/Kepo/commit/ab1786c0833be06076805240d7da186ead0567da) Thanks [@dmsandhika](https://github.com/dmsandhika)! - Tambah modul `kepo/nik`: `validateNik`, `parseNik`, `maskNik`, plus `Result` dan pesan error ID/EN di core.
