import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  findByPostalCode,
  getDistrict,
  getProvince,
  getRegency,
  getVillage,
  listDistricts,
  listProvinces,
  listRegencies,
  listVillages,
  lookupNik,
} from './index.js';

const districts = listProvinces()
  .flatMap((p) => {
    const regencies = listRegencies(p.code);
    return regencies.ok ? (regencies.value ?? []) : [];
  })
  .flatMap((r) => {
    const found = listDistricts(r.code);
    return found.ok ? (found.value ?? []) : [];
  });

const digits = (n: number) =>
  fc.array(fc.integer({ min: 0, max: 9 }), { minLength: n, maxLength: n }).map((d) => d.join(''));
const dotted = (code: string) => code.match(/.{1,2}/g)?.join('.') ?? code;

describe('region properti', () => {
  it('kode dengan atau tanpa titik memberi hasil yang sama', () => {
    fc.assert(
      fc.property(fc.constantFrom(...districts), (district) => {
        expect(getDistrict(dotted(district.code))).toEqual(getDistrict(district.code));
        expect(getRegency(dotted(district.regencyCode))).toEqual(getRegency(district.regencyCode));
        expect(getProvince(dotted(district.provinceCode))).toEqual(
          getProvince(district.provinceCode),
        );
      }),
    );
  });

  it('lookupNik dari NIK sembarang sama dengan lookup dari 6 digit pertamanya', () => {
    fc.assert(
      fc.property(fc.constantFrom(...districts), digits(10), (district, tail) => {
        const nik = `${district.code}${tail}`;
        const result = lookupNik(nik);
        expect(result).toEqual(lookupNik(district.code));
        expect(result.ok && result.value.district).toEqual(district);
      }),
    );
  });

  it('angka acak 6 digit selalu menghasilkan jalur yang konsisten', () => {
    fc.assert(
      fc.property(digits(6), (code) => {
        const result = lookupNik(code);
        if (!result.ok) throw new Error('harus ok');
        const { province, regency, district } = result.value;
        if (district) expect(regency?.code).toBe(district.regencyCode);
        if (regency) expect(province?.code).toBe(regency.provinceCode);
      }),
    );
  });

  it('tidak pernah melempar untuk input apa pun', async () => {
    await fc.assert(
      fc.asyncProperty(fc.anything(), async (v) => {
        for (const r of [
          getProvince(v),
          getRegency(v),
          getDistrict(v),
          listRegencies(v),
          listDistricts(v),
          lookupNik(v),
          await getVillage(v),
          await listVillages(v),
          await findByPostalCode(v),
        ]) {
          expect(typeof r.ok).toBe('boolean');
        }
      }),
    );
  });
});
