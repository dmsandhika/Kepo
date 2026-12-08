import type { Locale } from '../core/index.js';

export type CurrencyErrorCode =
  | 'INVALID_TYPE'
  | 'INVALID_NUMBER'
  | 'INVALID_FORMAT'
  | 'OUT_OF_RANGE';

type Text = Record<Locale, string>;

export const CURRENCY_MESSAGES = {
  typeString: (): Text => ({
    id: 'Input harus berupa string.',
    en: 'Input must be a string.',
  }),
  typeNumber: (): Text => ({
    id: 'Jumlah harus berupa number atau bigint.',
    en: 'Amount must be a number or a bigint.',
  }),
  number: (): Text => ({
    id: 'Jumlah harus berupa angka yang terhingga (bukan NaN atau Infinity).',
    en: 'Amount must be a finite number (not NaN or Infinity).',
  }),
  format: (): Text => ({
    id: 'Format Rupiah tidak dikenali. Gunakan titik untuk ribuan dan koma untuk desimal, mis. "Rp1.250.000,50" atau "1,2 jt".',
    en: 'Unrecognized Rupiah format. Use a dot for thousands and a comma for decimals, e.g. "Rp1.250.000,50" or "1,2 jt".',
  }),
  range: (): Text => ({
    id: 'Jumlah di luar jangkauan yang didukung (maksimum 9.007.199.254.740.991 untuk number).',
    en: 'Amount is outside the supported range (at most 9,007,199,254,740,991 for number).',
  }),
  words: (): Text => ({
    id: 'Terbilang mendukung angka sampai 999 triliun (kurang dari 10^15) dengan desimal yang wajar.',
    en: 'Terbilang supports amounts below 10^15 (999 trillion) with a reasonable number of decimals.',
  }),
} as const;
