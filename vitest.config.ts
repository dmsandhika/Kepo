import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/**/data/**'],
      reporter: ['text', 'lcov'],
      thresholds: { lines: 95, functions: 95, branches: 95, statements: 95 },
    },
  },
});
