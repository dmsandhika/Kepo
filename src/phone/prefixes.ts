import type { KnownOperatorId } from './types.js';

/**
 * Pembagian NDC seluler ke operator, dari sumber publik (Wikipedia dan situs agregator,
 * dicocokkan silang). Regulasi resmi (Permenkominfo 14/2018) hanya menetapkan bahwa NDC
 * seluler berbentuk `08XY`; pembagiannya ke operator tidak dipublikasikan.
 *
 * Tanggal verifikasi terakhir: 2026-12-08. Prefix di luar tabel bukan berarti tidak valid,
 * hanya belum dikenal.
 */
type Entry = { operator: KnownOperatorId; brand?: string };

const group = (operator: KnownOperatorId, ndcs: string[], brand?: string): Array<[string, Entry]> =>
  ndcs.map((ndc) => [ndc, brand ? { operator, brand } : { operator }]);

export const PREFIXES: ReadonlyMap<string, Entry> = new Map([
  ...group('telkomsel', ['811', '812', '813', '821', '822', '823', '851', '852', '853']),
  ...group('indosat', ['814', '815', '816', '855', '856', '857', '858']),
  ...group('indosat', ['895', '896', '897', '898', '899'], 'Tri'),
  ...group('xlsmart', ['817', '818', '819', '859', '877', '878']),
  ...group('xlsmart', ['831', '832', '833', '838'], 'Axis'),
  ...group('xlsmart', ['881', '882', '883', '884', '885', '886', '887', '888', '889'], 'Smartfren'),
]);

export const OPERATOR_NAMES: Record<KnownOperatorId, string> = {
  telkomsel: 'Telkomsel',
  indosat: 'Indosat Ooredoo Hutchison',
  xlsmart: 'XLSmart',
};
