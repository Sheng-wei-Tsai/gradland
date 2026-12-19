import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { scrapeJSearch } from '../../scripts/sources/jsearch';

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
});
