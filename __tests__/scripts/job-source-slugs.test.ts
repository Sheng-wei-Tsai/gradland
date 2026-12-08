import { describe, it, expect } from 'vitest';
import { isValidSlug as ghValid } from '../../scripts/sources/greenhouse';
import { isValidSlug as leverValid } from '../../scripts/sources/lever';

describe('ATS board slug validation', () => {
  it.each([ghValid, leverValid])('accepts plain slugs and rejects URL-changing input', valid => {
    expect(valid('canva')).toBe(true);
    expect(valid('culture-amp_au')).toBe(true);
    expect(valid('../admin')).toBe(false);
    expect(valid('canva/jobs?x=1')).toBe(false);
    expect(valid('evil.com#')).toBe(false);
    expect(valid('')).toBe(false);
    expect(valid(42)).toBe(false);
  });
});
