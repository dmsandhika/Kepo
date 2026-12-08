import { nik, npwp, phoneId, rupiah } from '@dmsandhika/kepo/valibot';
import * as v from 'valibot';

export const daftarSchema = v.object({
  nama: v.pipe(v.string(), v.minLength(1, 'Nama wajib diisi')),
  nik: nik(),
  // Opsional: kolom kosong lolos. `union` membungkus issue-nya, jadi ambil pesan kepo dari
  // issue bersarang supaya yang tampil bukan pesan generik "Invalid type".
  npwp: v.union(
    [v.literal(''), npwp()],
    (issue) => issue.issues?.at(-1)?.message ?? 'NPWP tidak valid',
  ),
  hp: phoneId(),
  penghasilan: v.pipe(rupiah(), v.minValue(1_000_000, 'Minimal Rp1.000.000')),
});

export type DaftarInput = v.InferInput<typeof daftarSchema>;
export type DaftarOutput = v.InferOutput<typeof daftarSchema>;
