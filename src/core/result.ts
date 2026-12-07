/** Kode error standar. Boleh diperluas per modul (string bebas). */
export type ErrorCode =
  | 'INVALID_TYPE'
  | 'INVALID_LENGTH'
  | 'INVALID_FORMAT'
  | 'INVALID_DATE'
  | 'UNKNOWN_REGION'
  | (string & {});

export interface KepoError<C extends string = ErrorCode> {
  code: C;
  message: string;
}

/**
 * Kontrak utama hasil validasi/parsing (dikunci sejak 0.1).
 * Parameter kedua opsional: modul mempersempit kode error-nya agar bisa di-`switch` secara
 * exhaustive, mis. `Result<NikInfo, NikErrorCode>`.
 */
export type Result<T, C extends string = ErrorCode> =
  | { ok: true; value: T }
  | { ok: false; error: KepoError<C> };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

export const err = <C extends string>(code: C, message: string): Result<never, C> => ({
  ok: false,
  error: { code, message },
});
