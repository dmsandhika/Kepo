import type { Locale } from '../core/index.js';

export type NikErrorCode =
  | 'INVALID_TYPE'
  | 'INVALID_LENGTH'
  | 'INVALID_FORMAT'
  | 'INVALID_DATE'
  | 'UNKNOWN_REGION';

type Text = Record<Locale, string>;

export const NIK_MESSAGES = {
  type: (): Text => ({
    id: 'NIK harus berupa string.',
    en: 'NIK must be a string.',
  }),
  length: (received: number): Text => ({
    id: `NIK harus 16 digit, tetapi diterima ${received} karakter.`,
    en: `NIK must be 16 digits, but received ${received} characters.`,
  }),
  digits: (): Text => ({
    id: 'NIK hanya boleh berisi angka.',
    en: 'NIK must contain digits only.',
  }),
  date: (): Text => ({
    id: 'Tanggal lahir pada NIK tidak valid.',
    en: 'The birth date encoded in the NIK is not valid.',
  }),
  province: (code: string): Text => ({
    id: `Kode provinsi ${code} tidak dikenal.`,
    en: `Unknown province code ${code}.`,
  }),
  serial: (): Text => ({
    id: 'Nomor urut NIK (4 digit terakhir) tidak boleh 0000.',
    en: 'The NIK serial number (last 4 digits) must not be 0000.',
  }),
} as const;
