/** Kode error standar. Boleh diperluas per modul (string bebas). */
export type ErrorCode =
  | 'INVALID_TYPE'
  | 'INVALID_LENGTH'
  | 'INVALID_FORMAT'
  | 'INVALID_DATE'
  | 'UNKNOWN_REGION'
  | (string & {});

export interface KepoError<C extends string = ErrorCode> {
  /** Kode error. Ini yang stabil: bisa dipakai untuk `switch` dan dijamin tidak berubah di 1.x. */
  code: C;
  /**
   * Pesan untuk dibaca manusia (sesuai `locale`). Teksnya **tidak** dijamin stabil dan boleh
   * diperbaiki di rilis minor; jangan dibandingkan sebagai string, pakai `code`.
   */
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
