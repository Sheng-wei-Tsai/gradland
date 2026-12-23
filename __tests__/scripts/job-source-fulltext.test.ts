import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchAshbyBoard } from '../../scripts/sources/ashby';
import { fetchLeverBoard } from '../../scripts/sources/lever';
import { fetchSmartRecruitersBoard } from '../../scripts/sources/smartrecruiters';
import { fetchWorkableBoard, scrapeWorkable } from '../../scripts/sources/workable';
import { australiaFacet, fetchWorkdayTenant, scrapeWorkday } from '../../scripts/sources/workday';
import { mergeBoards, RETIRED_BOARDS, VERIFIED_BOARDS, type BoardAts } from '../../scripts/sources/au-boards';
import { australianLocation, fetchBoardJSON, retryDelay, takeSourceNotes } from '../../scripts/sources/types';
import { normaliseJob } from '../../lib/jobs/ingest';

type Reply = { status?: number; body?: unknown; headers?: Record<string, string> };

/** Stub fetch with a handler; records each call as [url, parsed body]. */
function serve(handler: (url: string, body: unknown) => Reply) {
  const calls: Array<[string, unknown]> = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push([String(url), body]);
    const r = handler(String(url), body);
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status ?? 200, headers: r.headers });
  }));
  return calls;
}

async function run<T>(p: Promise<T>): Promise<T> {
  p.catch(() => {}); // handled by the caller's await below
  await vi.runAllTimersAsync();
  return p;
}

const SOURCES = ['ashby', 'smartrec', 'workable', 'workday'];
beforeEach(() => { vi.useFakeTimers(); vi.spyOn(console, 'warn').mockImplementation(() => {}); vi.spyOn(console, 'log').mockImplementation(() => {}); });
afterEach(() => { SOURCES.forEach(takeSourceNotes); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('full ad text reaches the work-rights classifier', () => {
  it('Ashby', async () => {
    serve(() => ({ body: { jobs: [{ id: '1', title: 'Software Engineer', location: 'Sydney', descriptionHtml: '<p>We do sponsor visas!</p>' }] } }));
    const [job] = await run(fetchAshbyBoard({ slug: 'acme', company: 'Acme' }));
    expect(normaliseJob(job)?.work_rights).toBe('sponsorship');
  });

  it('Lever, including the requirement lists', async () => {
    serve(() => ({ body: [{ id: '1', text: 'Software Engineer', categories: { location: 'Melbourne' }, descriptionPlain: 'Intro.',
      lists: [{ text: 'Requirements', content: '<li>Must be an Australian citizen</li>' }], additionalPlain: 'Outro.' }] }));
    const [job] = await run(fetchLeverBoard('acme'));
    expect(job.description).toBe('Intro.\n\nRequirements\nMust be an Australian citizen\n\nOutro.');
    expect(normaliseJob(job)?.work_rights).toBe('citizen_pr');
  });

  it('SmartRecruiters, with one detail request per matching role only', async () => {
    const calls = serve(url => /postings\/\d/.test(url)
      ? { body: { jobAd: { sections: { additionalInformation: { text: 'You must have full-time Australian working rights.' }, companyDescription: { text: 'About us' } } } } }
      : { body: { content: [
          { id: '11', name: 'DevOps Engineer', location: { city: 'Melbourne', country: 'au' } },
          { id: '12', name: 'Account Manager', location: { city: 'Melbourne', country: 'au' } },
        ] } });
    const [job] = await run(fetchSmartRecruitersBoard({ slug: 'acme', company: 'Acme' }));
    expect(calls).toHaveLength(2);
    expect(normaliseJob(job)?.work_rights).toBe('work_rights');
  });

  it('Workable asks for details', async () => {
    const calls = serve(() => ({ body: { jobs: [{ title: 'Data Engineer', city: 'Perth', country: 'Australia', shortcode: 'X', description: '<p>Visa sponsorship available.</p>' }] } }));
    const [job] = await run(fetchWorkableBoard({ slug: 'acme', company: 'Acme' }));
    expect(calls[0][0]).toContain('details=true');
    expect(normaliseJob(job)?.work_rights).toBe('sponsorship');
  });
});

describe('remote roles', () => {
  it('are kept only when a location includes Australia', () => {
    expect(australianLocation(['Vietnam (Remote)', 'Vietnam'], true)).toBeNull();
    expect(australianLocation(['Remote'], true)).toBeNull();
    expect(australianLocation(['Remote - APAC'], true)).toBe('Remote - APAC');
    expect(australianLocation(['APAC'], false)).toBeNull();
    expect(australianLocation(['London', 'Sydney'], false)).toBe('Sydney');
  });

  it('Ashby and Workable no longer relabel overseas remote roles as "Remote (AU)"', async () => {
    serve(url => url.includes('ashby')
      ? { body: { jobs: [{ id: '1', title: 'Software Engineer', location: 'Vietnam (Remote)', isRemote: true }] } }
      : { body: { jobs: [{ title: 'Software Engineer', country: 'Cyprus', telecommuting: true }] } });
    expect(await run(fetchAshbyBoard({ slug: 'a', company: 'A' }))).toEqual([]);
    expect(await run(fetchWorkableBoard({ slug: 'a', company: 'A' }))).toEqual([]);
  });
});

describe('rate limits', () => {
  it('waits for the longer of Retry-After and the backoff step, up to a minute', () => {
    expect(retryDelay(0, '0', [5000, 20000])).toBe(5000);
    expect(retryDelay(1, '30', [5000, 20000])).toBe(30000);
    expect(retryDelay(9, '9999', [5000, 20000])).toBe(60000);
    expect(retryDelay(0, 'Wed, 21 Oct 2026 07:28:00 GMT', [5000])).toBe(5000);
  });

  it('retries 429 but not 404', async () => {
    let n = 0;
    serve(() => (n++ === 0 ? { status: 429 } : { body: { ok: 1 } }));
    expect(await run(fetchBoardJSON('https://x.test'))).toEqual({ ok: 1 });
    const calls = serve(() => ({ status: 404 }));
    await expect(run(fetchBoardJSON('https://x.test'))).rejects.toMatchObject({ status: 404 });
    expect(calls).toHaveLength(1);
  });

  it('Workable stops after three boards in a row stay limited, and says so', async () => {
    const calls = serve(() => ({ status: 429, headers: { 'retry-after': '0' } }));
    expect(await run(scrapeWorkable())).toEqual([]);
    expect(calls).toHaveLength(9); // 3 boards × (1 try + 2 retries)
    expect(takeSourceNotes('workable').at(-1)).toMatch(/rate-limited — skipped the remaining \d+ boards/);
  });
});

describe('Workday', () => {
  const AU = { descriptor: 'Australia', id: 'au1' };
  const tenant = (t: string, wd: string) => ({ tenant: t, wd, site: 'Careers', company: t });

  it('finds the Australian facet under any country parameter name, else by location', () => {
    expect(australiaFacet([{ facetParameter: 'locationMainGroup', values: [
      { facetParameter: 'Location_Country', values: [{ descriptor: 'India', id: 'in' }, AU] },
      { facetParameter: 'locations', values: [{ descriptor: 'Sydney, Australia', id: 's' }] },
    ] }])).toEqual({ Location_Country: ['au1'] });
    expect(australiaFacet([{ facetParameter: 'locations', values: [
      { descriptor: 'Sydney, Australia', id: 's' }, { descriptor: 'Seattle, WA', id: 'w' }, { descriptor: 'Melbourne', id: 'm' },
    ] }])).toEqual({ locations: ['s', 'm'] });
    expect(australiaFacet([{ facetParameter: 'hiringCompany', values: [{ descriptor: 'WEX Australia Pty Ltd', id: 'x' }] }])).toBeNull();
  });

  it('lists only Australian roles, keeps "2 Locations" rows and reads the full ad', async () => {
    const calls = serve((url, body) => {
      if (body === undefined) return { body: { jobPostingInfo: { jobDescription: '<p>Must have full working rights in Australia.</p>', location: 'Singapore', additionalLocations: ['Sydney, Australia'], startDate: '2026-12-01' } } };
      return (body as { limit: number }).limit === 1
        ? { body: { facets: [{ facetParameter: 'locationCountry', values: [AU] }] } }
        : { body: { total: 1, jobPostings: [{ title: 'Software Engineer', externalPath: '/job/SG/Software-Engineer_R1', locationsText: '2 Locations', bulletFields: ['R1'] }] } };
    });
    const [job] = await run(fetchWorkdayTenant(tenant('acme', 'wd3')));
    expect(calls).toHaveLength(3);
    expect(calls[1][1]).toMatchObject({ appliedFacets: { locationCountry: ['au1'] } });
    expect(calls[2][0]).toBe('https://acme.wd3.myworkdayjobs.com/wday/cxs/acme/Careers/job/SG/Software-Engineer_R1');
    expect(job).toMatchObject({ location: 'Sydney, Australia', created: '2026-12-01', url: 'https://acme.wd3.myworkdayjobs.com/Careers/job/SG/Software-Engineer_R1' });
    expect(normaliseJob(job, new Date('2026-12-24'))?.work_rights).toBe('work_rights');
  });

  it('costs one request when a tenant has no Australian roles', async () => {
    const calls = serve(() => ({ body: { facets: [], total: 300 } }));
    expect(await run(fetchWorkdayTenant(tenant('acme', 'wd1')))).toEqual([]);
    expect(calls).toHaveLength(1);
  });

  it('skips the rest of a data centre that keeps answering 429, but not the others', async () => {
    const calls = serve(url => (url.includes('.wd3.') ? { status: 429 } : { body: { facets: [] } }));
    await run(scrapeWorkday([tenant('a', 'wd3'), tenant('b', 'wd3'), tenant('c', 'wd1')]));
    expect(calls.map(c => new URL(c[0]).hostname.split('.')[0])).toEqual(['a', 'a', 'a', 'c']);
    expect(takeSourceNotes('workday')).toEqual(['a: HTTP 429', 'b: skipped, wd3 is rate-limiting this address']);
  });
});

describe('employer board list', () => {
  const ATS = Object.keys(VERIFIED_BOARDS) as BoardAts[];

  it.each(ATS)('%s: verified boards are unique, valid and not retired', ats => {
    const slugs = VERIFIED_BOARDS[ats].map(b => b.slug.toLowerCase());
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.filter(s => RETIRED_BOARDS[ats].includes(s))).toEqual([]);
    expect(mergeBoards(ats, [])).toHaveLength(slugs.length);
  });

  it('merges the data file, dropping retired, repeated and URL-changing slugs', () => {
    const extra = mergeBoards('greenhouse', ['canva', 'Stripe', '../admin', { slug: 'newco', company: 'NewCo' }, null, 'plain'])
      .slice(VERIFIED_BOARDS.greenhouse.length);
    expect(extra).toEqual([{ slug: 'newco', company: 'NewCo' }, { slug: 'plain', company: null }]);
  });
});
