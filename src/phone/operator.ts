import type { Result } from '../core/index.js';
import { ok } from '../core/index.js';
import type { PhoneErrorCode } from './messages.js';
import { normalizePhone } from './normalize.js';
import { OPERATOR_NAMES, PREFIXES } from './prefixes.js';
import type { OperatorInfo, PhoneOptions } from './types.js';

/**
 * Tebak operator dari prefix (NDC) nomor. **Best-effort**: berdasarkan alokasi awal prefix
 * dari sumber publik (bukan Komdigi), tanpa verifikasi ke operator. Nomor bisa saja sudah
 * dipindah operator. Prefix yang belum dikenal menghasilkan `ok(null)`, bukan error.
 */
export function detectOperator(
  input: unknown,
  options: PhoneOptions = {},
): Result<OperatorInfo | null, PhoneErrorCode> {
  const phone = normalizePhone(input, options);
  if (!phone.ok) return phone;

  const entry = PREFIXES.get(phone.value.ndc);
  if (!entry) return ok(null);

  const info: OperatorInfo = {
    operator: entry.operator,
    operatorName: OPERATOR_NAMES[entry.operator],
  };
  if (entry.brand) info.brand = entry.brand;
  return ok(info);
}
