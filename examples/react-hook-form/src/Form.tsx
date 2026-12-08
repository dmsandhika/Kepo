import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { type DaftarInput, type DaftarOutput, daftarSchema } from './schema';

// Pakai valibot? Ganti dua baris ini:
//   import { valibotResolver } from '@hookform/resolvers/valibot';
//   import { daftarSchema, ... } from './schema.valibot';
//   resolver: valibotResolver(daftarSchema)

const fields = [
  { name: 'nama', label: 'Nama', placeholder: 'Budi Santoso' },
  { name: 'nik', label: 'NIK', placeholder: '3204 1106 0997 0001' },
  { name: 'npwp', label: 'NPWP (opsional)', placeholder: '01.312.166.0-091.000' },
  { name: 'hp', label: 'Nomor HP', placeholder: '0812-3456-7890' },
  { name: 'penghasilan', label: 'Penghasilan per bulan', placeholder: 'Rp5.000.000 atau 5 jt' },
] as const;

export function DaftarForm() {
  const [hasil, setHasil] = useState<DaftarOutput | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DaftarInput, unknown, DaftarOutput>({
    resolver: zodResolver(daftarSchema),
    defaultValues: { nama: '', nik: '', npwp: '', hp: '', penghasilan: '' },
  });

  return (
    <form
      onSubmit={handleSubmit(setHasil)}
      noValidate
      style={{ maxWidth: 420, margin: '2rem auto' }}
    >
      {fields.map(({ name, label, placeholder }) => (
        <p key={name}>
          <label>
            {label}
            <br />
            <input {...register(name)} placeholder={placeholder} style={{ width: '100%' }} />
          </label>
          {errors[name] && (
            <small role="alert" style={{ color: 'crimson' }}>
              {errors[name]?.message}
            </small>
          )}
        </p>
      ))}
      <button type="submit">Daftar</button>

      {hasil && (
        <>
          <h3>Data yang dikirim (sudah dinormalkan)</h3>
          <pre>{JSON.stringify(hasil, null, 2)}</pre>
        </>
      )}
    </form>
  );
}
