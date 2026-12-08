import type { Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import { toAmount } from './amount.js';
import type { CurrencyErrorCode } from './messages.js';
import { CURRENCY_MESSAGES } from './messages.js';
import type { TerbilangOptions } from './types.js';

const DIGITS = [
  'nol',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
];
const SCALES = ['', 'ribu', 'juta', 'miliar', 'triliun'];
// Sampai 999 triliun (15 digit). Di atas itu perlu satuan kuadriliun yang jarang dipakai.
const MAX_INT_DIGITS = 15;
const MAX_FRAC_DIGITS = 15;

/** 1..999 dalam kata. `satu` untuk 1, `seratus` untuk 1xx. */
function below1000(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const words: string[] = [];

  if (hundreds === 1) words.push('seratus');
  else if (hundreds > 1) words.push(`${DIGITS[hundreds]} ratus`);

  if (rest === 10) words.push('sepuluh');
  else if (rest === 11) words.push('sebelas');
  else if (rest > 11 && rest < 20) words.push(`${DIGITS[rest - 10]} belas`);
  else {
    const tens = Math.floor(rest / 10);
    const unit = rest % 10;
    if (tens > 0) words.push(`${DIGITS[tens]} puluh`);
    if (unit > 0) words.push(DIGITS[unit] as string);
  }
  return words.join(' ');
}

function integerWords(int: string): string {
  if (/^0+$/.test(int)) return 'nol';

  const padded = int.padStart(Math.ceil(int.length / 3) * 3, '0');
  const words: string[] = [];
  const groups = padded.length / 3;
  for (let g = 0; g < groups; g++) {
    const value = Number(padded.slice(g * 3, g * 3 + 3));
    if (value === 0) continue;
    const scale = SCALES[groups - 1 - g] as string;
    words.push(scale === 'ribu' && value === 1 ? 'seribu' : `${below1000(value)} ${scale}`.trim());
  }
  return words.join(' ');
}

/**
 * Ubah angka ke kata dalam bahasa Indonesia: `1250000` menjadi
 * `satu juta dua ratus lima puluh ribu`. Desimal dibaca digit per digit setelah `koma`
 * (`12,5` menjadi `dua belas koma lima`); negatif diawali `minus`. Sampai 999 triliun.
 */
export function terbilang(
  amount: unknown,
  options: TerbilangOptions = {},
): Result<string, CurrencyErrorCode> {
  const { locale = 'id', rupiah = false } = options;

  const parsed = toAmount(amount, locale);
  if (!parsed.ok) return parsed;

  const { negative, int, frac } = parsed.value;
  if (int.length > MAX_INT_DIGITS || frac.length > MAX_FRAC_DIGITS) {
    return err('OUT_OF_RANGE', CURRENCY_MESSAGES.words()[locale]);
  }

  const parts = [integerWords(int)];
  const trimmed = frac.replace(/0+$/, '');
  if (trimmed) parts.push('koma', ...[...trimmed].map((d) => DIGITS[Number(d)] as string));
  if (rupiah) parts.push('rupiah');

  return ok(`${negative ? 'minus ' : ''}${parts.join(' ')}`);
}
