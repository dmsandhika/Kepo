import type { Locale } from '../core/index.js';

export interface CurrencyOptions {
  /** Bahasa pesan error. Default `'id'`. */
  locale?: Locale;
}

export interface FormatRupiahOptions extends CurrencyOptions {
  /** Tampilkan awalan `Rp`. Default `true`. */
  symbol?: boolean;
  /** Beri spasi antara `Rp` dan angka (`Rp 1.250.000`). Default `false` (`Rp1.250.000`). */
  space?: boolean;
  /**
   * Jumlah angka di belakang koma (0 sampai 10), atau `'auto'` (default): bilangan bulat dan
   * bigint tanpa desimal, selain itu seperlunya (minimal 2, maksimal 10) sehingga tidak ada
   * pembulatan diam-diam: `1250000.5` menjadi `Rp1.250.000,50`. Angka dibulatkan hanya kalau
   * kamu menyebut `decimals` angka.
   */
  decimals?: number | 'auto';
}

export interface AbbreviateRupiahOptions extends CurrencyOptions {
  /** Tampilkan awalan `Rp`. Default `true`. */
  symbol?: boolean;
  /** Beri spasi antara `Rp` dan angka. Default `false`. */
  space?: boolean;
  /** Maksimum angka di belakang koma (0 sampai 3); nol di ujung dibuang. Default `1`. */
  maxDecimals?: number;
}

export interface TerbilangOptions extends CurrencyOptions {
  /** Tambahkan kata `rupiah` di akhir. Default `false`. */
  rupiah?: boolean;
}
