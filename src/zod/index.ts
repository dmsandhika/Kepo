import { z } from 'zod';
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
 * Jalankan fungsi kepo di dalam schema zod. Kalau gagal, error dicatat sebagai issue `custom`
 * dengan pesan dari kepo dan kode error di `issue.params.kepoCode`.
 */
function run<T>(result: Result<T, string>, input: string, ctx: z.core.$RefinementCtx<string>): T {
  if (result.ok) return result.value;
  ctx.addIssue({
    code: 'custom',
    message: result.error.message,
    input,
    params: { kepoCode: result.error.code },
  });
  return z.NEVER;
}

const text = (locale?: Locale) => z.string({ error: stringTypeMessage(locale) });

/** NIK: string 16 digit (spasi, titik, dan strip diabaikan). Hasilnya NIK tanpa pemisah. */
export function nik(options: NikOptions = {}) {
  return text(options.locale).transform((value, ctx) => {
    const r = validateNik(value, options);
    return run(r.ok ? { ok: true as const, value: r.value.nik } : r, value, ctx);
  });
}

/**
 * NPWP 15 atau 16 digit (atau NIK). Hasilnya 16 digit tanpa pemisah (`style: 'plain'`, default)
 * atau bertitik (`style: 'dotted'`, hanya untuk bentuk lama). `checkDigit: true` memeriksa
 * digit pengaman.
 */
export function npwp(options: FormatNpwpOptions = {}) {
  return text(options.locale).transform((value, ctx) =>
    run(formatNpwp(value, { ...options, style: options.style ?? 'plain' }), value, ctx),
  );
}

/**
 * Nomor HP seluler Indonesia. Hasilnya E.164 (`+6281234567890`) secara default; ubah dengan
 * `style: 'national' | 'international' | 'e164'`.
 */
export function phoneId(options: FormatPhoneOptions = {}) {
  return text(options.locale).transform((value, ctx) =>
    run(formatPhone(value, { ...options, style: options.style ?? 'e164' }), value, ctx),
  );
}

/**
 * Teks Rupiah ("Rp1.250.000", "1,2 jt") menjadi `number`. Untuk nilai yang sudah berupa number
 * pakai `z.number()`.
 */
export function rupiah(options: CurrencyOptions = {}) {
  return text(options.locale).transform((value, ctx) =>
    run(parseRupiah(value, options), value, ctx),
  );
}
