import { describe, expect, it } from 'vitest';
import { detectOperator, formatPhone, normalizePhone } from './index.js';

const expectOk = <T>(r: { ok: boolean; value?: T }) => {
  expect(r.ok).toBe(true);
  return r.value as T;
};

describe('normalizePhone', () => {
  it.each([
    '081234567890',
    '6281234567890',
    '+6281234567890',
    '006281234567890',
    '0812-3456-7890',
    '+62 812 3456 7890',
    '(0812) 3456.7890',
    '+62-812-3456-7890',
  ])('menormalkan %s', (input) => {
    expect(expectOk(normalizePhone(input))).toEqual({
      e164: '+6281234567890',
      national: '081234567890',
      ndc: '812',
    });
  });

  it('menerima panjang minimum dan maksimum', () => {
    expect(normalizePhone('0812345678').ok).toBe(true); // 10
    expect(normalizePhone('08123456789012').ok).toBe(true); // 14
  });

  it('menolak non-string', () => {
    for (const v of [undefined, null, 812, {}, []]) {
      const r = normalizePhone(v);
      expect(r).toMatchObject({ ok: false, error: { code: 'INVALID_TYPE' } });
    }
  });

  it('menolak karakter tidak sah', () => {
    for (const v of ['0812abc45678', '08123456789O', '++6281234567890', '0812+34567890', '']) {
      expect(normalizePhone(v)).toMatchObject({
        ok: false,
        error: { code: v === '' ? 'INVALID_LENGTH' : 'INVALID_FORMAT' },
      });
    }
  });

  it('menolak panjang di luar batas', () => {
    expect(normalizePhone('081234567')).toMatchObject({
      ok: false,
      error: { code: 'INVALID_LENGTH' },
    });
    expect(normalizePhone('081234567890123')).toMatchObject({
      ok: false,
      error: { code: 'INVALID_LENGTH' },
    });
  });

  it('menolak kode negara selain +62', () => {
    expect(normalizePhone('+6581234567')).toMatchObject({
      ok: false,
      error: { code: 'INVALID_PREFIX' },
    });
  });

  it('menolak NDC yang bukan 08XY', () => {
    for (const v of ['0212345678', '0801234567890', '07123456789', '12345678901']) {
      expect(normalizePhone(v)).toMatchObject({ ok: false, error: { code: 'INVALID_PREFIX' } });
    }
  });

  it('pesan mengikuti locale', () => {
    const id = normalizePhone('0812');
    const en = normalizePhone('0812', { locale: 'en' });
    expect(id.ok || id.error.message).toContain('diterima 4 digit');
    expect(en.ok || en.error.message).toContain('received 4');
  });

  it('tidak menolak prefix yang belum dikenal', () => {
    expect(normalizePhone('082012345678').ok).toBe(true);
  });
});

describe('detectOperator', () => {
  it.each([
    ['081234567890', 'telkomsel', 'Telkomsel', undefined],
    ['+6285712345678', 'indosat', 'Indosat Ooredoo Hutchison', undefined],
    ['089612345678', 'indosat', 'Indosat Ooredoo Hutchison', 'Tri'],
    ['081712345678', 'xlsmart', 'XLSmart', undefined],
    ['083812345678', 'xlsmart', 'XLSmart', 'Axis'],
    ['088112345678', 'xlsmart', 'XLSmart', 'Smartfren'],
  ])('%s', (input, operator, operatorName, brand) => {
    const info = expectOk(detectOperator(input));
    expect(info).toEqual(brand ? { operator, operatorName, brand } : { operator, operatorName });
  });

  it('prefix tidak dikenal menghasilkan null, bukan error', () => {
    expect(detectOperator('082012345678')).toEqual({ ok: true, value: null });
  });

  it('meneruskan error nomor tidak valid', () => {
    expect(detectOperator('abc')).toMatchObject({ ok: false, error: { code: 'INVALID_FORMAT' } });
    expect(detectOperator(1, { locale: 'en' })).toMatchObject({
      ok: false,
      error: { code: 'INVALID_TYPE', message: 'Phone number must be a string.' },
    });
  });
});

describe('formatPhone', () => {
  it('default nasional', () => {
    expect(formatPhone('+6281234567890')).toEqual({ ok: true, value: '0812-3456-7890' });
  });

  it('internasional dan e164', () => {
    expect(formatPhone('081234567890', { style: 'international' })).toEqual({
      ok: true,
      value: '+62 812-3456-7890',
    });
    expect(formatPhone('0812-3456-7890', { style: 'e164' })).toEqual({
      ok: true,
      value: '+6281234567890',
    });
  });

  it('nomor pendek tidak menghasilkan grup kosong', () => {
    expect(formatPhone('0812345678')).toEqual({ ok: true, value: '0812-3456-78' });
    expect(formatPhone('0812345678', { style: 'international' })).toEqual({
      ok: true,
      value: '+62 812-3456-78',
    });
  });

  it('meneruskan error', () => {
    expect(formatPhone('0')).toMatchObject({ ok: false, error: { code: 'INVALID_LENGTH' } });
  });
});
