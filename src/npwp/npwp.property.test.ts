import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { formatNpwp, toNpwp16, validateNpwp } from './index.js';

const NOW = new Date('2026-12-08T00:00:00Z');

const luhnSum = (digits: string) => {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum;
};

const digitsOf = (n: number) =>
  fc.array(fc.integer({ min: 0, max: 9 }), { minLength: n, maxLength: n }).map((d) => d.join(''));

// NPWP bentuk lama dengan digit pengaman yang benar.
const legacy = fc.record({ body: digitsOf(8), tail: digitsOf(6) }).map(({ body, tail }) => {
  const check = [...Array(10).keys()].find((c) => luhnSum(`${body}${c}`) % 10 === 0) as number;
  return `${body}${check}${tail}`;
});

const dotted = (n: string) =>
  `${n.slice(0, 2)}.${n.slice(2, 5)}.${n.slice(5, 8)}.${n[8]}-${n.slice(9, 12)}.${n.slice(12)}`;

describe('npwp properti', () => {
  it('15 digit, 0+15 digit, dan bentuk bertitik menghasilkan hasil sama', () => {
    fc.assert(
      fc.property(legacy, (n) => {
        const base = validateNpwp(n, { checkDigit: true });
        expect(base.ok).toBe(true);
        expect(validateNpwp(`0${n}`, { checkDigit: true })).toEqual(base);
        expect(validateNpwp(dotted(n), { checkDigit: true })).toEqual(base);
      }),
    );
  });

  it('toNpwp16 idempoten dan selalu 16 digit berawalan 0', () => {
    fc.assert(
      fc.property(legacy, (n) => {
        const a = toNpwp16(n);
        if (!a.ok) throw new Error('harus valid');
        expect(a.value).toMatch(/^0\d{15}$/);
        expect(toNpwp16(a.value)).toEqual(a);
      }),
    );
  });

  it('formatNpwp dotted dapat dibaca balik ke NPWP yang sama', () => {
    fc.assert(
      fc.property(legacy, (n) => {
        const f = formatNpwp(n);
        if (!f.ok) throw new Error('harus valid');
        expect(f.value).toBe(dotted(n));
        expect(validateNpwp(f.value)).toEqual(validateNpwp(n));
      }),
    );
  });

  it('mengubah satu digit pengaman selalu ditolak saat checkDigit aktif', () => {
    fc.assert(
      fc.property(legacy, fc.integer({ min: 1, max: 9 }), (n, delta) => {
        const wrong = (Number(n[8]) + delta) % 10;
        const bad = `${n.slice(0, 8)}${wrong}${n.slice(9)}`;
        expect(validateNpwp(bad, { checkDigit: true })).toMatchObject({
          ok: false,
          error: { code: 'INVALID_CHECKSUM' },
        });
        expect(validateNpwp(bad).ok).toBe(true);
      }),
    );
  });

  it('tidak pernah melempar untuk input apa pun', () => {
    fc.assert(
      fc.property(fc.anything(), (v) => {
        const r = validateNpwp(v, { checkDigit: true, now: NOW });
        expect(typeof r.ok).toBe('boolean');
        expect(toNpwp16(v, { now: NOW }).ok).toBe(validateNpwp(v, { now: NOW }).ok);
        expect(formatNpwp(v, { now: NOW }).ok).toBe(validateNpwp(v, { now: NOW }).ok);
      }),
    );
  });
});
