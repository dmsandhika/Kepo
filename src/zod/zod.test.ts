import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import { nik, npwp, phoneId, rupiah } from './index.js';

const NOW = new Date('2026-12-08T00:00:00Z');

const issue = (r: { success: boolean; error?: z.ZodError }) => {
  expect(r.success).toBe(false);
  return r.error?.issues[0] as z.core.$ZodIssue & { params?: Record<string, unknown> };
};

describe('nik()', () => {
  it('menerima NIK berpemisah dan mengembalikan NIK polos', () => {
    expect(nik({ now: NOW }).parse('3204 1106 0997 0001')).toBe('3204110609970001');
  });

  it('gagal dengan pesan dan kode dari kepo', () => {
    const i = issue(nik().safeParse('3204'));
    expect(i.message).toBe('NIK harus 16 digit, tetapi diterima 4 karakter.');
    expect(i.params).toEqual({ kepoCode: 'INVALID_LENGTH' });
    expect(i.code).toBe('custom');
  });

  it('pesan mengikuti locale', () => {
    expect(issue(nik({ locale: 'en' }).safeParse('3204')).message).toBe(
      'NIK must be 16 digits, but received 4 characters.',
    );
  });

  it('input bukan string', () => {
    expect(issue(nik().safeParse(123)).message).toBe('Harus berupa teks.');
    expect(issue(nik({ locale: 'en' }).safeParse(123)).message).toBe('Must be a string.');
  });
});

describe('npwp()', () => {
  it('menghasilkan 16 digit polos secara default', () => {
    expect(npwp().parse('01.312.166.0-091.000')).toBe('0013121660091000');
  });

  it('style dotted', () => {
    expect(npwp({ style: 'dotted' }).parse('0013121660091000')).toBe('01.312.166.0-091.000');
  });

  it('checkDigit', () => {
    const i = issue(npwp({ checkDigit: true }).safeParse('013121661091000'));
    expect(i.params).toEqual({ kepoCode: 'INVALID_CHECKSUM' });
    expect(npwp().safeParse('013121661091000').success).toBe(true);
  });

  it('menerima NIK sebagai NPWP', () => {
    expect(npwp({ now: NOW }).parse('3204 1106 0997 0001')).toBe('3204110609970001');
  });
});

describe('phoneId()', () => {
  it('E.164 secara default', () => {
    expect(phoneId().parse('0812-3456-7890')).toBe('+6281234567890');
    expect(phoneId().parse('+62 812 3456 7890')).toBe('+6281234567890');
  });

  it('style lain', () => {
    expect(phoneId({ style: 'national' }).parse('+6281234567890')).toBe('0812-3456-7890');
    expect(phoneId({ style: 'international' }).parse('081234567890')).toBe('+62 812-3456-7890');
  });

  it('gagal dengan kode kepo', () => {
    const i = issue(phoneId().safeParse('021 5551234'));
    expect(i.params).toEqual({ kepoCode: 'INVALID_PREFIX' });
  });
});

describe('rupiah()', () => {
  it('teks menjadi number', () => {
    expect(rupiah().parse('Rp1.250.000')).toBe(1250000);
    expect(rupiah().parse('1,2 jt')).toBe(1200000);
  });

  it('gagal untuk format gaya Inggris', () => {
    const i = issue(rupiah().safeParse('1,250,000.50'));
    expect(i.params).toEqual({ kepoCode: 'INVALID_FORMAT' });
  });
});

describe('di dalam z.object', () => {
  const Form = z.object({ nik: nik({ now: NOW }), hp: phoneId(), gaji: rupiah() });

  it('menghasilkan nilai bertipe dan ternormalisasi', () => {
    const out = Form.parse({ nik: '3204110609970001', hp: '0812 3456 7890', gaji: 'Rp5.000.000' });
    expect(out).toEqual({ nik: '3204110609970001', hp: '+6281234567890', gaji: 5000000 });
    expectTypeOf(out).toEqualTypeOf<{ nik: string; hp: string; gaji: number }>();
    expectTypeOf<z.input<typeof Form>>().toEqualTypeOf<{ nik: string; hp: string; gaji: string }>();
  });

  it('melaporkan error per field dengan path yang benar', () => {
    const r = Form.safeParse({ nik: '1', hp: '0812', gaji: 'abc' });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(['gaji', 'hp', 'nik']);
  });
});
