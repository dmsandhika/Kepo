import { describe, expect, it } from 'vitest';
import { getMessage } from './messages.js';

describe('getMessage', () => {
  it('default locale id', () => {
    expect(getMessage('INVALID_DATE')).toBe('Tanggal tidak valid.');
  });

  it('kode kustom jatuh ke INVALID_FORMAT', () => {
    expect(getMessage('SOMETHING_ELSE', 'en')).toBe('Invalid format.');
  });
});
