import type { Locale } from '../core/index.js';
import type { NikErrorCode } from '../nik/index.js';

export type NpwpErrorCode = NikErrorCode | 'INVALID_CHECKSUM';

type Text = Record<Locale, string>;

export const NPWP_MESSAGES = {
  type: (): Text => ({
    id: 'NPWP harus berupa string.',
    en: 'NPWP must be a string.',
  }),
  length: (received: number): Text => ({
    id: `NPWP harus 15 atau 16 digit, tetapi diterima ${received} digit.`,
    en: `NPWP must be 15 or 16 digits, but received ${received}.`,
  }),
  digits: (): Text => ({
    id: 'NPWP hanya boleh berisi angka, dengan pemisah titik, strip, atau spasi.',
    en: 'NPWP may only contain digits, with dot, dash, or space separators.',
  }),
  checksum: (): Text => ({
    id: 'Digit pengaman NPWP tidak cocok.',
    en: 'The NPWP check digit does not match.',
  }),
} as const;
