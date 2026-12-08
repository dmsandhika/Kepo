import type { Locale } from '../core/index.js';

export type OperatorId = 'telkomsel' | 'indosat' | 'xlsmart';

export interface PhoneInfo {
  /** Format E.164, mis. `+6281234567890`. */
  e164: string;
  /** Format nasional tanpa pemisah, mis. `081234567890`. */
  national: string;
  /** Kode tujuan nasional (NDC) 3 digit, mis. `812`. */
  ndc: string;
}

export interface OperatorInfo {
  /** Grup operator pemegang blok awal prefix. */
  operator: OperatorId;
  /** Nama tampilan operator, mis. `Telkomsel`. */
  operatorName: string;
  /** Merek, hanya jika prefix itu khusus satu merek (mis. `Tri`, `Axis`, `Smartfren`). */
  brand?: string;
}

export type PhoneStyle = 'national' | 'international' | 'e164';

export interface PhoneOptions {
  /** Bahasa pesan error. Default `'id'`. */
  locale?: Locale;
}

export interface FormatPhoneOptions extends PhoneOptions {
  /**
   * `national`: `0812-3456-7890` (default). `international`: `+62 812-3456-7890`.
   * `e164`: `+6281234567890`.
   */
  style?: PhoneStyle;
}
