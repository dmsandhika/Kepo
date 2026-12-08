import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'nik/index': 'src/nik/index.ts',
    'phone/index': 'src/phone/index.ts',
    'npwp/index': 'src/npwp/index.ts',
    'currency/index': 'src/currency/index.ts',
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
});
