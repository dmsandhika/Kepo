import { describe, expect, it } from 'vitest';
import { err, ok } from './result.js';

describe('Result helpers', () => {
  it('ok() membungkus value', () => {
    expect(ok(1)).toEqual({ ok: true, value: 1 });
  });

  it('err() membungkus code dan message', () => {
    expect(err('INVALID_LENGTH', 'panjang salah')).toEqual({
      ok: false,
      error: { code: 'INVALID_LENGTH', message: 'panjang salah' },
    });
  });
});
