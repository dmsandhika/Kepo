// GENERATED oleh scripts/generate-region-data.ts. Jangan diedit manual.
// Sumber: cahyadsn/wilayah dan cahyadsn/wilayah_kodepos (MIT). Lihat THIRD_PARTY_NOTICES.md.

type Chunk = Promise<{ default: string }>;

/** Pemuat malas data desa/kelurahan per provinsi (tiap provinsi satu chunk terpisah). */
export const VILLAGE_LOADERS: Record<string, () => Chunk> = {
  '11': () => import('./villages/11.js'),
  '12': () => import('./villages/12.js'),
  '13': () => import('./villages/13.js'),
  '14': () => import('./villages/14.js'),
  '15': () => import('./villages/15.js'),
  '16': () => import('./villages/16.js'),
  '17': () => import('./villages/17.js'),
  '18': () => import('./villages/18.js'),
  '19': () => import('./villages/19.js'),
  '21': () => import('./villages/21.js'),
  '31': () => import('./villages/31.js'),
  '32': () => import('./villages/32.js'),
  '33': () => import('./villages/33.js'),
  '34': () => import('./villages/34.js'),
  '35': () => import('./villages/35.js'),
  '36': () => import('./villages/36.js'),
  '51': () => import('./villages/51.js'),
  '52': () => import('./villages/52.js'),
  '53': () => import('./villages/53.js'),
  '61': () => import('./villages/61.js'),
  '62': () => import('./villages/62.js'),
  '63': () => import('./villages/63.js'),
  '64': () => import('./villages/64.js'),
  '65': () => import('./villages/65.js'),
  '71': () => import('./villages/71.js'),
  '72': () => import('./villages/72.js'),
  '73': () => import('./villages/73.js'),
  '74': () => import('./villages/74.js'),
  '75': () => import('./villages/75.js'),
  '76': () => import('./villages/76.js'),
  '81': () => import('./villages/81.js'),
  '82': () => import('./villages/82.js'),
  '91': () => import('./villages/91.js'),
  '92': () => import('./villages/92.js'),
  '93': () => import('./villages/93.js'),
  '94': () => import('./villages/94.js'),
  '95': () => import('./villages/95.js'),
  '96': () => import('./villages/96.js'),
};

/** Pemuat malas indeks kode pos. */
export const loadPostalIndex = (): Chunk => import('./postal-index.js');
