import type { Locale } from '../core/index.js';

export interface RegionOptions {
  /** Bahasa pesan error. Default `'id'`. */
  locale?: Locale;
}

export interface Province {
  /** 2 digit, mis. `'32'`. */
  readonly code: string;
  readonly name: string;
}

export interface Regency {
  /** 4 digit, mis. `'3204'`. */
  readonly code: string;
  /** Nama lengkap sesuai data resmi, mis. `'Kabupaten Bandung'`. */
  readonly name: string;
  readonly type: 'kabupaten' | 'kota';
  readonly provinceCode: string;
}

export interface District {
  /** 6 digit, mis. `'320411'`. */
  readonly code: string;
  readonly name: string;
  readonly regencyCode: string;
  readonly provinceCode: string;
}

export interface Village {
  /** 10 digit, mis. `'3204112001'`. */
  readonly code: string;
  readonly name: string;
  readonly districtCode: string;
  readonly regencyCode: string;
  readonly provinceCode: string;
  /** Kode pos 5 digit (best-effort, bukan data resmi Kemendagri), atau `null` kalau tidak ada. */
  readonly postalCode: string | null;
}

/** Jalur wilayah dari provinsi sampai kecamatan. Tiap level bisa `null` kalau kodenya tidak dikenal. */
export interface RegionPath {
  province: Province | null;
  regency: Regency | null;
  district: District | null;
}

/** Jalur wilayah yang pasti lengkap (hasil pencarian kode pos). */
export interface FullRegionPath {
  province: Province;
  regency: Regency;
  district: District;
}
