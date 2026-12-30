import { afterEach, describe, expect, it, vi } from 'vitest';
import { digestLinks, isWithinDays, isoWeek, pickAcrossGroups } from '../../scripts/lib/weekly';

const NOW = new Date('2026-12-27T11:00:00Z');   // a Sunday
const parseString = vi.hoisted(() => vi.fn());
const get = vi.hoisted(() => vi.fn());
vi.mock('rss-parser', () => ({ default: class { parseString = parseString; } }));
vi.mock('axios', () => ({ default: { get } }));

describe('weekly rules', () => {
  it('covers 7 days, and leaves out undated, future and older items', () => {
    expect(isWithinDays('2026-12-21T00:00:00Z', 7, NOW)).toBe(true);
    for (const d of ['2026-12-20T10:59:00Z', '2026-12-28T00:00:00Z', 'soon', '', null, undefined]) {
      expect(isWithinDays(d, 7, NOW)).toBe(false);
    }
  });

  it('takes turns between groups, newest first', () => {
    const item = (g: string, d: string) => ({ g, d });
    const items = [item('openai', '2026-12-26'), item('openai', '2026-12-25'), item('openai', '2026-12-24'), item('google', '2026-12-21'), item('anthropic', '2026-12-22')];
    expect(pickAcrossGroups(items, 4, i => i.g, i => i.d).map(i => `${i.g} ${i.d.slice(-2)}`))
      .toEqual(['openai 26', 'anthropic 22', 'google 21', 'openai 25']);
    expect(pickAcrossGroups(items, 9, i => i.g, i => i.d)).toHaveLength(5);
    expect(pickAcrossGroups([] as typeof items, 5, i => i.g, i => i.d)).toEqual([]);
  });

  it('labels ISO weeks across a new year', () => {
    expect(isoWeek(NOW)).toBe('2026-W52');
    expect(isoWeek(new Date('2027-01-01T00:00:00Z'))).toBe('2026-W53');
    expect(isoWeek(new Date('2027-01-04T00:00:00Z'))).toBe('2027-W01');
  });

  it('reads the links a digest already covered', () => {
    expect(digestLinks('## 1. [A [METR; Oct]](https://a.test/x)\n\ntext [b](https://b.test)\n\n## 2. [C](https://c.test/)\n'))
      .toEqual(['https://a.test/x', 'https://c.test/']);
  });
});

describe('digest sources', () => {
  afterEach(() => vi.restoreAllMocks());
  it('returns the whole week and nothing older', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    parseString.mockImplementation(async (xml: string) => ({ items: xml.includes('feed_anthropic') ? [
      { title: 'Research', link: 'https://www.anthropic.com/research/x', isoDate: '2026-12-22T00:00:00Z' },
      { title: 'Elsewhere', link: 'https://anthropic.com.evil.test/x', isoDate: '2026-12-22T00:00:00Z' },
    ] : [
      { title: 'Monday', link: 'm', isoDate: '2026-12-21T12:00:00Z' },
      { title: 'Last month', link: 'o', isoDate: '2026-11-20T12:00:00Z' },
      { title: 'Undated', link: 'u' },
    ] }));
    const requested: string[] = [];
    get.mockImplementation(async (url: string, opts: { params: Record<string, unknown>; responseType?: string }) => {
      requested.push(url);
      if (opts.responseType === 'text') return { data: url };
      if (url.includes('huggingface')) return { data: [
        { paper: { title: 'Popular', id: '1', summary: '', submittedOnDailyAt: '2026-12-22T00:00:00Z', upvotes: 90 } },
        { paper: { title: 'Ignored', id: '2', summary: '', submittedOnDailyAt: '2026-12-22T00:00:00Z', upvotes: 1 } },
      ] };
      if (url.includes('algolia')) {
        expect(opts.params.numericFilters).toContain(`created_at_i>${Date.parse('2026-12-20T11:00:00Z') / 1000}`);
        return { data: { hits: [] } };
      }
      throw new Error('down');
    });
    const { fetchAll } = await import('../../scripts/fetch-digest');
    expect(new Set((await fetchAll(NOW)).map(i => i.title))).toEqual(new Set(['Monday', 'Popular', 'Research']));
    // Both stopped serving data: anthropic.com has no feed, and Papers With Code redirects to a web page.
    expect(requested.join(' ')).not.toMatch(/anthropic\.com\/rss|paperswithcode/);
  });
});
