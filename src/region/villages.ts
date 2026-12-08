import type { Result } from '../core/index.js';
import { err, ok } from '../core/index.js';
import { NONE, normalizeCode, pathOf } from './core.js';
import { loadPostalIndex, VILLAGE_LOADERS } from './data/loaders.js';
import type { RegionErrorCode } from './messages.js';
import { REGION_MESSAGES } from './messages.js';
import type { FullRegionPath, RegionOptions, Village } from './types.js';

interface ProvinceVillages {
  byCode: Map<string, Village>;
  byDistrict: Map<string, Village[]>;
}

const provinces = new Map<string, Promise<ProvinceVillages>>();
let postalIndex: Promise<Map<string, string[]>> | undefined;

function parseProvince(province: string, text: string): ProvinceVillages {
  const byCode = new Map<string, Village>();
  const byDistrict = new Map<string, Village[]>();
  for (const line of text.split('\n')) {
    const [rest = '', postal = '', ...nameParts] = line.split('|');
    const code = `${province}${rest}`;
    const village: Village = Object.freeze({
      code,
      name: nameParts.join('|'),
      districtCode: code.slice(0, 6),
      regencyCode: code.slice(0, 4),
      provinceCode: province,
      postalCode: postal || null,
    });
    byCode.set(code, village);
    const list = byDistrict.get(village.districtCode);
    if (list) list.push(village);
    else byDistrict.set(village.districtCode, [village]);
  }
  return { byCode, byDistrict };
}

/** Muat data satu provinsi sekali; kegagalan tidak di-cache supaya bisa dicoba lagi. */
function loadProvince(province: string): Promise<ProvinceVillages> | null {
  const loader = VILLAGE_LOADERS[province];
  if (!loader) return null;
  let pending = provinces.get(province);
  if (!pending) {
    pending = loader().then((chunk) => parseProvince(province, chunk.default));
    provinces.set(province, pending);
    pending.catch(() => provinces.delete(province));
  }
  return pending;
}

const loadFailed = (locale: 'id' | 'en') => err('LOAD_FAILED', REGION_MESSAGES.load()[locale]);

/**
 * Desa/kelurahan dalam satu kecamatan (kode 6 digit). Data per provinsi dimuat malas saat
 * pertama dipakai. Daftar kosong kalau kode kecamatan tidak dikenal.
 */
export async function listVillages(
  districtCode: unknown,
  options: RegionOptions = {},
): Promise<Result<readonly Village[], RegionErrorCode>> {
  const normalized = normalizeCode(districtCode, 6, options);
  if (!normalized.ok) return normalized;
  const code = normalized.value;
  const pending = pathOf(code).district ? loadProvince(code.slice(0, 2)) : null;
  if (!pending) return ok(NONE);
  try {
    const data = await pending;
    return ok(data.byDistrict.get(code) ?? NONE);
  } catch {
    return loadFailed(options.locale ?? 'id');
  }
}

/** Satu desa/kelurahan menurut kode 10 digit (`'32.04.11.2001'` atau `'3204112001'`). */
export async function getVillage(
  code: unknown,
  options: RegionOptions = {},
): Promise<Result<Village | null, RegionErrorCode>> {
  const normalized = normalizeCode(code, 10, options);
  if (!normalized.ok) return normalized;
  const pending = loadProvince(normalized.value.slice(0, 2));
  if (!pending) return ok(null);
  try {
    const data = await pending;
    return ok(data.byCode.get(normalized.value) ?? null);
  } catch {
    return loadFailed(options.locale ?? 'id');
  }
}

/**
 * Cari kecamatan (beserta kab/kota dan provinsinya) yang memuat sebuah kode pos. Satu kode pos
 * bisa mencakup beberapa kecamatan. Kosong kalau kode pos tidak dikenal. Kode pos di sini
 * best-effort, bukan data resmi Kemendagri.
 */
export async function findByPostalCode(
  postalCode: unknown,
  options: RegionOptions = {},
): Promise<Result<readonly FullRegionPath[], RegionErrorCode>> {
  const { locale = 'id' } = options;
  if (typeof postalCode !== 'string') return err('INVALID_TYPE', REGION_MESSAGES.type()[locale]);
  const code = postalCode.trim();
  if (!/^\d{5}$/.test(code)) return err('INVALID_FORMAT', REGION_MESSAGES.postal()[locale]);

  try {
    postalIndex ??= loadPostalIndex().then((chunk) => {
      const map = new Map<string, string[]>();
      for (const line of chunk.default.split('\n')) {
        const eq = line.indexOf('=');
        map.set(line.slice(0, eq), line.slice(eq + 1).split(','));
      }
      return map;
    });
    const map = await postalIndex;
    const found: FullRegionPath[] = [];
    for (const district of map.get(code) ?? []) {
      const { province, regency, district: d } = pathOf(district);
      if (province && regency && d) found.push({ province, regency, district: d });
    }
    return ok(found);
  } catch {
    postalIndex = undefined;
    return loadFailed(locale);
  }
}
