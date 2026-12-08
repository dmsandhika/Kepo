import { describe, expect, it } from 'vitest';
import { PROVINCE_CODES } from '../nik/provinces.js';
import { SOURCE } from './data/core.js';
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

const value = <T>(r: { ok: boolean; value?: T; error?: { code: string } }) => {
  expect(r.ok, JSON.stringify(r)).toBe(true);
  return r.value as T;
};
const code = (r: { ok: boolean; error?: { code: string } }) => (r.ok ? 'ok' : r.error?.code);

describe('provinsi, kab/kota, kecamatan', () => {
  it('daftar provinsi sama dengan kode provinsi yang divalidasi modul nik', () => {
    const codes = listProvinces().map((p) => p.code);
    expect(new Set(codes)).toEqual(PROVINCE_CODES);
    expect([...codes].sort()).toEqual(codes);
  });

  it('getProvince / getRegency / getDistrict', () => {
    expect(value(getProvince('32'))).toEqual({ code: '32', name: 'Jawa Barat' });
    expect(value(getRegency('3204'))).toEqual({
      code: '3204',
      name: 'Kabupaten Bandung',
      type: 'kabupaten',
      provinceCode: '32',
    });
    expect(value(getRegency('31.74'))).toMatchObject({
      name: 'Kota Administrasi Jakarta Selatan',
      type: 'kota',
    });
    expect(value(getDistrict('32.04.11'))).toEqual({
      code: '320411',
      name: 'Katapang',
      regencyCode: '3204',
      provinceCode: '32',
    });
  });

  it('get*: kode yang rapi tapi tidak dikenal menghasilkan null, bukan error', () => {
    expect(value(getProvince('99'))).toBeNull();
    expect(value(getRegency('9101'))).toBeNull(); // Merauke lama, sekarang 93.01
    expect(value(getRegency('9301'))).toMatchObject({ name: 'Kabupaten Merauke' });
    expect(value(getDistrict('999999'))).toBeNull();
  });

  it('daftar anak', () => {
    const regencies = value(listRegencies('32'));
    expect(regencies.length).toBeGreaterThan(20);
    expect(regencies.every((r) => r.provinceCode === '32')).toBe(true);
    const districts = value(listDistricts('3204'));
    expect(districts.map((d) => d.code)).toContain('320411');
    // induk tak dikenal: daftar kosong (bukan null, bukan error), siap dipakai untuk dropdown
    expect(value(listRegencies('99'))).toEqual([]);
    expect(value(listDistricts('9999'))).toEqual([]);
  });

  it('hasil tidak bisa diubah dari luar', () => {
    const province = value(getProvince('32')) as { name: string };
    expect(() => {
      province.name = 'x';
    }).toThrow();
    expect(Object.isFrozen(listProvinces())).toBe(true);
  });

  it('jumlah wilayah masuk akal dan tiap kecamatan punya induk', () => {
    expect(SOURCE.provinces).toBe(38);
    expect(SOURCE.regencies).toBeGreaterThan(500);
    expect(SOURCE.districts).toBeGreaterThan(7000);
    let regencies = 0;
    let districts = 0;
    for (const province of listProvinces()) {
      for (const regency of value(listRegencies(province.code))) {
        regencies++;
        for (const district of value(listDistricts(regency.code))) {
          districts++;
          expect(district.regencyCode).toBe(regency.code);
        }
      }
    }
    expect(regencies).toBe(SOURCE.regencies);
    expect(districts).toBe(SOURCE.districts);
  });

  it('menolak kode yang salah bentuk', () => {
    expect(code(getProvince(32))).toBe('INVALID_TYPE');
    expect(code(getProvince('3'))).toBe('INVALID_FORMAT');
    expect(code(getProvince('3a'))).toBe('INVALID_FORMAT');
    expect(code(getRegency('32'))).toBe('INVALID_FORMAT');
    expect(code(getDistrict('3204'))).toBe('INVALID_FORMAT');
    expect(code(listRegencies('3204'))).toBe('INVALID_FORMAT');
    expect(code(listDistricts('32'))).toBe('INVALID_FORMAT');
  });

  it('pesan mengikuti locale', () => {
    const id = getProvince('3');
    const en = getProvince('3', { locale: 'en' });
    expect(id.ok || id.error.message).toContain('Kode provinsi harus 2 digit');
    expect(en.ok || en.error.message).toContain('The province code must be 2 digits');
    const type = getProvince(1, { locale: 'en' });
    expect(type.ok || type.error.message).toBe('Code must be a string.');
  });
});

describe('lookupNik', () => {
  it('dari NIK 16 digit', () => {
    const path = value(lookupNik('3204110609970001'));
    expect(path.province?.name).toBe('Jawa Barat');
    expect(path.regency?.name).toBe('Kabupaten Bandung');
    expect(path.district?.name).toBe('Katapang');
  });

  it('dari kode 6 digit dan NIK berpemisah', () => {
    expect(value(lookupNik('320411')).district?.code).toBe('320411');
    expect(value(lookupNik('3204 1106 0997 0001')).district?.code).toBe('320411');
    expect(value(lookupNik('32.04.11')).district?.code).toBe('320411');
  });

  it('kode lama yang sudah tidak ada menghasilkan null per level', () => {
    // 9101: kab. Merauke sebelum pemekaran Papua 2022 (provinsi Papua masih ada).
    const path = value(lookupNik('9101011234567890'));
    expect(path.province?.name).toBe('Papua');
    expect(path.regency).toBeNull();
    expect(path.district).toBeNull();
    expect(value(lookupNik('9999991234567890'))).toEqual({
      province: null,
      regency: null,
      district: null,
    });
  });

  it('menolak input tidak sah', () => {
    expect(code(lookupNik(1))).toBe('INVALID_TYPE');
    expect(code(lookupNik('32041a'))).toBe('INVALID_FORMAT');
    expect(code(lookupNik('3204'))).toBe('INVALID_LENGTH');
    expect(code(lookupNik('32041106099700'))).toBe('INVALID_LENGTH');
    const en = lookupNik('3204', { locale: 'en' });
    expect(en.ok || en.error.message).toContain('16-digit NIK or a 6-digit region code');
  });
});

describe('desa/kelurahan', () => {
  it('getVillage dengan kode berpemisah atau tidak', async () => {
    const expected = {
      code: '3201011001',
      name: 'Pondok Rajeg',
      districtCode: '320101',
      regencyCode: '3201',
      provinceCode: '32',
      postalCode: '16914',
    };
    expect(value(await getVillage('3201011001'))).toEqual(expected);
    expect(value(await getVillage('32.01.01.1001'))).toEqual(expected);
  });

  it('listVillages memuat desa satu kecamatan', async () => {
    const villages = value(await listVillages('320101'));
    expect(villages.length).toBeGreaterThan(5);
    expect(villages.every((v) => v.districtCode === '320101')).toBe(true);
    expect(villages.map((v) => v.name)).toContain('Pondok Rajeg');
  });

  it('kode yang rapi tapi tidak dikenal: getVillage null, listVillages kosong', async () => {
    expect(value(await getVillage('9999999999'))).toBeNull();
    expect(value(await getVillage('3201019999'))).toBeNull();
    expect(value(await listVillages('999999'))).toEqual([]);
    expect(value(await listVillages('910101'))).toEqual([]); // kecamatan lama tidak ada
  });

  it('menolak kode yang salah bentuk', async () => {
    expect(code(await getVillage(1))).toBe('INVALID_TYPE');
    expect(code(await getVillage('3201011'))).toBe('INVALID_FORMAT');
    expect(code(await listVillages('3201'))).toBe('INVALID_FORMAT');
    const en = await getVillage('x', { locale: 'en' });
    expect(en.ok || en.error.message).toContain('village code must be 10 digits');
  });

  it('seluruh desa konsisten dengan wilayah di atasnya dan jumlahnya sama dengan sumber', async () => {
    let total = 0;
    let withoutPostal = 0;
    for (const province of listProvinces()) {
      for (const regency of value(listRegencies(province.code))) {
        for (const district of value(listDistricts(regency.code))) {
          for (const village of value(await listVillages(district.code))) {
            total++;
            if (village.postalCode === null) withoutPostal++;
            else expect(village.postalCode).toMatch(/^\d{5}$/);
            expect(village.code).toMatch(/^\d{10}$/);
            expect(village.code.startsWith(district.code)).toBe(true);
          }
        }
      }
    }
    expect(total).toBe(SOURCE.villages);
    expect(withoutPostal).toBe(0);
  }, 30_000);
});

describe('findByPostalCode', () => {
  it('mengembalikan jalur lengkap kecamatan yang memuat kode pos', async () => {
    const found = value(await findByPostalCode('16914')) ?? [];
    expect(found.some((f) => f.district.code === '320101')).toBe(true);
    const first = found[0];
    expect(first?.province.name).toBeTruthy();
    expect(first?.district.provinceCode).toBe(first?.province.code);
  });

  it('kode pos yang tidak dikenal menghasilkan daftar kosong', async () => {
    expect(value(await findByPostalCode('00000'))).toEqual([]);
  });

  it('konsisten dengan data desa', async () => {
    const village = value(await getVillage('3204112001'));
    if (!village?.postalCode) throw new Error('data contoh harus punya kode pos');
    const found = value(await findByPostalCode(village.postalCode)) ?? [];
    expect(found.some((f) => f.district.code === village.districtCode)).toBe(true);
  });

  it('menolak input tidak sah', async () => {
    expect(code(await findByPostalCode(16914))).toBe('INVALID_TYPE');
    expect(code(await findByPostalCode('1691'))).toBe('INVALID_FORMAT');
    expect(code(await findByPostalCode('1691a'))).toBe('INVALID_FORMAT');
    const en = await findByPostalCode('1', { locale: 'en' });
    expect(en.ok || en.error.message).toBe('A postal code must be 5 digits.');
  });
});
