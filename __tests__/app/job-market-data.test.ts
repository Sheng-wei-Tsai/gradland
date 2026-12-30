import { describe, it, expect } from 'vitest';
import * as data from '@/app/au-insights/data/job-market';

describe('job market data', () => {
  it('has no table without a published source', () => {
    for (const name of ['GRAD_BY_UNI', 'IVI_QUARTERLY', 'IVI_BY_STATE', 'SALARY_BY_SECTOR', 'GENDER_GAP', 'GRAD_EMPLOYMENT']) {
      expect(name in data).toBe(false);
    }
  });

  it('uses QILT 2025 international computing full-time rates', () => {
    expect(data.GRAD_BY_FIELD.map(row => row.rate)).toEqual([42.2, 65.3, 44.4, 81.5]);
  });
});
