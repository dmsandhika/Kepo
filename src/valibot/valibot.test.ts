import * as v from 'valibot';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { nik, npwp, phoneId, rupiah } from './index.js';

const NOW = new Date('2026-12-08T00:00:00Z');

const fail = <S extends v.GenericSchema>(schema: S, input: unknown) => {
  const r = v.safeParse(schema, input);
  expect(r.success).toBe(false);
  return r.issues?.[0] as v.BaseIssue<unknown>;
};

describe('nik()', () => {
  it('menerima NIK berpemisah dan mengembalikan NIK polos', () => {
    expect(v.parse(nik({ now: NOW }), '3204 1106 0997 0001')).toBe('3204110609970001');
  });

  it('gagal dengan pesan dan kode dari kepo', () => {
    const i = fail(nik(), '3204');
    expect(i.message).toBe('NIK harus 16 digit, tetapi diterima 4 karakter.');
    expect(i.expected).toBe('INVALID_LENGTH');
  });

  it('pesan mengikuti locale', () => {
    expect(fail(nik({ locale: 'en' }), '3204').message).toBe(
      'NIK must be 16 digits, but received 4 characters.',
    );
  });

  it('input bukan string', () => {
    expect(fail(nik(), 123).message).toBe('Harus berupa teks.');
    expect(fail(nik({ locale: 'en' }), 123).message).toBe('Must be a string.');
  });
});

describe('npwp()', () => {
  it('16 digit polos secara default, dotted bila diminta', () => {
    expect(v.parse(npwp(), '01.312.166.0-091.000')).toBe('0013121660091000');
    expect(v.parse(npwp({ style: 'dotted' }), '0013121660091000')).toBe('01.312.166.0-091.000');
  });

  it('checkDigit', () => {
    expect(fail(npwp({ checkDigit: true }), '013121661091000').expected).toBe('INVALID_CHECKSUM');
    expect(v.safeParse(npwp(), '013121661091000').success).toBe(true);
  });
});

describe('phoneId()', () => {
  it('E.164 secara default dan style lain', () => {
    expect(v.parse(phoneId(), '0812-3456-7890')).toBe('+6281234567890');
    expect(v.parse(phoneId({ style: 'national' }), '+6281234567890')).toBe('0812-3456-7890');
  });

  it('gagal dengan kode kepo', () => {
    expect(fail(phoneId(), '021 5551234').expected).toBe('INVALID_PREFIX');
  });
});

describe('rupiah()', () => {
  it('teks menjadi number', () => {
    expect(v.parse(rupiah(), 'Rp1.250.000')).toBe(1250000);
    expect(v.parse(rupiah(), '1,2 jt')).toBe(1200000);
  });

  it('gagal untuk format gaya Inggris', () => {
    expect(fail(rupiah(), '1,250,000.50').expected).toBe('INVALID_FORMAT');
  });
});

describe('di dalam v.object', () => {
  const Form = v.object({ nik: nik({ now: NOW }), hp: phoneId(), gaji: rupiah() });

  it('menghasilkan nilai bertipe dan ternormalisasi', () => {
    const out = v.parse(Form, {
      nik: '3204110609970001',
      hp: '0812 3456 7890',
      gaji: 'Rp5.000.000',
    });
    expect(out).toEqual({ nik: '3204110609970001', hp: '+6281234567890', gaji: 5000000 });
    expectTypeOf(out).toEqualTypeOf<{ nik: string; hp: string; gaji: number }>();
    expectTypeOf<v.InferInput<typeof Form>>().toEqualTypeOf<{
      nik: string;
      hp: string;
      gaji: string;
    }>();
  });

  it('melaporkan error per field', () => {
    const r = v.safeParse(Form, { nik: '1', hp: '0812', gaji: 'abc' });
    expect(r.success).toBe(false);
    const keys = r.issues?.map((i) => i.path?.[0]?.key).sort();
    expect(keys).toEqual(['gaji', 'hp', 'nik']);
  });
});
