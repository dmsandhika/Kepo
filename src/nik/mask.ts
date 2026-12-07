export interface MaskNikOptions {
  /** Jumlah digit awal yang ditampilkan. Default 4. */
  visibleStart?: number;
  /** Jumlah digit akhir yang ditampilkan. Default 4. */
  visibleEnd?: number;
  /** Karakter penyamar. Default `*`. */
  maskChar?: string;
}

/** Samarkan NIK untuk ditampilkan/log: `3204********0001`. Tidak memvalidasi. */
export function maskNik(nik: string, options: MaskNikOptions = {}): string {
  const { visibleStart = 4, visibleEnd = 4, maskChar = '*' } = options;
  if (nik.length <= visibleStart + visibleEnd) return maskChar.repeat(nik.length);
  const middle = maskChar.repeat(nik.length - visibleStart - visibleEnd);
  return nik.slice(0, visibleStart) + middle + nik.slice(nik.length - visibleEnd);
}
