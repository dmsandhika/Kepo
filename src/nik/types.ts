import type { Locale } from '../core/index.js';

export type Gender = 'male' | 'female';

export interface NikInfo {
  /** NIK 16 digit yang sudah dinormalisasi. */
  nik: string;
  /** Kode provinsi (2 digit). */
  provinceCode: string;
  /** Kode kabupaten/kota (4 digit: provinsi + kab/kota). */
  regencyCode: string;
  /** Kode kecamatan (6 digit: kab/kota + kecamatan). */
  districtCode: string;
  /** Tanggal lahir format ISO `YYYY-MM-DD`. */
  birthDate: string;
  gender: Gender;
  /** Nomor urut registrasi (4 digit terakhir). */
  serial: string;
}

export interface NikOptions {
  /** Bahasa pesan error. Default `'id'`. */
  locale?: Locale;
  /** Waktu acuan untuk menentukan abad & menolak tanggal lahir di masa depan. Default sekarang. */
  now?: Date;
}
