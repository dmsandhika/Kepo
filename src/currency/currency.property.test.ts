import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { abbreviateRupiah, formatRupiah, parseRupiah, terbilang } from './index.js';

const safeInt = fc.integer({ min: -Number.MAX_SAFE_INTEGER, max: Number.MAX_SAFE_INTEGER });

// Pembaca kata Indonesia -> angka, hanya untuk menguji `terbilang` bolak-balik.
const DIGIT: Record<string, number> = {
  satu: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
};
const SCALE: Record<string, number> = { ribu: 1e3, juta: 1e6, miliar: 1e9, triliun: 1e12 };

function wordsToNumber(words: string): number {
  if (words === 'nol') return 0;
  let total = 0;
  let current = 0;
  let last = 0;
  for (const w of words.split(' ')) {
    if (w in DIGIT) {
      last = DIGIT[w] as number;
      current += last;
    } else if (w === 'sepuluh') current += 10;
    else if (w === 'sebelas') current += 11;
    else if (w === 'belas') current += 10;
    else if (w === 'puluh') current += last * 9;
    else if (w === 'ratus') current += last * 99;
    else if (w === 'seratus') current += 100;
    else if (w === 'seribu') {
      total += 1000;
    } else if (w in SCALE) {
      total += current * (SCALE[w] as number);
      current = 0;
    } else throw new Error(`kata tidak dikenal: ${w}`);
  }
  return total + current;
}

describe('currency properti', () => {
  it('format lalu parse mengembalikan bilangan bulat yang sama', () => {
    fc.assert(
      fc.property(safeInt, fc.boolean(), fc.boolean(), (n, symbol, space) => {
        const f = formatRupiah(n, { symbol, space });
        if (!f.ok) throw new Error('harus valid');
        expect(parseRupiah(f.value)).toEqual({ ok: true, value: n });
      }),
    );
  });

  it('format dengan 2 desimal lalu parse mengembalikan nilai yang sama', () => {
    fc.assert(
      fc.property(fc.integer({ min: -1e12, max: 1e12 }), (cents) => {
        const f = formatRupiah(cents / 100, { decimals: 2 });
        if (!f.ok) throw new Error('harus valid');
        expect(parseRupiah(f.value)).toEqual({ ok: true, value: cents / 100 || 0 });
      }),
    );
  });

  it('hasil format hanya berisi pola Rupiah yang rapi', () => {
    fc.assert(
      fc.property(safeInt, (n) => {
        const f = formatRupiah(n);
        if (!f.ok) throw new Error('harus valid');
        expect(f.value).toMatch(/^-?Rp\d{1,3}(\.\d{3})*$/);
      }),
    );
  });

  it('bigint: format lalu parse sama untuk nilai dalam jangkauan aman', () => {
    fc.assert(
      fc.property(safeInt, (n) => {
        const f = formatRupiah(BigInt(n));
        const g = formatRupiah(n);
        expect(f).toEqual(g);
      }),
    );
  });

  it('terbilang bisa dibaca balik ke angka semula', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 999_999_999_999_999 }), (n) => {
        const t = terbilang(n);
        if (!t.ok) throw new Error('harus valid');
        expect(wordsToNumber(t.value)).toBe(n);
      }),
      { numRuns: 500 },
    );
  });

  it('singkatan mendekati nilai asli dan angkanya di bawah 1000 (kecuali T)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }), (n) => {
        const a = abbreviateRupiah(n, { maxDecimals: 3 });
        if (!a.ok) throw new Error('harus valid');
        expect(a.value).toMatch(/^Rp\d{1,3}(\.\d{3})*(,\d{1,3})?( (rb|jt|M|T))?$/);
        const back = parseRupiah(a.value);
        if (!back.ok) throw new Error('hasil singkatan harus bisa di-parse');
        expect(Math.abs(back.value - n)).toBeLessThanOrEqual(n * 0.001 + 1);
        if (!a.value.endsWith(' T')) {
          expect(Number(a.value.replace(/[^\d,]/g, '').replace(',', '.'))).toBeLessThan(1000);
        }
      }),
    );
  });

  it('tidak pernah melempar untuk input apa pun', () => {
    fc.assert(
      fc.property(fc.anything(), (v) => {
        for (const r of [formatRupiah(v), abbreviateRupiah(v), parseRupiah(v), terbilang(v)]) {
          expect(typeof r.ok).toBe('boolean');
        }
      }),
    );
  });

  it('parseRupiah tidak melempar untuk string acak', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 40 }), (s) => {
        expect(typeof parseRupiah(s).ok).toBe('boolean');
      }),
    );
  });
});
