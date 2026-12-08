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
- **Modular per subpath.** Impor yang dibutuhkan saja (`@dmsandhika/kepo/nik`, `/phone`, `/npwp`, `/currency`, `/region`), bundle tetap kecil dan bisa di-tree-shake.
- **Offline, tanpa dependency runtime.**
- **ESM + CJS + type declarations**, Node 22 ke atas.
- **Dipublish dengan provenance.** Rilis sejak `0.1.1` dibangun dan ditandatangani oleh GitHub Actions, jadi isi paket di npm bisa ditelusuri ke commit di repo ini. Lihat bagian Provenance di [halaman npm](https://www.npmjs.com/package/@dmsandhika/kepo).

> **Status: menuju 1.0.** API sudah dibekukan dan versi rc tersedia: `npm install @dmsandhika/kepo@rc`. Tag `latest` masih `0.7.0` sampai 1.0.0 stabil terbit. Modul `nik`, `phone`, `npwp`, `currency`, `region`, serta adapter `zod` dan `valibot` sudah lengkap; sisanya ada di [roadmap](#roadmap). Temukan masalah atau punya masukan? [Buka issue](https://github.com/dmsandhika/Kepo/issues). Perubahan dicatat di [CHANGELOG](./CHANGELOG.md).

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
import { validateNik, maskNik } from '@dmsandhika/kepo/nik';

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

// NIK dengan pemisah (spasi, titik, strip) juga diterima
validateNik('3204 1106 0997 0001');

// Samarkan untuk ditampilkan atau di-log
maskNik('3204110609970001'); // '3204********0001'
```

Semua fungsi validasi dan parsing mengembalikan `Result<T>`, jadi tidak ada `throw` untuk input yang salah:

```ts
type Result<T, C extends string = string> =
  | { ok: true; value: T }
  | { ok: false; error: { code: C; message: string } };
```

> **Yang stabil adalah `error.code`.** Gunakan kode untuk logika program (`switch`, pemetaan ke pesan sendiri). Teks `error.message` ditujukan untuk dibaca manusia dan boleh diperbaiki di rilis minor, jadi jangan membandingkannya sebagai string.

Semua fungsi menerima input bertipe apa pun dan tidak pernah melempar; input yang bukan string mendapat `INVALID_TYPE`. Konvensi lain yang berlaku di semua modul:

- **Tidak ketemu bukan error.** Pencarian yang berbentuk benar tapi tidak ada hasilnya (`detectOperator`, `get*`, `lookupNik`) mengembalikan `ok: true` dengan `null`; daftar (`list*`, `findByPostalCode`) mengembalikan array kosong. Error hanya untuk input yang salah bentuk.
- **Input berpemisah diterima.** NIK, NPWP, dan nomor HP boleh memakai spasi, titik, atau strip; hasilnya selalu bentuk polos.
- **`locale`** (`'id'` default, atau `'en'`) hanya mengubah bahasa pesan, tidak pernah `code`.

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

| Fungsi                         | Keterangan                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------- |
| `validateNik(input, options?)` | Validasi struktural NIK (16 digit, boleh berpemisah) dan kembalikan `Result<NikInfo>`. |
| `parseNik(input, options?)`    | Alias `validateNik`, dipertahankan agar kode lama tetap jalan.                         |
| `maskNik(nik, options?)`       | Samarkan bagian tengah NIK. Tidak melakukan validasi.                                  |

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

`validateNik` (dan alias `parseNik`):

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

## API `@dmsandhika/kepo/phone`

```ts
import { normalizePhone, detectOperator, formatPhone } from '@dmsandhika/kepo/phone';

normalizePhone('+62 812-3456-7890');
// { ok: true, value: { e164: '+6281234567890', national: '081234567890', ndc: '812' } }

detectOperator('0896 1234 5678');
// { ok: true, value: { operator: 'indosat', operatorName: 'Indosat Ooredoo Hutchison', brand: 'Tri' } }

detectOperator('082012345678'); // { ok: true, value: null }  (prefix belum dikenal, bukan error)

formatPhone('6281234567890'); // { ok: true, value: '0812-3456-7890' }
formatPhone('081234567890', { style: 'international' }); // '+62 812-3456-7890'
formatPhone('081234567890', { style: 'e164' }); // '+6281234567890'
```

| Fungsi                         | Keterangan                                                                                          |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| `normalizePhone(input, opts?)` | Terima `0812…`, `62812…`, `+62812…`, `0062812…` (boleh berpemisah), kembalikan `Result<PhoneInfo>`. |
| `detectOperator(input, opts?)` | Tebak operator dari prefix. `Result<OperatorInfo \| null>`: `null` kalau prefix belum dikenal.      |
| `formatPhone(input, opts?)`    | Format untuk tampilan. Opsi `style`: `'national'` (default), `'international'`, `'e164'`.           |

Opsi: `locale` (`'id'` atau `'en'`) untuk bahasa pesan error, dan `style` untuk `formatPhone`.

`PhoneInfo`: `e164`, `national` (tanpa pemisah), `ndc` (3 digit setelah 0). `OperatorInfo`: `operator` (saat ini `'telkomsel'`, `'indosat'`, atau `'xlsmart'`; daftar ini boleh bertambah di rilis minor, jadi `switch` perlu cabang `default`), `operatorName`, dan `brand` (opsional: `Tri`, `Axis`, `Smartfren`).

| Kode             | Muncul ketika                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| `INVALID_TYPE`   | Input bukan string                                                                              |
| `INVALID_LENGTH` | Panjang nomor nasional (dengan 0 di depan) di luar 10 sampai 14 digit                           |
| `INVALID_FORMAT` | Mengandung karakter selain angka, `+` di awal, dan pemisah (spasi, titik, strip, kurung)        |
| `INVALID_PREFIX` | Bukan nomor seluler Indonesia: tidak berawalan `08` + 1 sampai 9, atau kode negara selain `+62` |

### Catatan penting untuk `phone`

- **`normalizePhone` hanya memeriksa struktur**: kode tujuan nasional (NDC) seluler berbentuk `08XY`, dengan panjang yang masuk akal. Itu sesuai Permenkominfo 14/2018. Nomor yang lolos belum tentu aktif atau terdaftar. Prefix yang belum dikenal tetap lolos.
- **`detectOperator` bersifat best-effort.** Datanya dari alokasi awal prefix berdasarkan sumber publik (Wikipedia dan situs agregator yang dicocokkan silang), **bukan dari Komdigi**; regulasi resmi tidak memuat pembagian prefix per operator. Hasilnya adalah grup operator pemegang blok awal. Nomor bisa saja sudah berpindah operator, dan beberapa prefix (mis. `0859`, `0877`, `0878`, `083x`, `088x`) berkeyakinan lebih rendah. Jangan dipakai untuk keputusan penting; operator, bukan library ini, yang tahu pemilik sebenarnya.
- Nama operator mengikuti penggabungan terbaru (Indosat dan Tri menjadi Indosat Ooredoo Hutchison, XL dan Smartfren menjadi XLSmart). Merek lama masih dipakai pengguna, jadi `brand` hanya diisi untuk prefix yang khusus satu merek.
- Hanya nomor seluler. Nomor telepon rumah dan nomor khusus (layanan 1xx, 0800) ditolak sebagai `INVALID_PREFIX`.
- Awalan `+620812…` (angka 0 ikut tertulis setelah +62) ditolak, bukan diperbaiki otomatis.

## API `@dmsandhika/kepo/npwp`

```ts
import { validateNpwp, formatNpwp, toNpwp16 } from '@dmsandhika/kepo/npwp';

validateNpwp('01.312.166.0-091.000');
// { ok: true, value: { kind: 'legacy', npwp15: '013121660091000', npwp16: '0013121660091000',
//   entityType: '01', registration: '312166', checkDigit: '0', kppCode: '091',
//   branchCode: '000', isBranch: false } }

toNpwp16('013121660091000'); // { ok: true, value: '0013121660091000' }
formatNpwp('0013121660091000'); // { ok: true, value: '01.312.166.0-091.000' }
formatNpwp('013121660091000', { style: 'plain' }); // '0013121660091000'

// 16 digit yang tidak berawalan 0 dibaca sebagai NIK (NPWP orang pribadi penduduk)
validateNpwp('3204110609970001');
// { ok: true, value: { kind: 'nik', npwp16: '3204110609970001', nik: { …NikInfo } } }
```

| Fungsi                       | Keterangan                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `validateNpwp(input, opts?)` | Validasi struktural NPWP 15 atau 16 digit (boleh berpemisah) dan kembalikan `Result<NpwpInfo>`.                 |
| `toNpwp16(input, opts?)`     | Ke 16 digit: 15 digit mendapat `0` di depan, 16 digit dikembalikan apa adanya.                                  |
| `formatNpwp(input, opts?)`   | Format tampilan. `style`: `'dotted'` (default, `XX.XXX.XXX.X-XXX.XXX`) atau `'plain'` (16 digit tanpa pemisah). |

Opsi: `locale` (`'id'` atau `'en'`), `checkDigit` (default `false`), dan `now` (acuan tanggal untuk NIK).

`NpwpInfo` berbentuk salah satu dari:

- `kind: 'legacy'`: badan, instansi pemerintah, atau OP bukan penduduk. Berisi `npwp15`, `npwp16`, `entityType` (2 digit), `registration` (6 digit), `checkDigit`, `kppCode` (3 digit), `branchCode` (3 digit; `000` pusat atau tunggal), dan `isBranch`.
- `kind: 'nik'`: OP penduduk. Berisi `npwp16` dan `nik` (`NikInfo`, hasil `validateNik`).

| Kode                             | Muncul ketika                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------- |
| `INVALID_TYPE`                   | Input bukan string                                                              |
| `INVALID_LENGTH`                 | Bukan 15 atau 16 digit                                                          |
| `INVALID_FORMAT`                 | Mengandung karakter selain angka dan pemisah (titik, strip, spasi)              |
| `INVALID_CHECKSUM`               | Hanya dengan `checkDigit: true`: digit pengaman NPWP bentuk lama tidak cocok    |
| `INVALID_DATE`, `UNKNOWN_REGION` | 16 digit non-0 dibaca sebagai NIK, dan NIK-nya tidak sah (lihat kode error NIK) |

### Catatan penting untuk `npwp`

- **Aturan konversi dari DJP** (PMK 112/2022): sejak 14 Juli 2022, OP penduduk memakai NIK sebagai NPWP; badan, instansi pemerintah, dan OP bukan penduduk memakai NPWP 16 digit, yaitu `0` + NPWP 15 digit lama. Karena NIK tidak pernah berawalan `0`, 16 digit berawalan `0` dibaca sebagai bentuk lama dan sisanya sebagai NIK.
- **NPWP OP penduduk = NIK**, jadi tidak bisa dibedakan dari NIK biasa. Tidak ada konversi dari NPWP 15 digit ke NIK; itu lewat pemadanan di DJP, bukan rumus.
- **Digit pengaman tidak diperiksa secara default.** Algoritmanya (Luhn atas 9 digit pertama) berasal dari implementasi komunitas, bukan dokumen DJP, dan belum bisa diuji terhadap nomor nyata. Aktifkan dengan `checkDigit: true` kalau kamu mau pemeriksaan lebih ketat dan siap menerima risiko menolak nomor lama yang sah.
- Format baku NPWP 16 digit menurut DJP tidak memakai titik atau strip; bentuk bertitik hanya untuk NPWP 15 digit lama.
- Belum mencakup NITKU (identitas tempat usaha pengganti NPWP cabang, 22 digit).
- Tidak memverifikasi ke DJP: NPWP yang lolos belum tentu terdaftar.

## API `@dmsandhika/kepo/currency`

```ts
import { formatRupiah, parseRupiah, terbilang, abbreviateRupiah } from '@dmsandhika/kepo/currency';

formatRupiah(1250000); // { ok: true, value: 'Rp1.250.000' }
formatRupiah(1250000.5); // 'Rp1.250.000,50' (default 'auto': desimal tidak dibulatkan)
formatRupiah(1250000.5, { decimals: 0 }); // 'Rp1.250.001' (membulatkan hanya kalau kamu minta)
formatRupiah(1250000.5, { decimals: 2, space: true }); // 'Rp 1.250.000,50'
formatRupiah(-5000, { symbol: false }); // '-5.000'

parseRupiah('Rp1.250.000,-'); // { ok: true, value: 1250000 }
parseRupiah('1,2 jt'); // 1200000
parseRupiah('Rp 2,5 miliar'); // 2500000000

abbreviateRupiah(1250000); // 'Rp1,3 jt'
abbreviateRupiah(3500000000); // 'Rp3,5 M'

terbilang(1250000); // 'satu juta dua ratus lima puluh ribu'
terbilang(12.5); // 'dua belas koma lima'
terbilang(1500, { rupiah: true }); // 'seribu lima ratus rupiah'
```

| Fungsi                            | Keterangan                                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `formatRupiah(amount, opts?)`     | Format `number` atau `bigint` ke Rupiah gaya Indonesia. Opsi: `symbol` (`true`), `space` (`false`), `decimals` (0 sampai 10 atau `'auto'`, default `'auto'`). |
| `parseRupiah(text, opts?)`        | Baca teks Rupiah (termasuk satuan) ke `number`.                                                                                                               |
| `abbreviateRupiah(amount, opts?)` | Singkat dengan `rb`, `jt`, `M`, `T`. Opsi: `symbol`, `space`, `maxDecimals` (0 sampai 3, default 1).                                                          |
| `terbilang(amount, opts?)`        | Angka ke kata bahasa Indonesia. Opsi: `rupiah` (tambah kata "rupiah").                                                                                        |

Semuanya mengembalikan `Result<…, CurrencyErrorCode>` dan menerima opsi `locale` (`'id'` atau `'en'`) untuk bahasa pesan error.

| Kode             | Muncul ketika                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------- |
| `INVALID_TYPE`   | Tipe input salah (bukan string untuk `parseRupiah`, bukan number atau bigint untuk yang lain) |
| `INVALID_NUMBER` | `NaN` atau `Infinity`                                                                         |
| `INVALID_FORMAT` | Hanya `parseRupiah`: teks tidak sesuai format Rupiah Indonesia                                |
| `OUT_OF_RANGE`   | Di luar jangkauan: lebih dari 2^53 - 1 untuk `number`, atau 999 triliun untuk `terbilang`     |

### Catatan penting untuk `currency`

- **Format Indonesia saja.** Titik untuk ribuan (tepat 3 digit per kelompok), koma untuk desimal. `parseRupiah('1,250,000.50')` ditolak sebagai `INVALID_FORMAT`, bukan ditebak; `1,250` dibaca 1,25 (satu koma dua lima), bukan seribu dua ratus lima puluh.
- **`parseRupiah` menerima** awalan `Rp`, `Rp.`, atau `IDR`, akhiran `,-`, tanda minus di depan angka atau setelah `Rp`, dan satuan `rb`/`ribu`, `jt`/`juta`, `M`/`miliar`/`milyar`, `T`/`triliun` (`M` berarti miliar, bukan juta). Satuan dihitung dengan aritmetika bilangan bulat, jadi `1,15 jt` tepat 1150000.
- **`formatRupiah` tidak memakai `Intl`**, jadi hasilnya sama di semua runtime dan tidak tergantung data locale. Spasi default tidak ada (`Rp1.250.000`); `space: true` menambahkannya. Default `decimals: 'auto'` menampilkan desimal seperlunya (bilangan bulat tanpa desimal, selain itu minimal 2 digit sampai 10), jadi `parseRupiah` lalu `formatRupiah` tidak kehilangan sen. Kalau kamu menyebut `decimals` angka, pembulatan memakai `toFixed`, jadi bisa kena kuirk pecahan biner (mis. `1.005` dengan 2 desimal menjadi `1,00`). Untuk uang sungguhan, simpan dalam bilangan bulat (rupiah atau sen) atau `bigint`.
- **`number` dibatasi sampai 2^53 - 1** (sekitar 9 kuadriliun) supaya tidak diam-diam kehilangan presisi. `formatRupiah` menerima `bigint` tanpa batas; `terbilang` sampai 999 triliun.
- **`terbilang` membaca desimal digit per digit** (`0,05` menjadi "nol koma nol lima"), mengikuti kebiasaan, bukan "lima persen". Pembulatan singkatan memilih satuan setelah dibulatkan (999.960 menjadi `Rp1 jt`, bukan `Rp1.000 rb`).
- Hanya Rupiah. Mata uang lain di luar cakupan.

## API `@dmsandhika/kepo/region`

Data wilayah administrasi Indonesia (38 provinsi, 514 kabupaten/kota, 7.285 kecamatan, 83.762 desa/kelurahan) menurut Kepmendagri 300.2.2-2138 Tahun 2025, lengkap dengan kode pos. Semuanya offline.

```ts
import {
  lookupNik,
  listProvinces,
  listRegencies,
  listDistricts,
  getRegency,
  listVillages,
  getVillage,
  findByPostalCode,
} from '@dmsandhika/kepo/region';

// Level provinsi sampai kecamatan: sinkron, dibundel dengan modul (sekitar 49 KB brotli)
getRegency('32.04'); // { ok: true, value: { code: '3204', name: 'Kabupaten Bandung', type: 'kabupaten', provinceCode: '32' } }
listRegencies('32'); // { ok: true, value: [...] }, daftar kosong kalau provinsinya tidak ada

// NIK atau 6 digit pertamanya -> provinsi, kab/kota, kecamatan
lookupNik('3204110609970001');
// { ok: true, value: { province: { code: '32', name: 'Jawa Barat' }, regency: {...}, district: { code: '320411', name: 'Katapang', ... } } }

// Desa/kelurahan dan kode pos: async, dimuat per provinsi saat dibutuhkan
await listVillages('320411'); // semua desa/kelurahan di kecamatan itu
await getVillage('3204112001'); // { ok: true, value: { code, name, districtCode, regencyCode, provinceCode, postalCode } }
await findByPostalCode('40921'); // kecamatan yang memuat kode pos itu, lengkap dengan kab/kota dan provinsi
```

| Fungsi                                                       | Keterangan                                                                                                 |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `listProvinces()`                                            | Semua provinsi, urut kode. Langsung array (bukan `Result`) karena tidak punya input yang bisa salah.       |
| `getProvince(code)`, `getRegency(code)`, `getDistrict(code)` | Satu wilayah berdasarkan kode 2, 4, atau 6 digit (titik dan spasi diabaikan).                              |
| `listRegencies(provinceCode)`, `listDistricts(regencyCode)`  | Anak langsung dari satu wilayah.                                                                           |
| `lookupNik(input)`                                           | Terima NIK 16 digit atau kode 6 digit. Hasilnya `{ province, regency, district }`, tiap level bisa `null`. |
| `listVillages(districtCode)`, `getVillage(code)`             | Desa/kelurahan (kode 10 digit). **Async**: data satu provinsi dimuat saat pertama dipakai, lalu di-cache.  |
| `findByPostalCode(postalCode)`                               | Kecamatan yang memuat kode pos 5 digit (satu kode pos bisa melintasi beberapa kecamatan). **Async.**       |

Semua fungsi kecuali `listProvinces` mengembalikan `Result<…, RegionErrorCode>` dan menerima opsi `locale` (`'id'` atau `'en'`) untuk bahasa pesan error.

| Kode             | Muncul ketika                                                                          |
| ---------------- | -------------------------------------------------------------------------------------- |
| `INVALID_TYPE`   | Input bukan string                                                                     |
| `INVALID_FORMAT` | Bukan angka, atau jumlah digit tidak sesuai levelnya (mis. `getRegency('32')`)         |
| `INVALID_LENGTH` | Hanya `lookupNik`: bukan 6 atau 16 digit                                               |
| `LOAD_FAILED`    | Hanya fungsi async: chunk data gagal dimuat (jaringan atau bundler). Boleh dicoba lagi |

### Catatan penting untuk `region`

- **Kode yang rapi tapi tidak dikenal bukan error.** `get*` dan `lookupNik` mengembalikan `ok: true` dengan `null` (per level untuk `lookupNik`); `list*` dan `findByPostalCode` mengembalikan array kosong, jadi langsung aman dipakai untuk mengisi dropdown. Error hanya untuk input yang salah bentuk.
- **`null` dari `lookupNik` tidak berarti NIK tidak sah.** Enam digit pertama NIK adalah kode wilayah _saat NIK pertama kali diterbitkan_ (PP 37/2007 Pasal 37). Setelah pemekaran atau pengodean ulang, kode lamanya hilang dari data terkini. Contoh: `9101` (Merauke sebelum pemekaran Papua 2022) tidak ada lagi; Merauke sekarang `9301`. Karena itu `validateNik` tidak menolak berdasarkan kab/kota atau kecamatan.
- **Data adalah potret satu rilis.** Wilayah berubah (pemekaran, penggantian kode). Datanya dipin ke rilis tertentu dan diperbarui lewat rilis paket; tidak ada tabel alias kode lama ke kode baru.
- **Kode pos adalah data upaya terbaik.** Sumbernya repositori komunitas yang asal datanya tidak didokumentasikan dan belum diverifikasi kelengkapannya. Jangan jadikan satu-satunya dasar keputusan (mis. ongkos kirim atau pengiriman dokumen resmi).
- **Desa/kelurahan dimuat malas.** Modul `region` tanpa desa sekitar 49 KB brotli; satu provinsi menambah paling banyak sekitar 63 KB gzip dan hanya dimuat saat dipakai. Bundler perlu mendukung `import()` dinamis (Vite, webpack, esbuild, rollup, dan Node semuanya mendukung); kalau gagal, hasilnya `LOAD_FAILED`.
- **Nama dipakai apa adanya dari data resmi** (hanya spasi di ujung yang dibuang), termasuk nama berkapital semua atau berapostrof. Ada wilayah kembar nama di bawah induk yang sama (kodenya beda), jadi jangan jadikan nama sebagai kunci; pakai kode.
- Atribusi sumber data ada di [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## Adapter schema: `zod` dan `valibot`

Pakai validator kepo langsung di schema form atau API. Pesan error dari kepo (Indonesia atau Inggris) ikut muncul, dan hasil parse sudah dinormalkan.

```ts
import { z } from 'zod';
import { nik, npwp, phoneId, rupiah } from '@dmsandhika/kepo/zod';

const Form = z.object({
  nik: nik(), // '3204 1106 0997 0001' -> '3204110609970001'
  npwp: npwp(), // '01.312.166.0-091.000' -> '0013121660091000'
  hp: phoneId(), // '0812-3456-7890' -> '+6281234567890'
  gaji: rupiah(), // 'Rp5.000.000' atau '5 jt' -> 5000000
});

Form.parse({ nik: '3204110609970001', npwp: '013121660091000', hp: '081234567890', gaji: '5 jt' });
```

Valibot sama persis, tinggal ganti impor: `import { nik, npwp, phoneId, rupiah } from '@dmsandhika/kepo/valibot'` dan bungkus dengan `v.object({ … })`.

| Fungsi           | Menerima                           | Hasil                                                                                | Opsi                                   |
| ---------------- | ---------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------- |
| `nik(opts?)`     | string, boleh berpemisah           | NIK 16 digit polos                                                                   | `locale`, `now`                        |
| `npwp(opts?)`    | string 15 atau 16 digit (atau NIK) | 16 digit polos (`style: 'plain'`) atau bertitik (`style: 'dotted'`)                  | `locale`, `style`, `checkDigit`, `now` |
| `phoneId(opts?)` | string `08…`, `62…`, `+62…`        | E.164 (`+6281234567890`); `style: 'national'` atau `'international'` untuk gaya lain | `locale`, `style`                      |
| `rupiah(opts?)`  | string `Rp1.250.000`, `1,2 jt`     | `number`                                                                             | `locale`                               |

- **Default adapter menghasilkan nilai untuk disimpan, fungsinya untuk ditampilkan.** `npwp()` default `style: 'plain'` (16 digit polos) sedangkan `formatNpwp` default `'dotted'`; `phoneId()` default `'e164'` sedangkan `formatPhone` default `'national'`. Sebut `style` eksplisit kalau ingin yang lain.
- **Kode error kepo** (mis. `INVALID_LENGTH`) ada di `issue.params.kepoCode` pada zod dan `issue.expected` pada valibot (valibot tidak punya field kustom di issue). Input yang bukan string mendapat pesan `Harus berupa teks.` / `Must be a string.`.
- **Versi:** zod **4** (`^4.0.0`) dan valibot **1** (`^1.0.0`). Keduanya `peerDependencies` opsional, jadi hanya perlu terpasang kalau kamu memakai adapternya. Pengguna zod 3 bisa memakai fungsi kepo biasa di `.refine()`: `z.string().refine((v) => validateNik(v).ok, 'NIK tidak valid')`.
- **Tree-shaking:** tiap fungsi berdiri sendiri; mengimpor `nik` saja menambah sekitar 1,4 KB gzip (di luar zod/valibot).
- **Opsional:** `npwp().or(z.literal(''))` (zod) atau `v.union([v.literal(''), npwp()])` (valibot). Lihat [`examples/react-hook-form`](./examples/react-hook-form) untuk contoh lengkap dengan React Hook Form dan `@hookform/resolvers`.
- `rupiah()` hanya untuk input teks. Untuk nilai yang sudah berupa number pakai `z.number()` atau `v.number()`.

## Batasan

Validasi di sini bersifat **struktural**: panjang, format, tanggal, dan kode wilayah. Library ini **tidak** memverifikasi ke Dukcapil, DJP, operator seluler, atau bank. NIK, NPWP, atau nomor HP yang lolos validasi belum tentu terdaftar atas nama siapa pun.

Di luar cakupan: pemanggilan API pemerintah atau bank, scraping, dan generator data palsu untuk produksi.

## Roadmap

| Modul            | Fungsi inti                                                 | Versi          |
| ---------------- | ----------------------------------------------------------- | -------------- |
| `nik`            | `validateNik`, `parseNik`, `maskNik`                        | 0.1 (tersedia) |
| `phone`          | normalisasi 08xx ↔ +628xx, deteksi operator, format         | 0.2 (tersedia) |
| `npwp`           | validasi NPWP 15 dan 16 digit, format, konversi ke 16 digit | 0.3 (tersedia) |
| `currency`       | format dan parse Rupiah, terbilang, singkatan (1,2 jt)      | 0.4 (tersedia) |
| `zod`, `valibot` | adapter schema (`nik()`, `npwp()`, `phoneId()`, `rupiah()`) | 0.5 (tersedia) |
| `region`         | provinsi sampai desa/kelurahan, `lookupNik`, kode pos       | 0.6 (tersedia) |
| `plate`          | plat nomor                                                  | 1.x            |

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

[MIT](./LICENSE). Data wilayah dan kode pos di modul `region` berasal dari [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) dan [cahyadsn/wilayah_kodepos](https://github.com/cahyadsn/wilayah_kodepos) (MIT); lihat [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
