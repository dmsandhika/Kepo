import type { Result } from '../core/index.js';
import type { NikErrorCode } from './messages.js';
import type { NikInfo, NikOptions } from './types.js';
import { validateNik } from './validate.js';

/**
 * Seperti `validateNik`, tetapi menerima NIK yang diformat (spasi, titik, atau strip),
 * mis. `3204 1106 0997 0001`. Mengembalikan info hasil bongkar NIK.
 */
export function parseNik(input: unknown, options?: NikOptions): Result<NikInfo, NikErrorCode> {
  const cleaned = typeof input === 'string' ? input.replace(/[\s.-]/g, '') : input;
  return validateNik(cleaned, options);
}
