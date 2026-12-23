import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { queriesFor, scrapeJSearch } from '../../scripts/sources/jsearch';
import { takeSourceNotes } from '../../scripts/sources/types';

const hit = (id: string, country: string) => ({ job_id: id, job_title: 'Software Engineer', employer_name: 'Acme', job_country: country, job_apply_link: `https://x.test/${id}` });

function respond(body: unknown) {
  const f = vi.fn(async (_url: string) => new Response(JSON.stringify(body), { status: 200 }));
  vi.stubGlobal('fetch', f);
  return f;
}

beforeEach(() => {
  vi.stubEnv('RAPIDAPI_KEY', 'test');
  vi.stubEnv('JSEARCH_QUERIES', '1');
  vi.useFakeTimers();
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.useRealTimers(); vi.restoreAllMocks(); });

async function run() {
  const p = scrapeJSearch();
  await vi.runAllTimersAsync();
  return p;
}

describe('scrapeJSearch', () => {
  it('calls search-v2 and reads jobs nested under data.jobs, keeping AU only', async () => {
    const f = respond({ status: 'OK', data: { jobs: [hit('a', 'AU'), hit('b', 'au'), hit('c', 'US')], cursor: 'x' } });
    expect((await run()).map(j => j.externalId)).toEqual(['a', 'b']);
    expect(String(f.mock.calls[0][0])).toContain('/search-v2?');
  });

  it('still reads the older flat data array', async () => {
    respond({ status: 'OK', data: [hit('a', 'AU')] });
    expect(await run()).toHaveLength(1);
  });

  it('warns with the response shape when a query returns nothing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    respond({ status: 'OK', data: { jobs: [], cursor: null } });
    expect(await run()).toEqual([]);
    expect(warn.mock.calls.flat().join(' ')).toMatch(/0 results \(status OK.*jobs\/cursor/);
  });

  it('keeps other results when one query fails, but errors when all fail', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubEnv('JSEARCH_QUERIES', '2');
    const f = respond({ data: { jobs: [hit('a', 'AU')] } });
    f.mockRejectedValueOnce(new Error('timeout'));
    expect(await run()).toHaveLength(1);

    f.mockRejectedValue(new Error('timeout'));
    await expect(Promise.all([scrapeJSearch(), vi.runAllTimersAsync()])).rejects.toThrow('timeout');
  });

  it('makes no request on the quota-saving run and records why', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubEnv('JSEARCH_QUERIES', '0');
    const f = respond({});
    expect(await run()).toEqual([]);
    expect(f).not.toHaveBeenCalled();
    expect(takeSourceNotes('jsearch')).toEqual([expect.stringContaining('JSEARCH_QUERIES=0')]);
  });

  it('works through every query, including visa sponsorship, over successive days', () => {
    const days = Array.from({ length: 7 }, (_, d) => queriesFor(3, new Date(Date.UTC(2026, 11, 1 + d))));
    expect(days.every(q => new Set(q).size === 3)).toBe(true);
    expect(new Set(days.flat()).size).toBe(7);
    expect(days.flat().some(q => /visa sponsorship/.test(q))).toBe(true);
  });
});
