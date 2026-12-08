import type { Locale } from '../core/index.js';
import type { NikInfo } from '../nik/index.js';

export interface NpwpOptions {
  /** Bahasa pesan error. Default `'id'`. */
  locale?: Locale;
  /**
   * Periksa digit pengaman (Luhn atas 9 digit pertama) pada NPWP bentuk lama. Default `false`.
   * Algoritma ini bersumber implementasi komunitas, bukan dokumen DJP, jadi tidak dipaksa.
   */
  checkDigit?: boolean;
  /** Waktu acuan untuk memvalidasi tanggal lahir pada NIK. Default sekarang. */
  now?: Date;
}

export type NpwpStyle = 'dotted' | 'plain';

export interface FormatNpwpOptions extends NpwpOptions {
  /**
   * `dotted`: `01.312.166.0-091.000` (default, hanya untuk bentuk lama; NIK tetap 16 digit polos).
   * `plain`: 16 digit tanpa pemisah (format baku DJP).
   */
  style?: NpwpStyle;
}

/** NPWP badan, instansi pemerintah, atau OP bukan penduduk (15 digit lama, atau `0` + 15 digit). */
export interface LegacyNpwpInfo {
  kind: 'legacy';
  /** 15 digit tanpa pemisah. */
  npwp15: string;
  /** 16 digit: `0` + 15 digit. */
  npwp16: string;
  /** 2 digit jenis wajib pajak. */
  entityType: string;
  /** 6 digit nomor registrasi. */
  registration: string;
  /** Digit pengaman (digit ke-9). */
  checkDigit: string;
  /** 3 digit kode KPP. */
  kppCode: string;
  /** 3 digit kode status: `000` pusat/tunggal, selain itu cabang. */
  branchCode: string;
  isBranch: boolean;
}

/** NPWP OP penduduk: NIK 16 digit. */
export interface NikNpwpInfo {
  kind: 'nik';
  /** NIK 16 digit (sama dengan NPWP). */
  npwp16: string;
  nik: NikInfo;
}

export type NpwpInfo = LegacyNpwpInfo | NikNpwpInfo;
