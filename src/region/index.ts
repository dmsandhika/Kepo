export type { Locale, Result } from '../core/index.js';
export {
  getDistrict,
  getProvince,
  getRegency,
  listDistricts,
  listProvinces,
  listRegencies,
  lookupNik,
} from './core.js';
export type { RegionErrorCode } from './messages.js';
export type {
  District,
  FullRegionPath,
  Province,
  Regency,
  RegionOptions,
  RegionPath,
  Village,
} from './types.js';
export { findByPostalCode, getVillage, listVillages } from './villages.js';
