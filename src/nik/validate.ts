import type { Result } from '../core/index.js';
import { err } from '../core/index.js';
import type { NikErrorCode } from './messages.js';
import { NIK_MESSAGES } from './messages.js';
import { PROVINCE_CODES } from './provinces.js';
import type { NikInfo, NikOptions } from './types.js';

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

/**
 * Validasi struktural NIK (16 digit) dan ekstrak infonya. Spasi, titik, dan strip diabaikan
 * (`3204 1106 0997 0001` sama dengan `3204110609970001`). Bukan verifikasi ke Dukcapil.
 */
export function validateNik(
  input: unknown,
  options: NikOptions = {},
): Result<NikInfo, NikErrorCode> {
  const { locale = 'id', now = new Date() } = options;
  const raw = input;
  input = typeof raw === 'string' ? raw.replace(/[\s.-]/g, '') : raw;
  const fail = (code: NikErrorCode, text: Record<'id' | 'en', string>) => err(code, text[locale]);

  if (typeof input !== 'string') return fail('INVALID_TYPE', NIK_MESSAGES.type());
  if (input.length !== 16) return fail('INVALID_LENGTH', NIK_MESSAGES.length(input.length));
  if (!/^\d+$/.test(input)) return fail('INVALID_FORMAT', NIK_MESSAGES.digits());

  const provinceCode = input.slice(0, 2);
  if (!PROVINCE_CODES.has(provinceCode)) {
    return fail('UNKNOWN_REGION', NIK_MESSAGES.province(provinceCode));
  }

  const rawDay = Number(input.slice(6, 8));
  const month = Number(input.slice(8, 10));
  const yy = Number(input.slice(10, 12));
  const female = rawDay > 40;
  const day = female ? rawDay - 40 : rawDay;

  // Dua digit tahun: yang melewati tahun berjalan dianggap abad 1900-an.
  const nowYY = now.getUTCFullYear() % 100;
  const year = (yy <= nowYY ? 2000 : 1900) + yy;

  const date = new Date(Date.UTC(year, month - 1, day));
  const validDate =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  if (!validDate || date.getTime() > now.getTime())
    return fail('INVALID_DATE', NIK_MESSAGES.date());

  const serial = input.slice(12);
  if (serial === '0000') return fail('INVALID_FORMAT', NIK_MESSAGES.serial());

  return {
    ok: true,
    value: {
      nik: input,
      provinceCode,
      regencyCode: input.slice(0, 4),
      districtCode: input.slice(0, 6),
      birthDate: `${pad(year, 4)}-${pad(month)}-${pad(day)}`,
      gender: female ? 'female' : 'male',
      serial,
    },
  };
}
