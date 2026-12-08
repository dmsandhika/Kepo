---
'@dmsandhika/kepo': minor
---

Tambah modul `@dmsandhika/kepo/region`: data wilayah administrasi Indonesia menurut Kepmendagri 300.2.2-2138 Tahun 2025.

- Sinkron (dibundel, sekitar 49 KB brotli): `listProvinces`, `getProvince`, `getRegency`, `getDistrict`, `listRegencies`, `listDistricts`, dan `lookupNik` (NIK atau 6 digit pertamanya ke provinsi, kab/kota, dan kecamatan).
- Async (dimuat per provinsi saat dipakai): `listVillages`, `getVillage` untuk 83.762 desa/kelurahan, dan `findByPostalCode`.
- Kode yang rapi tapi tidak dikenal menghasilkan `null`, bukan error: kode wilayah di NIK lama bisa sudah tidak ada setelah pemekaran. Kode pos adalah data upaya terbaik dari repositori komunitas.
- Data dihasilkan oleh `scripts/generate-region-data.ts` dari rilis `cahyadsn/wilayah` dan `cahyadsn/wilayah_kodepos` yang dipin (MIT, lihat `THIRD_PARTY_NOTICES.md`).
