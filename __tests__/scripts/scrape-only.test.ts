import { describe, it, expect } from 'vitest';
import { parseOnly } from '../../scripts/sources/types';

describe('parseOnly', () => {
  it('treats unset or blank as all sources (scheduled runs pass an empty string)', () => {
    for (const v of [undefined, '', '  ', ' , ']) expect(parseOnly(v)).toBeNull();
  });
  it('splits and trims source names', () => {
    expect(parseOnly('adzuna, jsearch')).toEqual(['adzuna', 'jsearch']);
  });
});
