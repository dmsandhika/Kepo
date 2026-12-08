import type { Locale, Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import type { CurrencyErrorCode } from './messages.js';
import { CURRENCY_MESSAGES } from './messages.js';

export interface Amount {
  negative: boolean;
  /** Digit bagian bulat tanpa nol di depan (minimal `'0'`). */
  int: string;
  /** Digit di belakang koma (bisa kosong). */
  frac: string;
}

const clamp = (value: number | undefined, min: number, max: number, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(Math.trunc(value), min), max)
    : fallback;

export { clamp };

/**
 * Ubah number/bigint ke bentuk digit desimal yang pasti (tanpa notasi eksponen).
 * `decimals`: untuk number, dibulatkan ke sebanyak itu digit; tanpa nilai, semua digit dipertahankan.
 */
export function toAmount(
  value: unknown,
  locale: Locale,
  decimals?: number,
): Result<Amount, CurrencyErrorCode> {
  const fail = (code: CurrencyErrorCode, text: Record<'id' | 'en', string>) =>
    err(code, text[locale]);

  let text: string;
  if (typeof value === 'bigint') {
    text = value.toString();
  } else if (typeof value === 'number') {
    if (!Number.isFinite(value)) return fail('INVALID_NUMBER', CURRENCY_MESSAGES.number());
    if (Math.abs(value) > Number.MAX_SAFE_INTEGER) {
      return fail('OUT_OF_RANGE', CURRENCY_MESSAGES.range());
    }
    text = decimals === undefined ? String(value) : value.toFixed(decimals);
    // Angka sangat kecil ditulis JS dengan eksponen; tidak didukung tanpa jumlah desimal.
    if (/e/i.test(text)) return fail('OUT_OF_RANGE', CURRENCY_MESSAGES.range());
  } else {
    return fail('INVALID_TYPE', CURRENCY_MESSAGES.typeNumber());
  }

  const negative = text.startsWith('-');
  const [intPart = '0', frac = ''] = text.replace('-', '').split('.');
  const int = intPart.replace(/^0+(?=\d)/, '');
  const zero = /^0*$/.test(int + frac);
  return ok({ negative: negative && !zero, int, frac });
}

export const group = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
