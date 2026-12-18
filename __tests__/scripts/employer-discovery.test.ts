import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import {
  slugCandidates, smartRecruitersVariants, mergeSlugList, isValidSlug, probe,
} from '../../scripts/sources/discovery';

describe('slugCandidates', () => {
  it('builds joined and hyphenated variants', () => {
    expect(slugCandidates({ name: 'Culture Amp' })).toEqual(expect.arrayContaining(['cultureamp', 'culture-amp']));
  });

  it('drops company suffixes and punctuation', () => {
    const s = slugCandidates({ name: 'Harrison.ai Pty Ltd' });
    expect(s).toEqual(expect.arrayContaining(['harrisonai', 'harrison-ai']));
    expect(s.every(isValidSlug)).toBe(true);
  });

  it('puts explicit slugs first and dedupes case-insensitively', () => {
    const s = slugCandidates({ name: 'Lendi', slugs: ['LendiGroup1', 'lendi'] });
    expect(s[0]).toBe('LendiGroup1');
    expect(s.filter(x => x.toLowerCase() === 'lendi')).toHaveLength(1);
  });

  it('handles ampersands and caps the number of guesses', () => {
    expect(slugCandidates({ name: 'Temple & Webster' })).toContain('templeandwebster');
    expect(slugCandidates({ name: 'A Very Long Company Name Group Australia' }).length).toBeLessThanOrEqual(5);
  });
});

describe('smartRecruitersVariants', () => {
  it('adds a CamelCase variant', () => {
    expect(smartRecruitersVariants('lendi-group')).toEqual(['lendi-group', 'LendiGroup']);
    expect(smartRecruitersVariants('canva')).toEqual(['canva', 'Canva']);
  });
});

describe('mergeSlugList', () => {
  it('keeps string shape, adds new, drops dead, sorts', () => {
    expect(mergeSlugList(['canva', 'oldco'], [{ slug: 'airwallex', company: 'Airwallex' }], new Set(['oldco'])))
      .toEqual(['airwallex', 'canva']);
  });

  it('keeps object shape and does not duplicate existing slugs', () => {
    const out = mergeSlugList(
      [{ slug: 'buildkite', company: 'Buildkite' }],
      [{ slug: 'Buildkite', company: 'Buildkite' }, { slug: 'zeller', company: 'Zeller' }],
      new Set(),
    );
    expect(out).toEqual([{ slug: 'buildkite', company: 'Buildkite' }, { slug: 'zeller', company: 'Zeller' }]);
  });
});

describe('probe', () => {
  afterEach(() => vi.unstubAllGlobals());
  const respond = (status: number, body: unknown) =>
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: status === 200, status, json: async () => body })));

  it('counts Australian and Australian IT roles on a Greenhouse board', async () => {
    respond(200, { jobs: [
      { title: 'Software Engineer', location: { name: 'Sydney, NSW' } },
      { title: 'Account Executive', location: { name: 'Melbourne' } },
      { title: 'Backend Engineer', location: { name: 'London, UK' } },
    ] });
    expect(await probe('greenhouse', 'canva')).toEqual({ exists: true, total: 3, au: 2, auIT: 1 });
  });

  it('reports a 404 board as not existing, and network errors as unknown', async () => {
    respond(404, null);
    expect((await probe('lever', 'nope')).exists).toBe(false);
    respond(503, null);
    expect((await probe('lever', 'nope')).exists).toBeNull();
  });

  it('treats an empty SmartRecruiters result as unknown, not missing', async () => {
    respond(200, { content: [], totalFound: 0 });
    expect((await probe('smartrecruiters', 'Whoever')).exists).toBeNull();
  });

  it('never requests an invalid slug', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    expect((await probe('workable', '../admin')).exists).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
});

describe('candidate file', () => {
  it('is a list of named companies with valid explicit slugs', () => {
    const list = JSON.parse(readFileSync('data/au-employer-candidates.json', 'utf8')) as Array<{ name: string; slugs?: string[] }>;
    expect(list.length).toBeGreaterThan(100);
    expect(list.every(c => typeof c.name === 'string' && c.name.trim().length > 0)).toBe(true);
    expect(list.flatMap(c => c.slugs ?? []).every(isValidSlug)).toBe(true);
    expect(new Set(list.map(c => c.name.toLowerCase())).size).toBe(list.length);
  });
});
