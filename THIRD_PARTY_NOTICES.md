# Third-party notices

Paket `@dmsandhika/kepo` sendiri berlisensi MIT (lihat `LICENSE`). Modul `@dmsandhika/kepo/region`
memuat data yang dihasilkan dari dua repositori berikut. Datanya diambil pada rilis/commit yang
dipin di `scripts/region-source.json` lalu diubah formatnya oleh `scripts/generate-region-data.ts`.

## cahyadsn/wilayah

- Sumber: https://github.com/cahyadsn/wilayah (rilis `v2026.11`)
- Dipakai untuk: kode dan nama provinsi, kabupaten/kota, kecamatan, desa/kelurahan.
- Dasar hukum data: Keputusan Menteri Dalam Negeri Nomor 300.2.2-2138 Tahun 2025.

MIT License

Copyright (c) 2017-2025 Cahya DSN

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## cahyadsn/wilayah_kodepos

- Sumber: https://github.com/cahyadsn/wilayah_kodepos (commit `ba8497156c5cc9bcbfc527f7b8875d403eda2354`)
- Dipakai untuk: kode pos tiap desa/kelurahan.
- Catatan: asal data kode pos pada repositori tersebut tidak didokumentasikan dan pemeliharanya
  menandai verifikasi kelengkapan data sebagai pekerjaan yang belum selesai. Perlakukan kode pos
  sebagai data upaya terbaik (best-effort), bukan data resmi Pos Indonesia.

MIT License

Copyright (c) 2024 Cahya DSN

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
