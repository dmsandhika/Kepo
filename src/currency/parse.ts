import type { Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import type { CurrencyErrorCode } from './messages.js';
import { CURRENCY_MESSAGES } from './messages.js';
import type { CurrencyOptions } from './types.js';

// Satuan: eksponen pangkat 10. `m` = miliar (bukan juta), sesuai singkatan Indonesia.
const UNIT_EXPONENT: Record<string, number> = {
  ribu: 3,
  rb: 3,
  juta: 6,
  jt: 6,
  miliar: 9,
  milyar: 9,
  m: 9,
  triliun: 12,
  t: 12,
};

// [-] [Rp|Rp.|IDR] [-] angka(.ribuan),desimal [,-] [satuan]
const PATTERN =
  /^(-)?\s*(?:(?:rp|idr)\.?\s*)?(-)?\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(?:,-+)?\s*(ribu|rb|juta|jt|miliar|milyar|m|triliun|t)?$/i;

/**
 * Baca teks Rupiah ke number. Menerima `Rp1.250.000`, `Rp 1.250.000,50`, `1250000`,
 * `Rp1.250.000,-`, `-Rp1.000`, serta satuan: `1,2 jt`, `2 rb`, `1,5 juta`, `3 miliar`, `1 T`.
 *
 * Mengikuti tulisan Indonesia: titik hanya untuk ribuan (tepat 3 digit per kelompok) dan koma
 * untuk desimal. Teks gaya Inggris seperti `1,250,000.50` ditolak, bukan ditebak.
 */
export function parseRupiah(
  input: unknown,
  options: CurrencyOptions = {},
): Result<number, CurrencyErrorCode> {
  const { locale = 'id' } = options;
  if (typeof input !== 'string') return err('INVALID_TYPE', CURRENCY_MESSAGES.typeString()[locale]);

  const match = PATTERN.exec(input.trim());
  if (!match || (match[1] && match[2])) {
    return err('INVALID_FORMAT', CURRENCY_MESSAGES.format()[locale]);
  }

  const [, lead, mid, whole = '', fraction = '', unit] = match;
  const frac = fraction.replace(/0+$/, '');
  const exponent = (unit ? (UNIT_EXPONENT[unit.toLowerCase()] ?? 0) : 0) - frac.length;
  const digits = BigInt(whole.replace(/\./g, '') + frac);
  const outOfRange = () => err('OUT_OF_RANGE', CURRENCY_MESSAGES.range()[locale]);

  let value: number;
  if (exponent >= 0) {
    const scaled = digits * 10n ** BigInt(exponent);
    if (scaled > BigInt(Number.MAX_SAFE_INTEGER)) return outOfRange();
    value = Number(scaled);
  } else {
    if (digits > BigInt(Number.MAX_SAFE_INTEGER) || -exponent > 22) return outOfRange();
    value = Number(digits) / 10 ** -exponent;
  }

  return ok(lead || mid ? -value || 0 : value);
}
