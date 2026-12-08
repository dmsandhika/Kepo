import * as v from 'valibot';
import type { Locale, Result } from '../core/index.js';
import { stringTypeMessage } from '../core/string-message.js';
import type { CurrencyOptions } from '../currency/index.js';
import { parseRupiah } from '../currency/index.js';
import type { NikOptions } from '../nik/index.js';
import { validateNik } from '../nik/index.js';
import type { FormatNpwpOptions } from '../npwp/index.js';
import { formatNpwp } from '../npwp/index.js';
import type { FormatPhoneOptions } from '../phone/index.js';
import { formatPhone } from '../phone/index.js';

export type { Locale } from '../core/index.js';
export type { CurrencyOptions, FormatNpwpOptions, FormatPhoneOptions, NikOptions };

/**
 * Bungkus fungsi kepo sebagai schema valibot. Kalau gagal, issue memakai pesan dari kepo dan
 * kode error kepo disimpan di `issue.expected` (valibot tidak punya field kustom pada issue).
 */
function schema<T>(locale: Locale | undefined, fn: (input: string) => Result<T, string>) {
  return v.pipe(
    v.string(stringTypeMessage(locale)),
    v.rawTransform(({ dataset, addIssue, NEVER }) => {
      const result = fn(dataset.value);
      if (result.ok) return result.value;
      addIssue({ message: result.error.message, expected: result.error.code });
      return NEVER;
    }),
  );
}

/** NIK: string 16 digit (spasi, titik, dan strip diabaikan). Hasilnya NIK tanpa pemisah. */
export function nik(options: NikOptions = {}) {
  return schema(options.locale, (value) => {
    const r = validateNik(value, options);
    return r.ok ? { ok: true as const, value: r.value.nik } : r;
  });
}

/**
 * NPWP 15 atau 16 digit (atau NIK). Hasilnya 16 digit tanpa pemisah (`style: 'plain'`, default)
 * atau bertitik (`style: 'dotted'`, hanya untuk bentuk lama). `checkDigit: true` memeriksa
 * digit pengaman.
 */
export function npwp(options: FormatNpwpOptions = {}) {
  return schema(options.locale, (value) =>
    formatNpwp(value, { ...options, style: options.style ?? 'plain' }),
  );
}

/**
 * Nomor HP seluler Indonesia. Hasilnya E.164 (`+6281234567890`) secara default; ubah dengan
 * `style: 'national' | 'international' | 'e164'`.
 */
export function phoneId(options: FormatPhoneOptions = {}) {
  return schema(options.locale, (value) =>
    formatPhone(value, { ...options, style: options.style ?? 'e164' }),
  );
}

/** Teks Rupiah ("Rp1.250.000", "1,2 jt") menjadi `number`. */
export function rupiah(options: CurrencyOptions = {}) {
  return schema(options.locale, (value) => parseRupiah(value, options));
}
