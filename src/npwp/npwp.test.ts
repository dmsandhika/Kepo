import { describe, expect, it } from 'vitest';
import { formatNpwp, toNpwp16, validateNpwp } from './index.js';

const NOW = new Date('2026-12-08T00:00:00Z');

// Nomor contoh dari dokumentasi python-stdnum (lolos Luhn).
const LEGACY = '013121660091000';

describe('validateNpwp', () => {
  it.each([
    LEGACY,
    '01.312.166.0-091.000',
    '01 312 166 0 091 000',
    `0${LEGACY}`,
    '0013.1216.6009.1000',
    `0-${LEGACY}`,
  ])('menerima %s sebagai bentuk lama', (input) => {
    expect(validateNpwp(input)).toEqual({
      ok: true,
      value: {
        kind: 'legacy',
        npwp15: LEGACY,
        npwp16: `0${LEGACY}`,
        entityType: '01',
        registration: '312166',
        checkDigit: '0',
        kppCode: '091',
        branchCode: '000',
        isBranch: false,
      },
    });
  });

  it('mengenali cabang dari kode status', () => {
    const r = validateNpwp('013121660091002');
    expect(r.ok && r.value.kind === 'legacy' && r.value.isBranch).toBe(true);
    expect(r.ok && r.value.kind === 'legacy' && r.value.branchCode).toBe('002');
  });

  it('16 digit tidak berawalan 0 dibaca sebagai NIK', () => {
    const r = validateNpwp('3204 1106 0997 0001', { now: NOW });
    expect(r.ok).toBe(true);
    if (r.ok && r.value.kind === 'nik') {
      expect(r.value.npwp16).toBe('3204110609970001');
      expect(r.value.nik.birthDate).toBe('1997-09-06');
    } else {
      throw new Error('harus NIK');
    }
  });

  it('meneruskan error NIK untuk 16 digit non-0 yang tidak sah', () => {
    expect(validateNpwp('9904110609970001', { now: NOW })).toMatchObject({
      ok: false,
      error: { code: 'UNKNOWN_REGION' },
    });
    expect(validateNpwp('3204113102970001', { now: NOW })).toMatchObject({
      ok: false,
      error: { code: 'INVALID_DATE' },
    });
  });

  it('menolak non-string', () => {
    for (const v of [undefined, null, 13121660091000, {}, []]) {
      expect(validateNpwp(v)).toMatchObject({ ok: false, error: { code: 'INVALID_TYPE' } });
    }
  });

  it('menolak karakter tidak sah', () => {
    for (const v of ['01.312.166.0-091.00O', '+013121660091000', '01312166009100a']) {
      expect(validateNpwp(v)).toMatchObject({ ok: false, error: { code: 'INVALID_FORMAT' } });
    }
  });

  it('menolak panjang selain 15 atau 16 digit', () => {
    for (const v of ['', '0131216600910', '01312166009100', '01312166009100000']) {
      expect(validateNpwp(v)).toMatchObject({ ok: false, error: { code: 'INVALID_LENGTH' } });
    }
  });

  it('pesan mengikuti locale', () => {
    const id = validateNpwp('123');
    const en = validateNpwp('123', { locale: 'en' });
    expect(id.ok || id.error.message).toBe('NPWP harus 15 atau 16 digit, tetapi diterima 3 digit.');
    expect(en.ok || en.error.message).toBe('NPWP must be 15 or 16 digits, but received 3.');
  });

  it('digit pengaman tidak diperiksa secara default', () => {
    expect(validateNpwp('013121669091000').ok).toBe(true);
  });

  describe('checkDigit: true', () => {
    it('menerima nomor yang lolos Luhn', () => {
      expect(validateNpwp(LEGACY, { checkDigit: true }).ok).toBe(true);
      expect(validateNpwp('016090524017000', { checkDigit: true }).ok).toBe(true);
      expect(validateNpwp(`0${LEGACY}`, { checkDigit: true }).ok).toBe(true);
    });

    it('menolak digit pengaman yang salah', () => {
      for (const v of ['013121661091000', '0013121661091000']) {
        expect(validateNpwp(v, { checkDigit: true })).toMatchObject({
          ok: false,
          error: { code: 'INVALID_CHECKSUM' },
        });
      }
      const en = validateNpwp('013121661091000', { checkDigit: true, locale: 'en' });
      expect(en.ok || en.error.message).toBe('The NPWP check digit does not match.');
    });

    it('tidak berlaku untuk NIK', () => {
      expect(validateNpwp('3204110609970001', { checkDigit: true, now: NOW }).ok).toBe(true);
    });
  });
});

describe('toNpwp16', () => {
  it('menambah 0 di depan 15 digit', () => {
    expect(toNpwp16('01.312.166.0-091.000')).toEqual({ ok: true, value: `0${LEGACY}` });
  });

  it('16 digit dikembalikan apa adanya (tanpa pemisah)', () => {
    expect(toNpwp16(`0${LEGACY}`)).toEqual({ ok: true, value: `0${LEGACY}` });
    expect(toNpwp16('3204 1106 0997 0001', { now: NOW })).toEqual({
      ok: true,
      value: '3204110609970001',
    });
  });

  it('meneruskan error', () => {
    expect(toNpwp16('12')).toMatchObject({ ok: false, error: { code: 'INVALID_LENGTH' } });
  });
});

describe('formatNpwp', () => {
  it('dotted (default) untuk bentuk lama dari 15 maupun 16 digit', () => {
    expect(formatNpwp(LEGACY)).toEqual({ ok: true, value: '01.312.166.0-091.000' });
    expect(formatNpwp(`0${LEGACY}`)).toEqual({ ok: true, value: '01.312.166.0-091.000' });
  });

  it('plain menghasilkan 16 digit tanpa pemisah', () => {
    expect(formatNpwp('01.312.166.0-091.000', { style: 'plain' })).toEqual({
      ok: true,
      value: `0${LEGACY}`,
    });
  });

  it('NIK selalu 16 digit polos', () => {
    expect(formatNpwp('3204 1106 0997 0001', { now: NOW })).toEqual({
      ok: true,
      value: '3204110609970001',
    });
  });

  it('meneruskan error dan opsi checkDigit', () => {
    expect(formatNpwp('abc')).toMatchObject({ ok: false, error: { code: 'INVALID_FORMAT' } });
    expect(formatNpwp('013121661091000', { checkDigit: true })).toMatchObject({
      ok: false,
      error: { code: 'INVALID_CHECKSUM' },
    });
  });
});
