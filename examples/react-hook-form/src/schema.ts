import { nik, npwp, phoneId, rupiah } from '@dmsandhika/kepo/zod';
import { z } from 'zod';

export const daftarSchema = z.object({
  nama: z.string().min(1, 'Nama wajib diisi'),
  // NIK 16 digit; spasi, titik, dan strip diabaikan. Hasil: NIK polos.
  nik: nik(),
  // Opsional: kolom kosong ('') lolos, kalau diisi harus NPWP/NIK yang sah. Hasil: 16 digit.
  npwp: npwp().or(z.literal('')),
  // Hasil: format E.164, mis. "+6281234567890".
  hp: phoneId(),
  // "Rp5.000.000" atau "5 jt" menjadi number, lalu divalidasi lagi dengan aturan sendiri.
  penghasilan: rupiah().pipe(z.number().min(1_000_000, 'Minimal Rp1.000.000')),
});

// Tipe nilai di form (semua string) dan tipe hasil setelah divalidasi dan dinormalkan.
export type DaftarInput = z.input<typeof daftarSchema>;
export type DaftarOutput = z.output<typeof daftarSchema>;
