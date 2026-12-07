/** Kode error standar. Boleh diperluas per modul (string bebas). */
export type ErrorCode =
  | 'INVALID_TYPE'
  | 'INVALID_LENGTH'
  | 'INVALID_FORMAT'
  | 'INVALID_DATE'
  | 'UNKNOWN_REGION'
  | (string & {});

export interface KepoError {
  code: ErrorCode;
  message: string;
}

/** Kontrak utama hasil validasi/parsing (dikunci sejak 0.1). */
export type Result<T> = { ok: true; value: T } | { ok: false; error: KepoError };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });

export const err = (code: ErrorCode, message: string): Result<never> => ({
  ok: false,
  error: { code, message },
});
