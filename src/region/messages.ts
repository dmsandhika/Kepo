import type { Locale } from '../core/index.js';

export type RegionErrorCode = 'INVALID_TYPE' | 'INVALID_FORMAT' | 'INVALID_LENGTH' | 'LOAD_FAILED';

type Text = Record<Locale, string>;

export const REGION_MESSAGES = {
  type: (): Text => ({
    id: 'Kode harus berupa string.',
    en: 'Code must be a string.',
  }),
  format: (digits: number, label: string): Text => ({
    id: `Kode ${label} harus ${digits} digit angka (titik pemisah boleh), mis. kode kecamatan "32.04.11" atau "320411".`,
    en: `The ${label} code must be ${digits} digits (dot separators allowed), e.g. a district code "32.04.11" or "320411".`,
  }),
  nikLength: (received: number): Text => ({
    id: `Masukkan NIK 16 digit atau kode wilayah 6 digit, tetapi diterima ${received} digit.`,
    en: `Provide a 16-digit NIK or a 6-digit region code, but received ${received} digits.`,
  }),
  nikDigits: (): Text => ({
    id: 'NIK atau kode wilayah hanya boleh berisi angka (spasi, titik, dan strip diabaikan).',
    en: 'A NIK or region code may only contain digits (spaces, dots, and dashes are ignored).',
  }),
  postal: (): Text => ({
    id: 'Kode pos harus 5 digit angka.',
    en: 'A postal code must be 5 digits.',
  }),
  load: (): Text => ({
    id: 'Data wilayah gagal dimuat. Periksa koneksi lalu coba lagi.',
    en: 'Failed to load region data. Check your connection and try again.',
  }),
} as const;
