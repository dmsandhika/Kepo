import { describe, expect, it } from 'vitest';
import { maskNik, parseNik, validateNik } from './index.js';

const NOW = new Date('2026-12-07T00:00:00Z');

describe('validateNik', () => {
  it('mem-parse NIK laki-laki yang valid', () => {
    expect(validateNik('3204110609970001', { now: NOW })).toEqual({
      ok: true,
      value: {
        nik: '3204110609970001',
        provinceCode: '32',
        regencyCode: '3204',
        districtCode: '320411',
        birthDate: '1997-09-06',
        gender: 'male',
        serial: '0001',
      },
    });
  });

  it('tanggal +40 berarti perempuan', () => {
    const r = validateNik('3204114609970001', { now: NOW });
    expect(r.ok && r.value.gender).toBe('female');
    expect(r.ok && r.value.birthDate).toBe('1997-09-06');
  });

  it('tahun 2 digit: <= tahun berjalan jadi 2000-an, sisanya 1900-an', () => {
    const a = validateNik('3204110609050001', { now: NOW });
    const b = validateNik('3204110609270001', { now: NOW });
    expect(a.ok && a.value.birthDate).toBe('2005-09-06');
    expect(b.ok && b.value.birthDate).toBe('1927-09-06');
  });

  it('menolak non-string', () => {
    for (const v of [undefined, null, 3204110609970001, {}]) {
      const r = validateNik(v);
      expect(!r.ok && r.error.code).toBe('INVALID_TYPE');
    }
  });

  it('menolak karakter non-digit', () => {
    const r = validateNik('32041106099700AB');
    expect(!r.ok && r.error.code).toBe('INVALID_FORMAT');
  });

  it('menolak panjang selain 16', () => {
    for (const v of ['', '3204', '32041106099700011']) {
      const r = validateNik(v);
      expect(!r.ok && r.error.code).toBe('INVALID_LENGTH');
    }
  });

  it('menolak kode provinsi tidak dikenal', () => {
    const r = validateNik('9904110609970001', { now: NOW });
    expect(!r.ok && r.error.code).toBe('UNKNOWN_REGION');
  });

  it('menolak tanggal tidak valid', () => {
    for (const v of [
      '3204113102970001',
      '3204110009970001',
      '3204110613970001',
      '3204117109970001',
    ]) {
      const r = validateNik(v, { now: NOW });
      expect(!r.ok && r.error.code).toBe('INVALID_DATE');
    }
  });

  it('menerima 29 Februari hanya di tahun kabisat', () => {
    expect(validateNik('3204112902960001', { now: NOW }).ok).toBe(true);
    const r = validateNik('3204112902970001', { now: NOW });
    expect(!r.ok && r.error.code).toBe('INVALID_DATE');
  });

  it('menolak tanggal lahir di masa depan', () => {
    const r = validateNik('3204111212260001', { now: NOW });
    expect(!r.ok && r.error.code).toBe('INVALID_DATE');
  });

  it('menolak nomor urut 0000', () => {
    const r = validateNik('3204110609970000', { now: NOW });
    expect(!r.ok && r.error.code).toBe('INVALID_FORMAT');
  });

  it('pesan error mengikuti locale', () => {
    const id = validateNik('3204', { locale: 'id' });
    const en = validateNik('3204', { locale: 'en' });
    expect(!id.ok && id.error.message).toBe('Panjang tidak sesuai.');
    expect(!en.ok && en.error.message).toBe('Invalid length.');
  });

  it('memakai waktu sekarang jika `now` tidak diberikan', () => {
    expect(validateNik('3204110609970001').ok).toBe(true);
  });
});

describe('parseNik', () => {
  it('menerima NIK dengan spasi, titik, atau strip', () => {
    for (const v of ['3204 1106 0997 0001', '3204.1106.0997.0001', '3204-1106-0997-0001']) {
      const r = parseNik(v, { now: NOW });
      expect(r.ok && r.value.nik).toBe('3204110609970001');
    }
  });

  it('meneruskan error untuk input non-string', () => {
    const r = parseNik(123);
    expect(!r.ok && r.error.code).toBe('INVALID_TYPE');
  });
});

describe('maskNik', () => {
  it('menyamarkan bagian tengah', () => {
    expect(maskNik('3204110609970001')).toBe('3204********0001');
  });

  it('mendukung opsi kustom', () => {
    expect(maskNik('3204110609970001', { visibleStart: 2, visibleEnd: 2, maskChar: 'x' })).toBe(
      '32xxxxxxxxxxxx01',
    );
  });

  it('menyamarkan semua jika terlalu pendek', () => {
    expect(maskNik('12345678')).toBe('********');
  });
});
