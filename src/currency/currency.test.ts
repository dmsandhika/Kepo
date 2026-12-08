import { describe, expect, it } from 'vitest';
import { abbreviateRupiah, formatRupiah, parseRupiah, terbilang } from './index.js';

const value = <T>(r: { ok: boolean; value?: T }) => {
  expect(r.ok).toBe(true);
  return r.value as T;
};
const code = (r: { ok: boolean; error?: { code: string } }) => (r.ok ? 'ok' : r.error?.code);

describe('formatRupiah', () => {
  it.each([
    [0, 'Rp0'],
    [999, 'Rp999'],
    [1000, 'Rp1.000'],
    [1250000, 'Rp1.250.000'],
    [-1250000, '-Rp1.250.000'],
    [1234567890123, 'Rp1.234.567.890.123'],
  ])('%s -> %s', (input, expected) => {
    expect(formatRupiah(input)).toEqual({ ok: true, value: expected });
  });

  it('opsi symbol dan space', () => {
    expect(value(formatRupiah(1250000, { space: true }))).toBe('Rp 1.250.000');
    expect(value(formatRupiah(1250000, { symbol: false }))).toBe('1.250.000');
    expect(value(formatRupiah(-5000, { space: true }))).toBe('-Rp 5.000');
  });

  it('desimal: dibulatkan hanya kalau jumlah digit disebut angka', () => {
    expect(value(formatRupiah(1250000.5, { decimals: 2 }))).toBe('Rp1.250.000,50');
    expect(value(formatRupiah(1250000.5, { decimals: 0 }))).toBe('Rp1.250.001');
    expect(value(formatRupiah(0.4, { decimals: 0 }))).toBe('Rp0');
    expect(value(formatRupiah(-0.4, { decimals: 0 }))).toBe('Rp0');
    expect(value(formatRupiah(7, { decimals: 2 }))).toBe('Rp7,00');
  });

  it("default 'auto': bulat tanpa desimal, selain itu seperlunya (minimal 2 digit)", () => {
    expect(value(formatRupiah(1250000))).toBe('Rp1.250.000');
    expect(value(formatRupiah(5n))).toBe('Rp5');
    expect(value(formatRupiah(1250000.5))).toBe('Rp1.250.000,50');
    expect(value(formatRupiah(0.4))).toBe('Rp0,40');
    expect(value(formatRupiah(-0.4))).toBe('-Rp0,40');
    expect(value(formatRupiah(0.125))).toBe('Rp0,125');
    expect(value(formatRupiah(1e-7))).toBe('Rp0,0000001');
    // sisa biner floating point tidak ikut: 0,1 + 0,2 = 0,30000000000000004
    expect(value(formatRupiah(0.1 + 0.2))).toBe('Rp0,30');
    expect(value(formatRupiah(1250000.5, { decimals: 'auto' }))).toBe('Rp1.250.000,50');
  });

  it('round-trip dengan parseRupiah tidak kehilangan desimal secara default', () => {
    for (const text of ['Rp1.250.000,50', 'Rp0,40', 'Rp12,345']) {
      expect(value(formatRupiah(value(parseRupiah(text))))).toBe(text);
    }
  });

  it('decimals dibatasi 0 sampai 10', () => {
    expect(value(formatRupiah(1, { decimals: -3 }))).toBe('Rp1');
    expect(value(formatRupiah(1, { decimals: 99 }))).toBe('Rp1,0000000000');
    expect(value(formatRupiah(1, { decimals: Number.NaN }))).toBe('Rp1');
  });

  it('bigint tidak kehilangan presisi', () => {
    expect(value(formatRupiah(12345678901234567890n))).toBe('Rp12.345.678.901.234.567.890');
    expect(value(formatRupiah(-5n, { decimals: 2 }))).toBe('-Rp5,00');
  });

  it('angka sangat kecil dengan decimals tetap bisa diformat', () => {
    expect(value(formatRupiah(1e-7, { decimals: 2 }))).toBe('Rp0,00');
  });

  it('menolak input tidak sah', () => {
    expect(code(formatRupiah('1000'))).toBe('INVALID_TYPE');
    expect(code(formatRupiah(null))).toBe('INVALID_TYPE');
    expect(code(formatRupiah(Number.NaN))).toBe('INVALID_NUMBER');
    expect(code(formatRupiah(Number.POSITIVE_INFINITY))).toBe('INVALID_NUMBER');
    expect(code(formatRupiah(2 ** 53))).toBe('OUT_OF_RANGE');
  });

  it('pesan mengikuti locale', () => {
    const en = formatRupiah('x', { locale: 'en' });
    expect(en.ok || en.error.message).toBe('Amount must be a number or a bigint.');
  });
});

describe('abbreviateRupiah', () => {
  it.each([
    [0, 'Rp0'],
    [500, 'Rp500'],
    [1000, 'Rp1 rb'],
    [1500, 'Rp1,5 rb'],
    [12345, 'Rp12,3 rb'],
    [1200000, 'Rp1,2 jt'],
    [1250000, 'Rp1,3 jt'],
    [2000000, 'Rp2 jt'],
    [3500000000, 'Rp3,5 M'],
    [2000000000000, 'Rp2 T'],
    [1500000000000000, 'Rp1.500 T'],
    [-1500000, '-Rp1,5 jt'],
  ])('%s -> %s', (input, expected) => {
    expect(abbreviateRupiah(input)).toEqual({ ok: true, value: expected });
  });

  it('memilih satuan setelah pembulatan', () => {
    expect(value(abbreviateRupiah(999960))).toBe('Rp1 jt');
    expect(value(abbreviateRupiah(999.96))).toBe('Rp1 rb');
    expect(value(abbreviateRupiah(999960000))).toBe('Rp1 M');
  });

  it('opsi maxDecimals, symbol, space', () => {
    expect(value(abbreviateRupiah(1250000, { maxDecimals: 2 }))).toBe('Rp1,25 jt');
    expect(value(abbreviateRupiah(1250000, { maxDecimals: 0 }))).toBe('Rp1 jt');
    expect(value(abbreviateRupiah(1500000, { symbol: false }))).toBe('1,5 jt');
    expect(value(abbreviateRupiah(1500000, { space: true }))).toBe('Rp 1,5 jt');
    expect(value(abbreviateRupiah(1500, { maxDecimals: 99 }))).toBe('Rp1,5 rb');
  });

  it('pecahan kecil yang dibulatkan ke nol tidak bertanda minus', () => {
    expect(value(abbreviateRupiah(-0.04))).toBe('Rp0');
  });

  it('mendukung bigint dalam jangkauan aman', () => {
    expect(value(abbreviateRupiah(2000000n))).toBe('Rp2 jt');
  });

  it('menolak input tidak sah', () => {
    expect(code(abbreviateRupiah('1'))).toBe('INVALID_TYPE');
    expect(code(abbreviateRupiah(Number.NaN))).toBe('INVALID_NUMBER');
    expect(code(abbreviateRupiah(2 ** 53))).toBe('OUT_OF_RANGE');
    expect(code(abbreviateRupiah(2n ** 60n))).toBe('OUT_OF_RANGE');
  });
});

describe('parseRupiah', () => {
  it.each([
    ['Rp1.250.000', 1250000],
    ['Rp 1.250.000', 1250000],
    ['Rp. 1.250.000', 1250000],
    ['rp.5.000', 5000],
    ['IDR 5.000', 5000],
    ['1.250.000', 1250000],
    ['1250000', 1250000],
    ['  Rp 1.000  ', 1000],
    ['Rp1.250.000,50', 1250000.5],
    ['Rp1.250.000,-', 1250000],
    ['Rp1.250.000,--', 1250000],
    ['1,25', 1.25],
    ['Rp0', 0],
    ['-Rp1.000', -1000],
    ['Rp-1.000', -1000],
    ['-1.000', -1000],
  ])('%s -> %s', (input, expected) => {
    expect(parseRupiah(input)).toEqual({ ok: true, value: expected });
  });

  it.each([
    ['1,2 jt', 1200000],
    ['1,2jt', 1200000],
    ['1,5 juta', 1500000],
    ['2 rb', 2000],
    ['2 ribu', 2000],
    ['3 miliar', 3e9],
    ['3 milyar', 3e9],
    ['2,5 M', 2.5e9],
    ['1 T', 1e12],
    ['1 triliun', 1e12],
    ['1,15 jt', 1150000],
    ['0,5 jt', 500000],
    ['1.250 jt', 1.25e9],
    ['Rp1,5 jt', 1500000],
    ['-1,5 jt', -1500000],
  ])('satuan: %s -> %s', (input, expected) => {
    expect(parseRupiah(input)).toEqual({ ok: true, value: expected });
  });

  it('nol negatif menjadi 0', () => {
    expect(Object.is(value(parseRupiah('-0')), 0)).toBe(true);
  });

  it.each([
    '',
    'abc',
    'Rp',
    '1.25',
    '1.2.3',
    '1.000.00',
    '1,250,000.50',
    '--5',
    '-Rp-5',
    '1,2 xx',
    '1 jt rb',
    'Rp 1.000 rupiah',
  ])('menolak %j', (input) => {
    expect(code(parseRupiah(input))).toBe('INVALID_FORMAT');
  });

  it('batas jangkauan', () => {
    expect(value(parseRupiah('9.007.199.254.740.991'))).toBe(Number.MAX_SAFE_INTEGER);
    expect(code(parseRupiah('9.007.199.254.740.992'))).toBe('OUT_OF_RANGE');
    expect(code(parseRupiah('10.000 T'))).toBe('OUT_OF_RANGE');
    expect(code(parseRupiah('9007199254740993,5'))).toBe('OUT_OF_RANGE');
    expect(code(parseRupiah('1,000000000000000000000001'))).toBe('OUT_OF_RANGE');
  });

  it('menolak non-string dan mengikuti locale', () => {
    expect(code(parseRupiah(1000))).toBe('INVALID_TYPE');
    const en = parseRupiah('abc', { locale: 'en' });
    expect(en.ok || en.error.message).toContain('Unrecognized Rupiah format');
  });
});

describe('terbilang', () => {
  it.each([
    [0, 'nol'],
    [1, 'satu'],
    [10, 'sepuluh'],
    [11, 'sebelas'],
    [12, 'dua belas'],
    [19, 'sembilan belas'],
    [20, 'dua puluh'],
    [21, 'dua puluh satu'],
    [100, 'seratus'],
    [101, 'seratus satu'],
    [110, 'seratus sepuluh'],
    [111, 'seratus sebelas'],
    [200, 'dua ratus'],
    [999, 'sembilan ratus sembilan puluh sembilan'],
    [1000, 'seribu'],
    [1001, 'seribu satu'],
    [1100, 'seribu seratus'],
    [2000, 'dua ribu'],
    [11000, 'sebelas ribu'],
    [100000, 'seratus ribu'],
    [101000, 'seratus satu ribu'],
    [1000000, 'satu juta'],
    [1001000, 'satu juta seribu'],
    [1250000, 'satu juta dua ratus lima puluh ribu'],
    [1000000000, 'satu miliar'],
    [1000000000000, 'satu triliun'],
    [
      999999999999999,
      'sembilan ratus sembilan puluh sembilan triliun sembilan ratus sembilan puluh sembilan miliar sembilan ratus sembilan puluh sembilan juta sembilan ratus sembilan puluh sembilan ribu sembilan ratus sembilan puluh sembilan',
    ],
  ])('%s -> %s', (input, expected) => {
    expect(terbilang(input)).toEqual({ ok: true, value: expected });
  });

  it('desimal dibaca digit per digit', () => {
    expect(value(terbilang(12.5))).toBe('dua belas koma lima');
    expect(value(terbilang(0.05))).toBe('nol koma nol lima');
    expect(value(terbilang(0.5))).toBe('nol koma lima');
    expect(value(terbilang(1.0))).toBe('satu');
  });

  it('negatif dan kata rupiah', () => {
    expect(value(terbilang(-3))).toBe('minus tiga');
    expect(value(terbilang(1500, { rupiah: true }))).toBe('seribu lima ratus rupiah');
    expect(value(terbilang(-0))).toBe('nol');
  });

  it('bigint', () => {
    expect(value(terbilang(5n))).toBe('lima');
    expect(value(terbilang(1250000n))).toBe('satu juta dua ratus lima puluh ribu');
  });

  it('menolak input tidak sah atau di luar jangkauan', () => {
    expect(code(terbilang('5'))).toBe('INVALID_TYPE');
    expect(code(terbilang(Number.NaN))).toBe('INVALID_NUMBER');
    expect(code(terbilang(1e15))).toBe('OUT_OF_RANGE');
    expect(code(terbilang(10n ** 15n))).toBe('OUT_OF_RANGE');
    expect(code(terbilang(1e-7))).toBe('OUT_OF_RANGE');
  });

  it('pesan mengikuti locale', () => {
    const en = terbilang(1e15, { locale: 'en' });
    expect(en.ok || en.error.message).toContain('below 10^15');
  });
});
