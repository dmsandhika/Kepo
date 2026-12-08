import type { Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import { validateNik } from '../nik/index.js';
import type { NpwpErrorCode } from './messages.js';
import { NPWP_MESSAGES } from './messages.js';
import type { NpwpInfo, NpwpOptions } from './types.js';

/** Luhn: jumlah digit (yang di posisi genap dari kanan digandakan) harus kelipatan 10. */
const luhnValid = (digits: string): boolean => {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
};

/**
 * Validasi struktural NPWP dan ekstrak infonya. Menerima 15 digit (lama), 16 digit berawalan
 * `0` (badan atau lama, `0` + 15 digit), atau 16 digit lain yang dibaca sebagai NIK
 * (OP penduduk). Pemisah titik, strip, dan spasi diabaikan. Bukan verifikasi ke DJP.
 */
export function validateNpwp(
  input: unknown,
  options: NpwpOptions = {},
): Result<NpwpInfo, NpwpErrorCode> {
  const { locale = 'id', checkDigit = false, now } = options;
  const fail = (code: NpwpErrorCode, text: Record<'id' | 'en', string>) => err(code, text[locale]);

  if (typeof input !== 'string') return fail('INVALID_TYPE', NPWP_MESSAGES.type());

  const digits = input.replace(/[\s.-]/g, '');
  if (!/^\d*$/.test(digits)) return fail('INVALID_FORMAT', NPWP_MESSAGES.digits());
  if (digits.length !== 15 && digits.length !== 16) {
    return fail('INVALID_LENGTH', NPWP_MESSAGES.length(digits.length));
  }

  if (digits.length === 16 && !digits.startsWith('0')) {
    const nik = validateNik(digits, { locale, ...(now ? { now } : {}) });
    if (!nik.ok) return nik;
    return ok({ kind: 'nik', npwp16: digits, nik: nik.value });
  }

  const npwp15 = digits.length === 16 ? digits.slice(1) : digits;
  if (checkDigit && !luhnValid(npwp15.slice(0, 9))) {
    return fail('INVALID_CHECKSUM', NPWP_MESSAGES.checksum());
  }

  const branchCode = npwp15.slice(12, 15);
  return ok({
    kind: 'legacy',
    npwp15,
    npwp16: `0${npwp15}`,
    entityType: npwp15.slice(0, 2),
    registration: npwp15.slice(2, 8),
    checkDigit: npwp15[8] as string,
    kppCode: npwp15.slice(9, 12),
    branchCode,
    isBranch: branchCode !== '000',
  });
}
