# kepo

> Kepoin data Indonesia: NIK, NPWP, nomor HP, Rupiah, dan kode wilayah.

Library TypeScript untuk validasi, parsing, dan format data khas Indonesia, dengan adapter Zod/Valibot. Modular per subpath, offline, tanpa dependency runtime.

> Status: pra-rilis (0.x), sedang dikembangkan. Modul pertama: `@dmsandhika/kepo/nik`.

```ts
import { parseNik } from '@dmsandhika/kepo/nik';
```

## Batasan

Validasi bersifat **struktural**, bukan verifikasi ke Dukcapil/DJP/bank.

## Development

```sh
pnpm install
pnpm test        # vitest
pnpm lint        # biome
pnpm typecheck
pnpm build       # tsup (ESM + CJS + d.ts)
pnpm verify      # semua cek seperti di CI
pnpm changeset   # catat perubahan untuk rilis
```

## Lisensi

MIT
