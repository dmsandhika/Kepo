import type { Result } from '../core/index.js';
import { ok } from '../core/index.js';
import type { NpwpErrorCode } from './messages.js';
import type { FormatNpwpOptions, NpwpOptions } from './types.js';
import { validateNpwp } from './validate.js';

/**
 * Ubah ke NPWP 16 digit. NPWP 15 digit mendapat `0` di depan (aturan PMK 112/2022 untuk badan,
 * instansi pemerintah, dan OP bukan penduduk); 16 digit dikembalikan apa adanya. Tidak ada
 * konversi dari 15 digit ke NIK: OP penduduk dipadankan lewat DJP, bukan lewat rumus.
 */
export function toNpwp16(input: unknown, options: NpwpOptions = {}): Result<string, NpwpErrorCode> {
  const npwp = validateNpwp(input, options);
  if (!npwp.ok) return npwp;
  return ok(npwp.value.npwp16);
}

/**
 * Format NPWP untuk ditampilkan. `dotted` (default): `01.312.166.0-091.000` untuk bentuk lama;
 * NIK tetap 16 digit polos. `plain`: 16 digit tanpa pemisah (format baku DJP).
 */
export function formatNpwp(
  input: unknown,
  options: FormatNpwpOptions = {},
): Result<string, NpwpErrorCode> {
  const { style = 'dotted' } = options;
  const npwp = validateNpwp(input, options);
  if (!npwp.ok) return npwp;

  const info = npwp.value;
  if (style === 'plain' || info.kind === 'nik') return ok(info.npwp16);

  const d = info.npwp15;
  return ok(
    `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}.${d[8]}-${d.slice(9, 12)}.${d.slice(12)}`,
  );
}
