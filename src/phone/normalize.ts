import type { Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import type { PhoneErrorCode } from './messages.js';
import { MAX_LENGTH, MIN_LENGTH, PHONE_MESSAGES } from './messages.js';
import type { PhoneInfo, PhoneOptions } from './types.js';

/**
 * Normalisasi nomor HP Indonesia ke bentuk nasional dan E.164.
 *
 * Menerima `0812…`, `62812…`, `+62812…`, dan `0062812…`, dengan pemisah (spasi, titik,
 * strip, kurung). Hanya memvalidasi **struktur** (NDC `08XY`, panjang wajar); tidak
 * memeriksa apakah prefix dikenal atau nomornya aktif.
 */
export function normalizePhone(
  input: unknown,
  options: PhoneOptions = {},
): Result<PhoneInfo, PhoneErrorCode> {
  const { locale = 'id' } = options;
  const fail = (code: PhoneErrorCode, text: Record<'id' | 'en', string>) => err(code, text[locale]);

  if (typeof input !== 'string') return fail('INVALID_TYPE', PHONE_MESSAGES.type());

  const compact = input.replace(/[\s().-]/g, '');
  const plus = compact.startsWith('+');
  const digits = plus ? compact.slice(1) : compact;
  if (!/^\d*$/.test(digits)) return fail('INVALID_FORMAT', PHONE_MESSAGES.chars());

  let national: string;
  if (plus) {
    if (!digits.startsWith('62')) return fail('INVALID_PREFIX', PHONE_MESSAGES.country());
    national = `0${digits.slice(2)}`;
  } else if (digits.startsWith('0062')) {
    national = `0${digits.slice(4)}`;
  } else if (digits.startsWith('62')) {
    national = `0${digits.slice(2)}`;
  } else {
    national = digits;
  }

  if (national.length < MIN_LENGTH || national.length > MAX_LENGTH) {
    return fail('INVALID_LENGTH', PHONE_MESSAGES.length(national.length));
  }
  if (!/^08[1-9]/.test(national)) return fail('INVALID_PREFIX', PHONE_MESSAGES.prefix());

  return ok({ e164: `+62${national.slice(1)}`, national, ndc: national.slice(1, 4) });
}
