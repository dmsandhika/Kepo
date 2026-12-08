import { describe, expect, it } from 'vitest';
import {
  buildDataset,
  parseKodeposJson,
  parseWilayahSql,
  renderAll,
  renderCore,
  renderPostalIndex,
  renderVillageChunk,
} from './generate-region-data';

const SQL = `/* header */
INSERT INTO wilayah (kode, nama)
VALUES
('11','Aceh'),
('11.01','Kabupaten Aceh Selatan'),
('11.01.01','Bakongan '),
('11.01.01.2001','Keude Bakongan'),
('11.01.01.2002','Ujong Mangki'),
('31','DKI Jakarta'),
('31.71','Kota Administrasi Jakarta Pusat'),
('31.71.01','Gambir'),
('31.71.01.1001','Gambir'),
('31.71.01.1002','Cideng Sa\\'at'),
('31.71.01.1003','Petojo ''Utara''');`;

const POSTAL = JSON.stringify({
  '11.01.01.2001': '23773',
  '11.01.01.2002': '23773',
  '31.71.01.1001': '10110',
  '31.71.01.1002': '10150',
  '31.71.01.1003': null,
});

const refs = { wilayahTag: 'v1', kodeposRef: 'abc' };
const build = (sql = SQL, postal = POSTAL) =>
  buildDataset(parseWilayahSql(sql), parseKodeposJson(postal));

describe('parseWilayahSql', () => {
  it('membaca baris data, merapikan spasi, dan membuka escape apostrof', () => {
    const rows = parseWilayahSql(SQL);
    expect(rows).toHaveLength(11);
    expect(rows[2]).toEqual({ code: '11.01.01', name: 'Bakongan' });
    expect(rows[9]).toEqual({ code: '31.71.01.1002', name: "Cideng Sa'at" });
    expect(rows[10]?.name).toBe("Petojo 'Utara'");
  });

  it('mengabaikan baris yang bukan data, termasuk akhiran CRLF', () => {
    expect(parseWilayahSql("-- komentar\r\n('11','Aceh'),\r\nDROP TABLE x;")).toEqual([
      { code: '11', name: 'Aceh' },
    ]);
  });
});

describe('parseKodeposJson', () => {
  it('mengubah null menjadi string kosong dan menolak bentuk selain objek', () => {
    expect(parseKodeposJson('{"a":null,"b":"12345"}')).toEqual(
      new Map([
        ['a', ''],
        ['b', '12345'],
      ]),
    );
    expect(() => parseKodeposJson('[]')).toThrow(/objek/);
    expect(() => parseKodeposJson('null')).toThrow(/objek/);
  });
});

describe('buildDataset', () => {
  it('memisahkan level 1-3 dan desa per provinsi', () => {
    const ds = build();
    expect(ds.counts).toEqual({ provinces: 2, regencies: 2, districts: 2, villages: 5 });
    expect(ds.core.map((r) => r.code)).toEqual(['11', '1101', '110101', '31', '3171', '317101']);
    expect([...ds.villages.keys()]).toEqual(['11', '31']);
    expect(ds.villages.get('31')?.[2]).toEqual({
      code: '3171011003',
      name: "Petojo 'Utara'",
      postal: '',
    });
    expect(ds.withoutPostal).toBe(1);
  });

  it.each([
    ['kode ganda', "('11','A'),\n('11','B'),", /kode ganda: 11/],
    ['induk hilang', "('11','A'),\n('11.01.01','B'),", /induk tidak ada: 11.01.01/],
    ['kode salah bentuk', "('1','A'),", /kode tidak sah: 1/],
    ['nama kosong', "('11',''),", /nama kosong: 11/],
    ['nama berisi karakter terlarang', "('11','A=B'),", /karakter terlarang/],
  ])('menolak %s', (_label, sql, pattern) => {
    expect(() => build(sql, '{}')).toThrow(pattern);
  });

  it('menolak kode pos tidak sah dan kode pos untuk desa yang tidak ada', () => {
    expect(() => build(SQL, JSON.stringify({ '11.01.01.2001': '1234' }))).toThrow(
      /kode pos tidak sah/,
    );
    expect(() => build(SQL, JSON.stringify({ '11.01.01.9999': '12345' }))).toThrow(
      /tidak ada di daftar wilayah/,
    );
  });

  it('menolak data kosong dan memotong daftar masalah yang panjang', () => {
    expect(() => buildDataset([], new Map())).toThrow(/data kosong/);
    const many = Array.from({ length: 25 }, (_, i) => `('${100 + i}','x'),`).join('\n');
    expect(() => build(many, '{}')).toThrow(/dan \d+ lainnya/);
  });
});

describe('render', () => {
  const ds = build();

  it('core memuat sumber dan baris PP=nama', () => {
    const text = renderCore(ds, refs);
    expect(text).toContain('GENERATED');
    expect(text).toContain('"wilayahTag": "v1"');
    expect(text).toContain('11=Aceh\\n1101=Kabupaten Aceh Selatan\\n110101=Bakongan');
  });

  it('chunk desa membuang 2 digit provinsi dan bisa dibaca balik', () => {
    const text = renderVillageChunk(ds.villages.get('11') ?? []);
    const body = JSON.parse(text.slice(text.indexOf('export default ') + 15).replace(/;\s*$/, ''));
    expect(body.split('\n')).toEqual([
      '01012001|23773|Keude Bakongan',
      '01012002|23773|Ujong Mangki',
    ]);
  });

  it('indeks kode pos menggabungkan kecamatan per kode pos dan melewati desa tanpa kode pos', () => {
    const text = renderPostalIndex(ds);
    const body = JSON.parse(text.slice(text.indexOf('export default ') + 15).replace(/;\s*$/, ''));
    expect(body.split('\n')).toEqual(['10110=317101', '10150=317101', '23773=110101']);
  });

  it('semua file: core, pemuat, indeks, dan satu chunk per provinsi', () => {
    const files = renderAll(ds, refs);
    expect([...files.keys()].sort()).toEqual([
      'core.ts',
      'loaders.ts',
      'postal-index.ts',
      'villages/11.ts',
      'villages/31.ts',
    ]);
    expect(files.get('loaders.ts')).toContain("'11': () => import('./villages/11.js')");
    expect(files.get('loaders.ts')).toContain("import('./postal-index.js')");
  });
});
