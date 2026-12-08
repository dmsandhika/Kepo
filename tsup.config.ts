import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

// Chunk data wilayah (per provinsi dan indeks kode pos) hanya berisi string; sourcemap-nya
// tidak berguna dan menggandakan ukuran paket, jadi dibuang beserta komentar rujukannya.
const DATA_CHUNK = /^(\d{2}|postal-index)-[A-Z0-9]+\.c?js$/;
function stripDataSourcemaps(dir = 'dist') {
  for (const file of readdirSync(dir)) {
    if (!DATA_CHUNK.test(file)) continue;
    const path = `${dir}/${file}`;
    const source = readFileSync(path, 'utf8').replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n');
    writeFileSync(path, source);
    rmSync(`${path}.map`, { force: true });
  }
}

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'nik/index': 'src/nik/index.ts',
    'phone/index': 'src/phone/index.ts',
    'npwp/index': 'src/npwp/index.ts',
    'currency/index': 'src/currency/index.ts',
    'region/index': 'src/region/index.ts',
    'zod/index': 'src/zod/index.ts',
    'valibot/index': 'src/valibot/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  splitting: true,
  target: 'node22',
  external: ['zod', 'valibot'],
  onSuccess: async () => stripDataSourcemaps(),
});
