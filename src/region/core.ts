import type { Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import { CORE } from './data/core.js';
import type { RegionErrorCode } from './messages.js';
import { REGION_MESSAGES } from './messages.js';
import type { District, Province, Regency, RegionOptions, RegionPath } from './types.js';

interface Index {
  provinces: readonly Province[];
  provinceByCode: Map<string, Province>;
  regencyByCode: Map<string, Regency>;
  districtByCode: Map<string, District>;
  regenciesByProvince: Map<string, Regency[]>;
  districtsByRegency: Map<string, District[]>;
}

let cache: Index | undefined;

/** Data dibaca dari string ringkas sekali, saat pertama dipakai (bukan saat modul diimpor). */
function index(): Index {
  if (cache) return cache;
  const provinces: Province[] = [];
  const provinceByCode = new Map<string, Province>();
  const regencyByCode = new Map<string, Regency>();
  const districtByCode = new Map<string, District>();
  const regenciesByProvince = new Map<string, Regency[]>();
  const districtsByRegency = new Map<string, District[]>();

  const push = <T>(map: Map<string, T[]>, key: string, value: T) => {
    const list = map.get(key);
    if (list) list.push(value);
    else map.set(key, [value]);
  };

  for (const line of CORE.split('\n')) {
    const eq = line.indexOf('=');
    const code = line.slice(0, eq);
    const name = line.slice(eq + 1);
    if (code.length === 2) {
      const province = Object.freeze({ code, name });
      provinces.push(province);
      provinceByCode.set(code, province);
    } else if (code.length === 4) {
      const regency = Object.freeze({
        code,
        name,
        type: name.startsWith('Kota') ? ('kota' as const) : ('kabupaten' as const),
        provinceCode: code.slice(0, 2),
      });
      regencyByCode.set(code, regency);
      push(regenciesByProvince, regency.provinceCode, regency);
    } else {
      const district = Object.freeze({
        code,
        name,
        regencyCode: code.slice(0, 4),
        provinceCode: code.slice(0, 2),
      });
      districtByCode.set(code, district);
      push(districtsByRegency, district.regencyCode, district);
    }
  }
  cache = {
    provinces: Object.freeze(provinces),
    provinceByCode,
    regencyByCode,
    districtByCode,
    regenciesByProvince,
    districtsByRegency,
  };
  return cache;
}

const LABELS = { 2: 'provinsi', 4: 'kab/kota', 6: 'kecamatan', 10: 'desa/kelurahan' } as const;
const LABELS_EN = { 2: 'province', 4: 'regency', 6: 'district', 10: 'village' } as const;

/** Normalisasi kode wilayah: titik dan spasi diabaikan, harus tepat `digits` angka. */
export function normalizeCode(
  input: unknown,
  digits: 2 | 4 | 6 | 10,
  options: RegionOptions = {},
): Result<string, RegionErrorCode> {
  const { locale = 'id' } = options;
  if (typeof input !== 'string') return err('INVALID_TYPE', REGION_MESSAGES.type()[locale]);
  const code = input.replace(/[\s.]/g, '');
  if (code.length !== digits || !/^\d+$/.test(code)) {
    const label = locale === 'en' ? LABELS_EN[digits] : LABELS[digits];
    return err('INVALID_FORMAT', REGION_MESSAGES.format(digits, label)[locale]);
  }
  return ok(code);
}

/** Semua provinsi, urut menurut kode. */
export function listProvinces(): readonly Province[] {
  return index().provinces;
}

export function getProvince(
  code: unknown,
  options: RegionOptions = {},
): Result<Province | null, RegionErrorCode> {
  const normalized = normalizeCode(code, 2, options);
  if (!normalized.ok) return normalized;
  return ok(index().provinceByCode.get(normalized.value) ?? null);
}

export function getRegency(
  code: unknown,
  options: RegionOptions = {},
): Result<Regency | null, RegionErrorCode> {
  const normalized = normalizeCode(code, 4, options);
  if (!normalized.ok) return normalized;
  return ok(index().regencyByCode.get(normalized.value) ?? null);
}

export function getDistrict(
  code: unknown,
  options: RegionOptions = {},
): Result<District | null, RegionErrorCode> {
  const normalized = normalizeCode(code, 6, options);
  if (!normalized.ok) return normalized;
  return ok(index().districtByCode.get(normalized.value) ?? null);
}

/** Kab/kota dalam satu provinsi, atau `null` kalau kode provinsi tidak dikenal. */
export function listRegencies(
  provinceCode: unknown,
  options: RegionOptions = {},
): Result<readonly Regency[] | null, RegionErrorCode> {
  const normalized = normalizeCode(provinceCode, 2, options);
  if (!normalized.ok) return normalized;
  return ok(index().regenciesByProvince.get(normalized.value) ?? null);
}

/** Kecamatan dalam satu kab/kota, atau `null` kalau kode kab/kota tidak dikenal. */
export function listDistricts(
  regencyCode: unknown,
  options: RegionOptions = {},
): Result<readonly District[] | null, RegionErrorCode> {
  const normalized = normalizeCode(regencyCode, 4, options);
  if (!normalized.ok) return normalized;
  return ok(index().districtsByRegency.get(normalized.value) ?? null);
}

/** Jalur lengkap untuk satu kode kecamatan 6 digit (dipakai internal). */
export function pathOf(code: string): RegionPath {
  const i = index();
  return {
    province: i.provinceByCode.get(code.slice(0, 2)) ?? null,
    regency: i.regencyByCode.get(code.slice(0, 4)) ?? null,
    district: i.districtByCode.get(code.slice(0, 6)) ?? null,
  };
}

/**
 * Cari provinsi, kab/kota, dan kecamatan dari NIK (16 digit) atau kode wilayah 6 digit.
 * Tiap level `null` kalau kodenya tidak dikenal. Itu **bukan** berarti NIK-nya salah: kode di
 * NIK adalah kode wilayah saat NIK diterbitkan, dan wilayah yang dimekarkan (mis. Papua 2022)
 * bisa punya kode lama yang sudah tidak ada. Tidak memvalidasi sisa NIK; pakai `validateNik`.
 */
export function lookupNik(
  input: unknown,
  options: RegionOptions = {},
): Result<RegionPath, RegionErrorCode> {
  const { locale = 'id' } = options;
  if (typeof input !== 'string') return err('INVALID_TYPE', REGION_MESSAGES.type()[locale]);
  const digits = input.replace(/[\s.-]/g, '');
  if (!/^\d*$/.test(digits)) return err('INVALID_FORMAT', REGION_MESSAGES.nikDigits()[locale]);
  if (digits.length !== 6 && digits.length !== 16) {
    return err('INVALID_LENGTH', REGION_MESSAGES.nikLength(digits.length)[locale]);
  }
  return ok(pathOf(digits.slice(0, 6)));
}
