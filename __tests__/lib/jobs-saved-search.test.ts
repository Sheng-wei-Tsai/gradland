import { describe, it, expect } from 'vitest';
import { filtersFromAlert, savedSearchHref, describeSavedSearch } from '@/lib/jobs/saved-search';
import { filtersFromSearchParams, DEFAULT_FILTERS } from '@/app/jobs/jobs-ui';

describe('saved searches', () => {
  it('restores graduate, work-rights and type filters from a stored snapshot', () => {
    const alert = {
      keywords: 'React',
      location: 'QLD — Brisbane',
      full_time: true,
      filters: {
        q: 'React', location: 'QLD', remote: false, entry: true, rights: 'visa',
        type: 'full-time', posted: 7, salaryMin: null, sort: 'newest',
      },
    };
    expect(filtersFromAlert(alert)).toMatchObject({
      q: 'React', location: 'QLD', entry: true, rights: 'visa', type: 'full-time', posted: 7,
    });
    expect(savedSearchHref(alert)).toContain('entry=1');
    expect(savedSearchHref(alert)).toContain('rights=visa');
    expect(savedSearchHref(alert)).toContain('type=full-time');
    expect(savedSearchHref(alert)).toContain('location=QLD');
    expect(describeSavedSearch(alert)).toMatch(/saved search/);
    expect(describeSavedSearch(alert)).not.toMatch(/weekly|email|notif/i);
  });

  it('keeps a legacy keywords-and-location alert honest when extra filters were never stored', () => {
    const restored = filtersFromAlert({ keywords: 'React', location: 'QLD — Brisbane', full_time: false });
    expect(restored.q).toBe('React');
    expect(restored.entry).toBe(false);
    expect(restored.rights).toBe('any');
  });

  it('reads the full filter set from the jobs URL', () => {
    const params = new URLSearchParams('keywords=React&location=QLD&entry=1&rights=visa&type=full-time&posted=7');
    expect(filtersFromSearchParams(DEFAULT_FILTERS, params)).toMatchObject({
      q: 'React', location: 'QLD', entry: true, rights: 'visa', type: 'full-time', posted: 7,
    });
  });
});
