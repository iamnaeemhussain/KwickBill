import { describe, expect, it } from 'vitest';
import { isSchemaMissingError } from './db-errors';

describe('isSchemaMissingError', () => {
  it('recognizes D1 missing-table errors', () => {
    expect(isSchemaMissingError(new Error('D1_ERROR: no such table: settings: at offset 14'))).toBe(
      true
    );
  });

  it('recognizes missing-column errors', () => {
    expect(isSchemaMissingError(new Error('D1_ERROR: no such column: accent: at offset 3'))).toBe(
      true
    );
  });

  it('checks non-Error values too', () => {
    expect(isSchemaMissingError('D1_ERROR: no such table: clients')).toBe(true);
  });

  it('recognizes missing-schema errors from queries.ts', () => {
    expect(isSchemaMissingError(new Error('settings row missing — migration not applied?'))).toBe(
      true
    );
  });

  it('ignores unrelated errors', () => {
    expect(isSchemaMissingError(new Error('network down'))).toBe(false);
    expect(isSchemaMissingError(undefined)).toBe(false);
  });
});
