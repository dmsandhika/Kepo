import type { Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import { clamp, group, toAmount } from './amount.js';
import type { CurrencyErrorCode } from './messages.js';
import { CURRENCY_MESSAGES } from './messages.js';
import type { AbbreviateRupiahOptions, FormatRupiahOptions } from './types.js';

/** Digit desimal yang perlu supaya number tidak dibulatkan (minimal 2, maksimal 10). */
function autoDecimals(amount: unknown): number {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || Number.isInteger(amount)) return 0;
  const digits = Math.abs(amount).toFixed(10).split('.')[1] ?? '';
  return Math.max(2, digits.replace(/0+$/, '').length);
}

const prefix = (symbol: boolean, space: boolean) => (symbol ? `Rp${space ? ' ' : ''}` : '');

/**
 * Format jumlah ke Rupiah gaya Indonesia: `Rp1.250.000`, titik untuk ribuan dan koma untuk
 * desimal. Mendukung number (sampai 2^53 - 1) dan bigint. Default `decimals: 'auto'` tidak
 * membulatkan; sebut `decimals` angka untuk membulatkan ke sebanyak itu digit.
 */
export function formatRupiah(
  amount: unknown,
  options: FormatRupiahOptions = {},
): Result<string, CurrencyErrorCode> {
  const { locale = 'id', symbol = true, space = false } = options;
  const decimals =
    options.decimals === undefined || options.decimals === 'auto'
      ? autoDecimals(amount)
      : clamp(options.decimals, 0, 10, 0);

  const parsed = toAmount(amount, locale, decimals);
  if (!parsed.ok) return parsed;

  const { negative, int, frac } = parsed.value;
  const fraction = decimals > 0 ? `,${frac.padEnd(decimals, '0')}` : '';
  return ok(`${negative ? '-' : ''}${prefix(symbol, space)}${group(int)}${fraction}`);
}

const UNITS = [
  { value: 1e12, label: 'T' },
  { value: 1e9, label: 'M' },
  { value: 1e6, label: 'jt' },
  { value: 1e3, label: 'rb' },
] as const;

/**
 * Singkat jumlah dengan satuan Indonesia: `rb` (ribu), `jt` (juta), `M` (miliar), `T`
 * (triliun). Contoh: `1250000` menjadi `Rp1,3 jt`. Satuan dipilih setelah pembulatan, jadi
 * 999.950 menjadi `Rp1 jt`, bukan `Rp1.000 rb`. Number dan bigint dibatasi sampai 2^53 - 1.
 */
export function abbreviateRupiah(
  amount: unknown,
  options: AbbreviateRupiahOptions = {},
): Result<string, CurrencyErrorCode> {
  const { locale = 'id', symbol = true, space = false } = options;
  const maxDecimals = clamp(options.maxDecimals, 0, 3, 1);

  const parsed = toAmount(amount, locale);
  if (!parsed.ok) return parsed;
  const n = Number(amount);
  if (Math.abs(n) > Number.MAX_SAFE_INTEGER) {
    return err('OUT_OF_RANGE', CURRENCY_MESSAGES.range()[locale]);
  }

  const abs = Math.abs(n);
  const round = (x: number) => Number(x.toFixed(maxDecimals));

  let index = UNITS.findIndex((u) => abs >= u.value);
  let scaled = round(abs / (UNITS[index]?.value ?? 1));
  if (scaled >= 1000) {
    // Setelah dibulatkan mencapai 1000: naik satu satuan (tanpa satuan menjadi `rb`).
    const up = index === -1 ? UNITS.length - 1 : index - 1;
    if (up >= 0) {
      index = up;
      scaled = round(abs / (UNITS[up]?.value ?? 1));
    }
  }

  const [intPart = '0', fracPart] = String(scaled).split('.');
  const number = `${group(intPart)}${fracPart ? `,${fracPart}` : ''}`;
  const label = UNITS[index]?.label;
  const sign = n < 0 && scaled !== 0 ? '-' : '';
  return ok(`${sign}${prefix(symbol, space)}${number}${label ? ` ${label}` : ''}`);
}
