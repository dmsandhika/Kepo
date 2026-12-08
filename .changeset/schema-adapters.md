---
'@dmsandhika/kepo': minor
---

Tambah adapter schema `@dmsandhika/kepo/zod` (zod 4) dan `@dmsandhika/kepo/valibot` (valibot 1): `nik()`, `npwp()`, `phoneId()`, dan `rupiah()`. Pesan error dan kode error kepo ikut terbawa ke issue, dan hasil parse sudah dinormalkan. Peer dependency dipersempit menjadi `zod ^4.0.0` dan `valibot ^1.0.0`. Tambah contoh React Hook Form di `examples/react-hook-form`.
