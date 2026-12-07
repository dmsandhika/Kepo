import type { ErrorCode } from './result.js';

export type Locale = 'id' | 'en';

const MESSAGES: Record<string, Record<Locale, string>> = {
  INVALID_TYPE: {
    id: 'Input harus berupa string.',
    en: 'Input must be a string.',
  },
  INVALID_LENGTH: {
    id: 'Panjang tidak sesuai.',
    en: 'Invalid length.',
  },
  INVALID_FORMAT: {
    id: 'Format tidak valid.',
    en: 'Invalid format.',
  },
  INVALID_DATE: {
    id: 'Tanggal tidak valid.',
    en: 'Invalid date.',
  },
  UNKNOWN_REGION: {
    id: 'Kode wilayah tidak dikenal.',
    en: 'Unknown region code.',
  },
};

/** Pesan error sesuai locale. Kode yang tidak dikenal jatuh ke `INVALID_FORMAT`. */
export function getMessage(code: ErrorCode, locale: Locale = 'id'): string {
  const entry = MESSAGES[code] ?? MESSAGES.INVALID_FORMAT;
  return (entry as Record<Locale, string>)[locale];
}
