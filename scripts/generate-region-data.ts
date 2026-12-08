/**
 * Generator data wilayah untuk modul `region`.
 *
 *   node scripts/generate-region-data.ts            # pakai referensi di scripts/region-source.json
 *   node scripts/generate-region-data.ts --latest   # ambil rilis/commit terbaru lalu perbarui referensi
 *
 * Sumber:
 * - kode dan nama wilayah: github.com/cahyadsn/wilayah (MIT), `db/wilayah.sql`, mengikuti
 *   Kepmendagri 300.2.2-2138 Tahun 2025 (diubah 2430 hanya soal pulau), dipin ke tag rilis.
 * - kode pos per desa/kelurahan: github.com/cahyadsn/wilayah_kodepos (MIT), dipin ke commit.
 *
 * File hasil ada di src/region/data/ dan jangan diedit manual. Satu file ini sengaja berdiri
 * sendiri (tanpa impor lokal) supaya bisa dijalankan Node langsung.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export interface SourceRefs {
  wilayahTag: string;
  kodeposRef: string;
}

export interface RegionRow {
  code: string;
  name: string;
}

export interface VillageRow {
  /** Kode tanpa titik, 10 digit. */
  code: string;
  name: string;
  /** Kode pos 5 digit, atau string kosong kalau tidak ada. */
  postal: string;
}

export interface Dataset {
  /** Provinsi, kab/kota, dan kecamatan: `{ code: 'PPKKCC', name }`, kode tanpa titik. */
  core: RegionRow[];
  /** Desa/kelurahan per kode provinsi. */
  villages: Map<string, VillageRow[]>;
  counts: { provinces: number; regencies: number; districts: number; villages: number };
  /** Jumlah desa/kelurahan tanpa kode pos. */
  withoutPostal: number;
}

const ROW = /^\('([0-9.]+)','((?:[^'\\]|\\.|'')*)'\)[,;]?\s*$/;

/** Baca baris `('11.01.01.2001','Nama')` dari dump SQL. Baris lain diabaikan. */
export function parseWilayahSql(sql: string): RegionRow[] {
  const rows: RegionRow[] = [];
  for (const line of sql.split('\n')) {
    const match = ROW.exec(line.replace(/\r$/, ''));
    if (!match) continue;
    const [, code = '', raw = ''] = match;
    rows.push({ code, name: raw.replace(/\\'/g, "'").replace(/''/g, "'").trim() });
  }
  return rows;
}

/** Baca JSON `{ "11.01.01.2001": "23773" }` ke map kode wilayah → kode pos. */
export function parseKodeposJson(text: string): Map<string, string> {
  const data: unknown = JSON.parse(text);
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error('JSON kode pos harus berupa objek { kode: kodepos }');
  }
  return new Map(
    Object.entries(data as Record<string, string | null>).map(([k, v]) => [k, v ?? '']),
  );
}

/** Susun dataset dan pastikan strukturnya utuh. Melempar Error berisi semua masalah. */
export function buildDataset(rows: RegionRow[], postal: Map<string, string>): Dataset {
  const problems: string[] = [];
  const byCode = new Map<string, string>();

  for (const { code, name } of rows) {
    const parts = code.split('.');
    const widths = [2, 2, 2, 4];
    const validShape =
      parts.length >= 1 &&
      parts.length <= 4 &&
      parts.every((part, i) => part.length === widths[i] && /^\d+$/.test(part));
    if (!validShape) problems.push(`kode tidak sah: ${code}`);
    if (!name) problems.push(`nama kosong: ${code}`);
    if (/[=|\n]/.test(name)) problems.push(`nama berisi karakter terlarang (= | newline): ${code}`);
    if (byCode.has(code)) problems.push(`kode ganda: ${code}`);
    byCode.set(code, name);
  }
  for (const code of byCode.keys()) {
    if (code.includes('.')) {
      const parent = code.slice(0, code.lastIndexOf('.'));
      if (!byCode.has(parent)) problems.push(`induk tidak ada: ${code} (butuh ${parent})`);
    }
  }

  const counts = { provinces: 0, regencies: 0, districts: 0, villages: 0 };
  const core: RegionRow[] = [];
  const villages = new Map<string, VillageRow[]>();
  let withoutPostal = 0;

  for (const [code, name] of [...byCode].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const level = code.split('.').length;
    const flat = code.replaceAll('.', '');
    if (level < 4) {
      core.push({ code: flat, name });
      if (level === 1) counts.provinces++;
      else if (level === 2) counts.regencies++;
      else counts.districts++;
      continue;
    }
    const kode = postal.get(code) ?? '';
    if (kode && !/^\d{5}$/.test(kode)) problems.push(`kode pos tidak sah untuk ${code}: ${kode}`);
    if (!kode) withoutPostal++;
    const province = flat.slice(0, 2);
    const list = villages.get(province) ?? [];
    list.push({ code: flat, name, postal: kode });
    villages.set(province, list);
    counts.villages++;
  }

  for (const code of postal.keys()) {
    if (!byCode.has(code) || code.split('.').length !== 4) {
      problems.push(`kode pos untuk desa yang tidak ada di daftar wilayah: ${code}`);
    }
  }

  if (counts.provinces === 0 || counts.villages === 0) problems.push('data kosong');
  if (problems.length > 0) {
    const shown = problems.slice(0, 20).join('\n  - ');
    const more = problems.length > 20 ? `\n  ... dan ${problems.length - 20} lainnya` : '';
    throw new Error(
      `Data wilayah tidak lolos validasi (${problems.length} masalah):\n  - ${shown}${more}`,
    );
  }
  return { core, villages, counts, withoutPostal };
}

const HEADER =
  '// GENERATED oleh scripts/generate-region-data.ts. Jangan diedit manual.\n' +
  '// Sumber: cahyadsn/wilayah dan cahyadsn/wilayah_kodepos (MIT). Lihat THIRD_PARTY_NOTICES.md.\n';

const lines = (rows: string[]) => JSON.stringify(rows.join('\n'));

export function renderCore(ds: Dataset, refs: SourceRefs): string {
  const source = { ...refs, ...ds.counts };
  return (
    `${HEADER}\n` +
    `export const SOURCE = ${JSON.stringify(source, null, 2)} as const;\n\n` +
    '/** Satu baris per wilayah: `PP=Provinsi`, `PPKK=Kab/Kota`, `PPKKCC=Kecamatan`. */\n' +
    `export const CORE = ${lines(ds.core.map((r) => `${r.code}=${r.name}`))};\n`
  );
}

/** Desa/kelurahan satu provinsi: `KKCCNNNN|kodepos|nama` (kode tanpa 2 digit provinsi). */
export function renderVillageChunk(rows: VillageRow[]): string {
  const body = rows.map((r) => `${r.code.slice(2)}|${r.postal}|${r.name}`);
  return `${HEADER}\nexport default ${lines(body)};\n`;
}

/** Indeks kode pos → kode kecamatan (6 digit), satu baris per kode pos. */
export function renderPostalIndex(ds: Dataset): string {
  const index = new Map<string, Set<string>>();
  for (const rows of ds.villages.values()) {
    for (const { code, postal } of rows) {
      if (!postal) continue;
      const set = index.get(postal) ?? new Set<string>();
      set.add(code.slice(0, 6));
      index.set(postal, set);
    }
  }
  const body = [...index]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([postal, districts]) => `${postal}=${[...districts].sort().join(',')}`);
  return `${HEADER}\nexport default ${lines(body)};\n`;
}

export function renderLoaders(provinces: string[]): string {
  const entries = provinces
    .sort()
    .map((p) => `  '${p}': () => import('./villages/${p}.js'),`)
    .join('\n');
  return (
    `${HEADER}\n` +
    'type Chunk = Promise<{ default: string }>;\n\n' +
    '/** Pemuat malas data desa/kelurahan per provinsi (tiap provinsi satu chunk terpisah). */\n' +
    `export const VILLAGE_LOADERS: Record<string, () => Chunk> = {\n${entries}\n};\n\n` +
    '/** Pemuat malas indeks kode pos. */\n' +
    "export const loadPostalIndex = (): Chunk => import('./postal-index.js');\n"
  );
}

/** Semua file hasil generate: path relatif terhadap src/region/data → isi. */
export function renderAll(ds: Dataset, refs: SourceRefs): Map<string, string> {
  const files = new Map<string, string>();
  files.set('core.ts', renderCore(ds, refs));
  for (const [province, rows] of ds.villages) {
    files.set(`villages/${province}.ts`, renderVillageChunk(rows));
  }
  files.set('postal-index.ts', renderPostalIndex(ds));
  files.set('loaders.ts', renderLoaders([...ds.villages.keys()]));
  return files;
}

async function fetchText(url: string, init?: RequestInit): Promise<string> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`Gagal mengambil ${url}: HTTP ${response.status}`);
  return response.text();
}

async function resolveLatest(): Promise<SourceRefs> {
  const token = process.env.GITHUB_TOKEN;
  const init: RequestInit = {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
  const release = JSON.parse(
    await fetchText('https://api.github.com/repos/cahyadsn/wilayah/releases/latest', init),
  ) as { tag_name: string };
  const commits = JSON.parse(
    await fetchText(
      'https://api.github.com/repos/cahyadsn/wilayah_kodepos/commits?per_page=1',
      init,
    ),
  ) as Array<{ sha: string }>;
  const sha = commits[0]?.sha;
  if (!release.tag_name || !sha) throw new Error('Tidak bisa menentukan rilis/commit terbaru');
  return { wilayahTag: release.tag_name, kodeposRef: sha };
}

async function main(argv: string[]): Promise<void> {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const sourcePath = join(root, 'scripts', 'region-source.json');
  const flag = (name: string) => {
    const i = argv.indexOf(name);
    return i === -1 ? undefined : argv[i + 1];
  };

  let refs = JSON.parse(await readFile(sourcePath, 'utf8')) as SourceRefs;
  if (argv.includes('--latest')) {
    refs = await resolveLatest();
    await writeFile(sourcePath, `${JSON.stringify(refs, null, 2)}\n`);
  }

  const wilayahFile = flag('--wilayah-file');
  const kodeposFile = flag('--kodepos-file');
  const wilayahSql = wilayahFile
    ? await readFile(wilayahFile, 'utf8')
    : await fetchText(
        `https://raw.githubusercontent.com/cahyadsn/wilayah/${refs.wilayahTag}/db/wilayah.sql`,
      );
  const kodeposJson = kodeposFile
    ? await readFile(kodeposFile, 'utf8')
    : await fetchText(
        `https://raw.githubusercontent.com/cahyadsn/wilayah_kodepos/${refs.kodeposRef}/json/wilayah_kodepos.min.json`,
      );

  const dataset = buildDataset(parseWilayahSql(wilayahSql), parseKodeposJson(kodeposJson));
  const files = renderAll(dataset, refs);

  const outDir = join(root, 'src', 'region', 'data');
  await rm(outDir, { recursive: true, force: true });
  await mkdir(join(outDir, 'villages'), { recursive: true });
  for (const [path, content] of files) await writeFile(join(outDir, path), content);

  const { provinces, regencies, districts, villages } = dataset.counts;
  console.log(
    `Sumber: wilayah ${refs.wilayahTag}, kodepos ${refs.kodeposRef.slice(0, 7)}\n` +
      `${provinces} provinsi, ${regencies} kab/kota, ${districts} kecamatan, ${villages} desa/kelurahan ` +
      `(${dataset.withoutPostal} tanpa kode pos); ${files.size} file ditulis.`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
