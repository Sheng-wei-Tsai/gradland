import { describe, it, expect } from 'vitest';
import {
  buildJobsParams, activeFilterCount, postedGroup, postedLabel, updatedLabel,
  DEFAULT_FILTERS, QUICK_SEARCHES, filtersFromSearchParams, initialJobsFilters, resolveLocationParam,
} from '@/app/jobs/jobs-ui';

describe('buildJobsParams', () => {
  it('sends nothing for the default view', () => {
    expect(buildJobsParams(DEFAULT_FILTERS, 1).toString()).toBe('');
  });

  it('serialises every non-default filter', () => {
    const p = buildJobsParams({
      q: ' react ', location: 'NSW', remote: true, entry: true, rights: 'visa',
      type: 'contract', posted: 7, salaryMin: 90000, sort: 'salary',
    }, 3);
    expect(Object.fromEntries(p)).toEqual({
      q: 'react', location: 'NSW', remote: '1', level: 'entry', rights: 'visa',
      type: 'contract', posted: '7', salary_min: '90000', sort: 'salary', page: '3',
    });
  });

  it('searches "AI / ML" as either term and omits remote=1 for the remote location', () => {
    const p = buildJobsParams({ ...DEFAULT_FILTERS, q: 'AI / ML', location: 'remote', remote: true }, 1);
    expect(p.get('q')).toBe('AI|ML');
    expect(p.get('remote')).toBeNull();
  });

  it('counts active filters', () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
    expect(activeFilterCount({ ...DEFAULT_FILTERS, entry: true, posted: 3 })).toBe(2);
  });
});

describe('date labels', () => {
  const now = new Date(2026, 11, 8, 15, 0, 0); // 8 Dec 2026 15:00 local

  it('groups by posted day', () => {
    expect(postedGroup(new Date(2026, 11, 8, 9).toISOString(), now)).toBe('Today');
    expect(postedGroup(new Date(2026, 11, 7, 23).toISOString(), now)).toBe('Yesterday');
    expect(postedGroup(new Date(2026, 11, 4).toISOString(), now)).toBe('This week');
    expect(postedGroup(new Date(2026, 10, 28).toISOString(), now)).toBe('Last week');
    expect(postedGroup(new Date(2026, 10, 15).toISOString(), now)).toBe('This month');
    expect(postedGroup(new Date(2026, 8, 1).toISOString(), now)).toBe('Earlier');
    expect(postedGroup('nope', now)).toBe('Earlier');
  });

  it('formats relative ages', () => {
    expect(postedLabel(new Date(now.getTime() - 30 * 60_000).toISOString(), now)).toBe('Just now');
    expect(postedLabel(new Date(now.getTime() - 5 * 3_600_000).toISOString(), now)).toBe('5h ago');
    expect(postedLabel(new Date(now.getTime() - 3 * 86_400_000).toISOString(), now)).toBe('3d ago');
    expect(updatedLabel(new Date(now.getTime() - 90 * 60_000).toISOString(), now)).toBe('1 h ago');
    expect(updatedLabel(null, now)).toBeNull();
  });
});

describe('initialJobsFilters & resolveLocationParam', () => {
  it('resolves state codes, saved alert labels, and city names', () => {
    expect(resolveLocationParam('NSW')).toBe('NSW');
    expect(resolveLocationParam('NSW — Sydney')).toBe('NSW');
    expect(resolveLocationParam('Melbourne')).toBe('VIC');
    expect(resolveLocationParam('Brisbane, QLD')).toBe('QLD');
    expect(resolveLocationParam('All Australia')).toBe('all');
    expect(resolveLocationParam('Remote only')).toBe('remote');
    expect(resolveLocationParam('Atlantis')).toBeNull();
  });

  it('applies keywords and location from URL params over saved preferences', () => {
    const saved = { ...DEFAULT_FILTERS, q: 'old search', location: 'WA' as const, remote: true };
    const next = initialJobsFilters(saved, 'VIC — Melbourne', 'devops engineer');
    expect(next.q).toBe('devops engineer');
    expect(next.location).toBe('VIC');
    expect(next.remote).toBe(false);
  });

  it('preserves saved query when URL keywords are absent', () => {
    const saved = { ...DEFAULT_FILTERS, q: 'react' };
    const next = initialJobsFilters(saved, 'NSW', null);
    expect(next.q).toBe('react');
    expect(next.location).toBe('NSW');
  });
});

describe('quick searches', () => {
  it('offers five at most', () => expect(QUICK_SEARCHES.length).toBeLessThanOrEqual(5));

  it('reads a spaced slash as either word, and an unspaced one as both', () => {
    expect(buildJobsParams({ ...DEFAULT_FILTERS, q: 'Cloud / DevOps' }, 1).get('q')).toBe('Cloud|DevOps');
    expect(buildJobsParams({ ...DEFAULT_FILTERS, q: 'CI/CD' }, 1).get('q')).toBe('CI CD');
  });
});

describe('links into /jobs', () => {
  const saved = { ...DEFAULT_FILTERS, q: 'java', entry: true };
  it('ignores remembered filters when the link sets its own', () => {
    expect(filtersFromSearchParams(saved, new URLSearchParams('rights=sponsor&posted=7')))
      .toEqual({ ...DEFAULT_FILTERS, rights: 'sponsor', posted: 7 });
  });
  it('keeps them for a plain visit or a city link', () => {
    expect(filtersFromSearchParams(saved, new URLSearchParams())).toEqual(saved);
    expect(filtersFromSearchParams(saved, new URLSearchParams('location=QLD'))).toEqual({ ...saved, location: 'QLD' });
  });
});
