# kepo

> Kepoin data Indonesia: NIK, NPWP, nomor HP, Rupiah, dan kode wilayah.

[![npm](https://img.shields.io/npm/v/@dmsandhika/kepo?color=d4202c)](https://www.npmjs.com/package/@dmsandhika/kepo)
[![downloads](https://img.shields.io/npm/dw/@dmsandhika/kepo)](https://www.npmjs.com/package/@dmsandhika/kepo)
[![CI](https://img.shields.io/github/actions/workflow/status/dmsandhika/Kepo/ci.yml?branch=master&label=CI)](https://github.com/dmsandhika/Kepo/actions/workflows/ci.yml)
[![types](https://img.shields.io/npm/types/@dmsandhika/kepo)](https://www.npmjs.com/package/@dmsandhika/kepo)
[![size](https://deno.bundlejs.com/badge?q=@dmsandhika/kepo/nik&label=kepo/nik)](https://bundlejs.com/?q=@dmsandhika/kepo/nik)
[![license](https://img.shields.io/npm/l/@dmsandhika/kepo)](./LICENSE)

Library TypeScript untuk validasi, parsing, dan format data khas Indonesia. Bisa dipakai langsung di form dan API.

- **Hasil validasi yang informatif.** Bukan cuma `true`/`false`: kamu dapat kode error dan pesan (Indonesia atau Inggris), atau data hasil bongkar kalau valid.
- **Modular per subpath.** Impor yang dibutuhkan saja (`@dmsandhika/kepo/nik`), bundle tetap kecil dan bisa di-tree-shake.
- **Offline, tanpa dependency runtime.**
- **ESM + CJS + type declarations**, Node 22 ke atas.
- **Dipublish dengan provenance.** Rilis sejak `0.1.1` dibangun dan ditandatangani oleh GitHub Actions, jadi isi paket di npm bisa ditelusuri ke commit di repo ini. Lihat bagian Provenance di [halaman npm](https://www.npmjs.com/package/@dmsandhika/kepo).

> **Status: 0.x.** Modul `nik` sudah tersedia. Modul lain menyusul sesuai [roadmap](#roadmap). Selama 0.x, API boleh berubah dan setiap perubahan dicatat di [CHANGELOG](./CHANGELOG.md).

## Instalasi

```sh
npm install @dmsandhika/kepo
# atau
pnpm add @dmsandhika/kepo
yarn add @dmsandhika/kepo
bun add @dmsandhika/kepo
```

## Mulai cepat

```ts
import { validateNik, parseNik, maskNik } from '@dmsandhika/kepo/nik';

const result = validateNik('3204110609970001');

if (result.ok) {
  result.value;
  // {
  //   nik: '3204110609970001',
  //   provinceCode: '32',
  //   regencyCode: '3204',
  //   districtCode: '320411',
  //   birthDate: '1997-09-06',
  //   gender: 'male',
  //   serial: '0001',
  // }
} else {
  result.error; // { code: 'INVALID_LENGTH', message: 'NIK harus 16 digit, tetapi diterima 4 karakter.' }
}

// NIK dengan pemisah juga diterima oleh parseNik
parseNik('3204 1106 0997 0001');

// Samarkan untuk ditampilkan atau di-log
maskNik('3204110609970001'); // '3204********0001'
```

Semua fungsi `validate*` dan `parse*` mengembalikan `Result<T>`, jadi tidak ada `throw` untuk input yang salah:

```ts
type Result<T, C extends string = string> =
  | { ok: true; value: T }
  | { ok: false; error: { code: C; message: string } };
```

Parameter kedua mempersempit kode error per modul. Untuk NIK tipenya `NikErrorCode`, jadi `switch` bisa diperiksa kelengkapannya oleh TypeScript:

```ts
import { validateNik } from '@dmsandhika/kepo/nik';

const r = validateNik(input);
if (!r.ok) {
  switch (r.error.code) {
    case 'INVALID_TYPE':
    case 'INVALID_LENGTH':
    case 'INVALID_FORMAT':
      return 'Periksa kembali NIK-mu';
    case 'INVALID_DATE':
    case 'UNKNOWN_REGION':
      return 'NIK tidak dikenali';
  }
}
```

## API `@dmsandhika/kepo/nik`

| Fungsi                         | Keterangan                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| `validateNik(input, options?)` | Validasi struktural NIK (tepat 16 digit) dan kembalikan `Result<NikInfo>`.          |
| `parseNik(input, options?)`    | Sama seperti `validateNik`, tapi menerima NIK berformat (spasi, titik, atau strip). |
| `maskNik(nik, options?)`       | Samarkan bagian tengah NIK. Tidak melakukan validasi.                               |

### `NikInfo`

| Field          | Tipe                 | Isi                                           |
| -------------- | -------------------- | --------------------------------------------- |
| `nik`          | `string`             | NIK 16 digit yang sudah dinormalisasi         |
| `provinceCode` | `string`             | Kode provinsi (2 digit)                       |
| `regencyCode`  | `string`             | Kode kabupaten/kota (4 digit)                 |
| `districtCode` | `string`             | Kode kecamatan (6 digit)                      |
| `birthDate`    | `string`             | Tanggal lahir ISO `YYYY-MM-DD`                |
| `gender`       | `'male' \| 'female'` | Jenis kelamin (tanggal +40 berarti perempuan) |
| `serial`       | `string`             | Nomor urut registrasi (4 digit terakhir)      |

### Opsi

`validateNik` dan `parseNik`:

| Opsi     | Default      | Keterangan                                                                                                        |
| -------- | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| `locale` | `'id'`       | Bahasa pesan error: `'id'` atau `'en'`                                                                            |
| `now`    | `new Date()` | Waktu acuan untuk menentukan abad dan menolak tanggal lahir di masa depan. Berguna untuk test yang deterministik. |

`maskNik`:

| Opsi           | Default | Keterangan                          |
| -------------- | ------- | ----------------------------------- |
| `visibleStart` | `4`     | Jumlah digit awal yang ditampilkan  |
| `visibleEnd`   | `4`     | Jumlah digit akhir yang ditampilkan |
| `maskChar`     | `'*'`   | Karakter penyamar                   |

### Kode error

| Kode             | Muncul ketika                                                             |
| ---------------- | ------------------------------------------------------------------------- |
| `INVALID_TYPE`   | Input bukan string                                                        |
| `INVALID_LENGTH` | Panjang bukan 16 digit                                                    |
| `INVALID_FORMAT` | Mengandung karakter selain angka, atau nomor urut `0000`                  |
| `INVALID_DATE`   | Tanggal lahir tidak ada di kalender (mis. 31 Februari) atau di masa depan |
| `UNKNOWN_REGION` | Kode provinsi tidak dikenal (38 provinsi, termasuk pemekaran Papua 2022)  |

### Catatan perilaku

- Tahun lahir di NIK hanya 2 digit. Angka yang kurang dari atau sama dengan tahun berjalan dianggap abad 2000-an, sisanya 1900-an. Artinya orang yang berusia lebih dari 100 tahun akan terbaca salah.
- Pesan error spesifik dan bisa diganti bahasa: `validateNik('3204')` menghasilkan `NIK harus 16 digit, tetapi diterima 4 karakter.`, sedangkan `{ locale: 'en' }` menghasilkan `NIK must be 16 digits, but received 4 characters.`. Gunakan `error.code` (bukan teks pesan) untuk logika program.
- Paket utama (`@dmsandhika/kepo`) hanya mengekspor `ok`, `err`, dan tipe `Result`/`KepoError` untuk membuat hasil dengan kontrak yang sama. Tipe `NikErrorCode` dan `Locale` diekspor dari `@dmsandhika/kepo/nik`.

## Batasan

Validasi di sini bersifat **struktural**: panjang, format, tanggal, dan kode wilayah. Library ini **tidak** memverifikasi ke Dukcapil, DJP, atau bank. NIK yang lolos validasi belum tentu terdaftar atas nama siapa pun.

Di luar cakupan: pemanggilan API pemerintah atau bank, scraping, dan generator data palsu untuk produksi.

## Roadmap

| Modul             | Fungsi inti                                                 | Versi          |
| ----------------- | ----------------------------------------------------------- | -------------- |
| `nik`             | `validateNik`, `parseNik`, `maskNik`                        | 0.1 (tersedia) |
| `phone`           | normalisasi 08xx ↔ +628xx, deteksi operator, format         | 0.2            |
| `npwp`            | validasi NPWP 15 dan 16 digit, format, konversi ke 16 digit | 0.3            |
| `currency`        | format dan parse Rupiah, terbilang, singkatan (1,2 jt)      | 0.4            |
| `zod`, `valibot`  | adapter schema (`z.nik()`, `z.npwp()`, `z.phoneId()`)       | 0.5            |
| `region`          | lookup provinsi sampai kelurahan                            | 0.7            |
| `postal`, `plate` | kode pos, plat nomor                                        | 1.x            |

## Pengembangan

Butuh Node 22+ dan [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm test          # vitest
pnpm lint          # biome
pnpm typecheck
pnpm build         # tsup: ESM + CJS + .d.ts
pnpm verify        # semua cek seperti di CI
pnpm changeset     # catat perubahan untuk rilis
```

> Jangan jalankan `pnpm ci`. Itu perintah bawaan pnpm (hapus `node_modules` lalu install ulang), bukan script proyek ini. Pakai `pnpm verify`.

Rilis berjalan otomatis dari GitHub: tulis changeset di PR, merge, lalu merge PR "Version Packages" yang dibuat oleh Changesets. Situs landing ada di folder [`site/`](./site).

## Lisensi

[MIT](./LICENSE)
