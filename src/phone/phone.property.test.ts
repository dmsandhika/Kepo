import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { detectOperator, formatPhone, normalizePhone } from './index.js';
import { PREFIXES } from './prefixes.js';

const ndcs = [...PREFIXES.keys()];

const subscriber = (min: number, max: number) =>
  fc
    .array(fc.integer({ min: 0, max: 9 }), { minLength: min, maxLength: max })
    .map((d) => d.join(''));

// Nomor nasional sah: 0 + NDC + 7..11 digit pelanggan (total 11..15 > batas, jadi 7..10).
const validNational = fc
  .record({ ndc: fc.constantFrom(...ndcs), rest: subscriber(7, 10) })
  .map(({ ndc, rest }) => `0${ndc}${rest}`);

const withSeparators = (s: string) =>
  fc.array(fc.constantFrom('', ' ', '-', '.'), { minLength: 4, maxLength: 4 }).map((seps) => {
    const [a, b, c, d] = seps;
    return `${s.slice(0, 4)}${a}${s.slice(4, 8)}${b}${s.slice(8)}${c ?? ''}${d ?? ''}`.trim();
  });

describe('phone properti', () => {
  it('setiap prefix di tabel dikenali', () => {
    for (const ndc of ndcs) {
      const r = detectOperator(`0${ndc}12345678`);
      expect(r.ok && r.value).toBeTruthy();
    }
  });

  it('semua bentuk input menghasilkan hasil normalisasi yang sama', () => {
    fc.assert(
      fc.property(validNational, (national) => {
        const body = national.slice(1);
        const forms = [national, `62${body}`, `+62${body}`, `0062${body}`];
        const base = normalizePhone(national);
        expect(base.ok).toBe(true);
        for (const f of forms) expect(normalizePhone(f)).toEqual(base);
      }),
    );
  });

  it('pemisah tidak mengubah hasil', () => {
    fc.assert(
      fc.property(
        validNational.chain((n) => fc.tuple(fc.constant(n), withSeparators(n))),
        ([n, sep]) => {
          expect(normalizePhone(sep)).toEqual(normalizePhone(n));
        },
      ),
    );
  });

  it('idempoten: normalisasi hasil normalisasi tidak berubah', () => {
    fc.assert(
      fc.property(validNational, (n) => {
        const a = normalizePhone(n);
        if (!a.ok) throw new Error('harus valid');
        expect(normalizePhone(a.value.national)).toEqual(a);
        expect(normalizePhone(a.value.e164)).toEqual(a);
      }),
    );
  });

  it('format e164 sama dengan hasil normalisasi dan semua gaya bisa dibaca balik', () => {
    fc.assert(
      fc.property(
        validNational,
        fc.constantFrom('national', 'international', 'e164'),
        (n, style) => {
          const norm = normalizePhone(n);
          const f = formatPhone(n, { style });
          if (!norm.ok || !f.ok) throw new Error('harus valid');
          expect(normalizePhone(f.value)).toEqual(norm);
        },
      ),
    );
  });

  it('tidak pernah melempar untuk input apa pun', () => {
    fc.assert(
      fc.property(fc.anything(), (v) => {
        const r = normalizePhone(v);
        expect(typeof r.ok).toBe('boolean');
        expect(detectOperator(v).ok).toBe(r.ok);
        expect(formatPhone(v).ok).toBe(r.ok);
      }),
    );
  });
});
