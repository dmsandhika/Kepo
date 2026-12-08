import type { Locale } from './locale.js';

/** Pesan untuk input yang bukan string pada adapter schema (zod, valibot). */
export const stringTypeMessage = (locale: Locale = 'id'): string =>
  locale === 'en' ? 'Must be a string.' : 'Harus berupa teks.';
