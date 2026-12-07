import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { maskNik, parseNik, validateNik } from './index.js';
import { PROVINCE_CODES } from './provinces.js';

const NOW = new Date('2026-12-07T00:00:00Z');
const provinces = [...PROVINCE_CODES];
const two = (n: number) => String(n).padStart(2, '0');
const daysInMonth = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

// Tanggal lahir yang sah dan bisa dibaca benar oleh aturan abad 2 digit (1927..hari ini).
const birthDate = fc.date({
  min: new Date('1927-01-01T00:00:00Z'),
  max: NOW,
  noInvalidDate: true,
});

const validNik = fc
  .record({
    province: fc.constantFrom(...provinces),
    area: fc.integer({ min: 0, max: 9999 }),
    date: birthDate,
    female: fc.boolean(),
    serial: fc.integer({ min: 1, max: 9999 }),
  })
  .map(({ province, area, date, female, serial }) => {
    const y = date.getUTCFullYear();
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    const nik =
      province +
      String(area).padStart(4, '0') +
      two(female ? d + 40 : d) +
      two(m) +
      two(y % 100) +
      String(serial).padStart(4, '0');
    return { nik, province, y, m, d, female, serial: String(serial).padStart(4, '0') };
  });

const digits = (len: number) =>
  fc
    .array(fc.integer({ min: 0, max: 9 }), { minLength: len, maxLength: len })
    .map((a) => a.join(''));

describe('validateNik (property-based)', () => {
  it('NIK yang disusun dari bagian-bagian sah selalu lolos dan field-nya kembali sama', () => {
    fc.assert(
      fc.property(validNik, ({ nik, province, y, m, d, female, serial }) => {
        const r = validateNik(nik, { now: NOW });
        expect(r.ok).toBe(true);
        if (!r.ok) return;
        expect(r.value.nik).toBe(nik);
        expect(r.value.provinceCode).toBe(province);
        expect(r.value.birthDate).toBe(`${y}-${two(m)}-${two(d)}`);
        expect(r.value.gender).toBe(female ? 'female' : 'male');
        expect(r.value.serial).toBe(serial);
        expect(r.value.regencyCode).toBe(nik.slice(0, 4));
        expect(r.value.districtCode).toBe(nik.slice(0, 6));
      }),
    );
  });

  it('parseNik sama dengan validateNik untuk NIK yang diberi pemisah', () => {
    fc.assert(
      fc.property(validNik, fc.constantFrom(' ', '.', '-'), ({ nik }, sep) => {
        const formatted = [nik.slice(0, 4), nik.slice(4, 8), nik.slice(8, 12), nik.slice(12)].join(
          sep,
        );
        expect(parseNik(formatted, { now: NOW })).toEqual(validateNik(nik, { now: NOW }));
      }),
    );
  });

  it('panjang selain 16 selalu INVALID_LENGTH', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 40 }).filter((s) => s.length !== 16),
        (s) => {
          const r = validateNik(s);
          expect(!r.ok && r.error.code).toBe('INVALID_LENGTH');
        },
      ),
    );
  });

  it('16 karakter dengan huruf/simbol selalu INVALID_FORMAT', () => {
    fc.assert(
      fc.property(
        digits(15),
        fc.constantFrom('a', 'Z', '-', ' ', 'x', '#'),
        fc.integer({ min: 0, max: 15 }),
        (d, bad, at) => {
          const s = d.slice(0, at) + bad + d.slice(at);
          const r = validateNik(s);
          expect(!r.ok && r.error.code).toBe('INVALID_FORMAT');
        },
      ),
    );
  });

  it('kode provinsi di luar daftar selalu UNKNOWN_REGION', () => {
    const unknown = fc
      .integer({ min: 0, max: 99 })
      .map(two)
      .filter((p) => !PROVINCE_CODES.has(p));
    fc.assert(
      fc.property(unknown, digits(14), (p, rest) => {
        const r = validateNik(p + rest, { now: NOW });
        expect(!r.ok && r.error.code).toBe('UNKNOWN_REGION');
      }),
    );
  });

  it('tanggal yang tidak ada di kalender selalu INVALID_DATE', () => {
    // hari lebih besar dari jumlah hari pada bulan itu (<= 40 agar tidak terbaca sebagai +40)
    const badDay = fc
      .record({
        year: fc.integer({ min: 1927, max: 1999 }),
        month: fc.integer({ min: 1, max: 12 }),
      })
      .chain(({ year, month }) =>
        fc
          .integer({ min: daysInMonth(year, month) + 1, max: 40 })
          .map((day) => ({ year, month, day })),
      );
    fc.assert(
      fc.property(fc.constantFrom(...provinces), digits(4), badDay, (province, area, d) => {
        const nik = `${province}${area}${two(d.day)}${two(d.month)}${two(d.year % 100)}0001`;
        const r = validateNik(nik, { now: NOW });
        expect(!r.ok && r.error.code).toBe('INVALID_DATE');
      }),
    );
  });

  it('bulan 00 atau lebih dari 12 selalu INVALID_DATE', () => {
    const badMonth = fc.oneof(fc.constant(0), fc.integer({ min: 13, max: 99 }));
    fc.assert(
      fc.property(fc.constantFrom(...provinces), digits(4), badMonth, (province, area, month) => {
        const nik = `${province}${area}01${two(month)}900001`;
        const r = validateNik(nik, { now: NOW });
        expect(!r.ok && r.error.code).toBe('INVALID_DATE');
      }),
    );
  });

  it('tidak pernah melempar error untuk input apa pun dan selalu mengembalikan kode yang dikenal', () => {
    const known = [
      'INVALID_TYPE',
      'INVALID_LENGTH',
      'INVALID_FORMAT',
      'INVALID_DATE',
      'UNKNOWN_REGION',
    ];
    fc.assert(
      fc.property(fc.anything(), (input) => {
        const r = parseNik(input, { now: NOW });
        if (!r.ok) expect(known).toContain(r.error.code);
      }),
    );
  });
});

describe('maskNik (property-based)', () => {
  it('panjang tetap, awal dan akhir utuh, tengah tersamar', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 9, maxLength: 40 }), (s) => {
        const masked = maskNik(s);
        expect(masked).toHaveLength(s.length);
        expect(masked.slice(0, 4)).toBe(s.slice(0, 4));
        expect(masked.slice(-4)).toBe(s.slice(-4));
        expect(masked.slice(4, -4)).toBe('*'.repeat(s.length - 8));
      }),
    );
  });
});
