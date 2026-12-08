import type { Result } from '../core/index.js';
import { ok } from '../core/index.js';
import type { PhoneErrorCode } from './messages.js';
import { normalizePhone } from './normalize.js';
import type { FormatPhoneOptions } from './types.js';

const group = (digits: string, first: number, second: number): string =>
  [digits.slice(0, first), digits.slice(first, first + second), digits.slice(first + second)]
    .filter(Boolean)
    .join('-');

/**
 * Format nomor HP untuk ditampilkan. `national`: `0812-3456-7890` (default),
 * `international`: `+62 812-3456-7890`, `e164`: `+6281234567890`.
 */
export function formatPhone(
  input: unknown,
  options: FormatPhoneOptions = {},
): Result<string, PhoneErrorCode> {
  const { style = 'national' } = options;
  const phone = normalizePhone(input, options);
  if (!phone.ok) return phone;

  const { national, e164 } = phone.value;
  if (style === 'e164') return ok(e164);
  if (style === 'international') return ok(`+62 ${group(national.slice(1), 3, 4)}`);
  return ok(group(national, 4, 4));
}
