---
'@dmsandhika/kepo': patch
---

NIK: pesan error kini spesifik (menyebut jumlah karakter, kode provinsi, dan alasan gagal) dalam bahasa Indonesia dan Inggris. `Result` mendapat parameter tipe kedua opsional untuk kode error, dan `validateNik`/`parseNik` mengembalikan `Result<NikInfo, NikErrorCode>` sehingga `switch` pada `error.code` bisa diperiksa kelengkapannya. Tambah tes property-based (fast-check).
