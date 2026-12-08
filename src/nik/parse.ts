import type { Result } from '../core/index.js';
import type { NikErrorCode } from './messages.js';
import type { NikInfo, NikOptions } from './types.js';
import { validateNik } from './validate.js';

/**
 * Alias dari `validateNik`, dipertahankan agar kode yang sudah memakainya tetap jalan. Sejak
 * `validateNik` ikut menerima NIK berpemisah (spasi, titik, strip), keduanya berperilaku sama.
 */
export function parseNik(input: unknown, options?: NikOptions): Result<NikInfo, NikErrorCode> {
  return validateNik(input, options);
}
