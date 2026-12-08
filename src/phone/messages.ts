import type { Locale } from '../core/index.js';

export type PhoneErrorCode =
  | 'INVALID_TYPE'
  | 'INVALID_LENGTH'
  | 'INVALID_FORMAT'
  | 'INVALID_PREFIX';

type Text = Record<Locale, string>;

/** Panjang nomor nasional (dengan 0 di depan) yang diterima. Maksimum 13 digit nasional menurut regulasi. */
export const MIN_LENGTH = 10;
export const MAX_LENGTH = 14;

export const PHONE_MESSAGES = {
  type: (): Text => ({
    id: 'Nomor HP harus berupa string.',
    en: 'Phone number must be a string.',
  }),
  length: (received: number): Text => ({
    id: `Nomor HP harus ${MIN_LENGTH} sampai ${MAX_LENGTH} digit (termasuk 0 di depan), tetapi diterima ${received} digit.`,
    en: `Phone number must be ${MIN_LENGTH} to ${MAX_LENGTH} digits (including the leading 0), but received ${received}.`,
  }),
  chars: (): Text => ({
    id: 'Nomor HP hanya boleh berisi angka, dengan + di awal dan pemisah (spasi, titik, strip, kurung).',
    en: 'Phone number may only contain digits, an optional leading +, and separators (space, dot, dash, parentheses).',
  }),
  country: (): Text => ({
    id: 'Nomor internasional harus berawalan +62 (Indonesia).',
    en: 'International numbers must start with +62 (Indonesia).',
  }),
  prefix: (): Text => ({
    id: 'Nomor seluler harus diawali 08 diikuti 1 sampai 9 (atau 62 / +62 untuk format internasional).',
    en: 'Mobile numbers must start with 08 followed by 1 to 9 (or 62 / +62 in international format).',
  }),
} as const;
