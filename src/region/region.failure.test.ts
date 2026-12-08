import { describe, expect, it, vi } from 'vitest';

// Pemuat yang gagal pada panggilan pertama lalu berhasil, untuk menguji LOAD_FAILED dan coba ulang.
let calls = 0;
vi.mock('./data/loaders.js', () => ({
  VILLAGE_LOADERS: {
    '32': () => {
      calls++;
      return calls === 1
        ? Promise.reject(new Error('jaringan putus'))
        : Promise.resolve({ default: '01011001|16914|Pondok Rajeg' });
    },
  },
  loadPostalIndex: () => {
    calls++;
    return calls <= 3
      ? Promise.reject(new Error('jaringan putus'))
      : Promise.resolve({ default: '16914=320101' });
  },
}));

const { getVillage, listVillages, findByPostalCode } = await import('./index.js');

describe('gagal memuat data', () => {
  it('desa: LOAD_FAILED lalu pulih saat dicoba lagi', async () => {
    const failed = await getVillage('3201011001', { locale: 'en' });
    expect(failed.ok).toBe(false);
    if (!failed.ok) {
      expect(failed.error.code).toBe('LOAD_FAILED');
      expect(failed.error.message).toContain('Failed to load region data');
    }
    const retry = await getVillage('3201011001');
    expect(retry).toMatchObject({ ok: true, value: { name: 'Pondok Rajeg', postalCode: '16914' } });
    const list = await listVillages('320101');
    expect(list.ok && list.value?.length).toBe(1);
  });

  it('kode pos: LOAD_FAILED lalu pulih saat dicoba lagi', async () => {
    const failed = await findByPostalCode('16914');
    expect(failed).toMatchObject({ ok: false, error: { code: 'LOAD_FAILED' } });
    const retry = await findByPostalCode('16914');
    expect(retry.ok && retry.value.map((f) => f.district.code)).toEqual(['320101']);
  });
});
