import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// ── Chainable Supabase mock that records every builder call ──────────────────
type Call = [string, unknown[]];
let calls: Call[][] = [];
let listResult: { data: unknown[] | null; count: number | null; error: { message: string } | null };
let latestResult: { data: unknown };

function builder(index: number) {
  const recorded: Call[] = [];
  calls[index] = recorded;
  const b: Record<string, unknown> = {};
  for (const m of ['select', 'gt', 'gte', 'eq', 'in', 'or', 'order', 'limit']) {
    b[m] = (...args: unknown[]) => { recorded.push([m, args]); return b; };
  }
  b.range = (...args: unknown[]) => { recorded.push(['range', args]); return Promise.resolve(listResult); };
  b.maybeSingle = () => Promise.resolve(latestResult);
  return b;
}

let fromCount = 0;
vi.mock('@/lib/auth-server', () => ({
  createSupabaseServer: vi.fn(async () => ({ from: vi.fn(() => builder(fromCount++)) })),
}));
vi.mock('@/lib/rate-limit-db', () => ({ checkRateLimit: vi.fn(async () => false) }));

const { GET } = await import('@/app/api/jobs/route');

const req = (params: Record<string, string> = {}) =>
  new NextRequest(`http://localhost/api/jobs?${new URLSearchParams(params)}`);
const listCalls = () => calls[0];
const has = (method: string, ...args: unknown[]) =>
  listCalls().some(([m, a]) => m === method && JSON.stringify(a.slice(0, args.length)) === JSON.stringify(args));

const ROW = {
  id: 'job-1', title: 'Graduate Software Engineer', company: 'Canva', location: 'Sydney NSW',
  state: 'NSW', is_remote: false, description: 'x'.repeat(5000), salary: '$90k – $110k',
  salary_min: 90000, salary_max: 110000, url: 'https://boards.greenhouse.io/canva/jobs/1',
  posted_at: '2026-12-07T00:00:00Z', employment_type: 'full-time', seniority: 'graduate',
  work_rights: 'unspecified', sponsor_signal: false, sponsor_confirmed: false,
  primary_source: 'greenhouse', source: 'greenhouse',
  sources: [{ name: 'greenhouse', label: 'Greenhouse', apply_url: 'https://boards.greenhouse.io/canva/jobs/1' }],
  publisher: null,
};

beforeEach(() => {
  calls = []; fromCount = 0;
  listResult = { data: [ROW], count: 1, error: null };
  latestResult = { data: { last_seen_at: '2026-12-08T08:00:00Z' } };
});

describe('GET /api/jobs', () => {
  it('matches either word in "cloud|devops", and still needs every other word', async () => {
    await GET(req({ q: 'cloud|devops engineer' }));
    expect(has('or', 'title.ilike.%cloud%,company.ilike.%cloud%,title.ilike.%devops%,company.ilike.%devops%')).toBe(true);
    expect(has('or', 'title.ilike.%engineer%,company.ilike.%engineer%')).toBe(true);
  });

  it('returns newest-first jobs with an exact total and last-updated time', async () => {
    const res = await GET(req());
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ total: 1, page: 1, pageSize: 25, hasMore: false, lastUpdated: '2026-12-08T08:00:00Z' });
    expect(body.jobs[0]).toMatchObject({ id: 'job-1', title: 'Graduate Software Engineer', posted_at: '2026-12-07T00:00:00Z' });
    expect(has('order', 'posted_at', { ascending: false })).toBe(true);
    expect(listCalls().find(([m]) => m === 'select')?.[1][1]).toEqual({ count: 'exact' });
    expect(listCalls().some(([m, a]) => m === 'gt' && a[0] === 'expires_at')).toBe(true);
  });

  it('truncates long descriptions in list payloads', async () => {
    const body = await (await GET(req())).json();
    expect(body.jobs[0].description).toHaveLength(4000);
  });

  it('matches each keyword against title or company', async () => {
    await GET(req({ q: 'react developer' }));
    expect(has('or', 'title.ilike.%react%,company.ilike.%react%')).toBe(true);
    expect(has('or', 'title.ilike.%developer%,company.ilike.%developer%')).toBe(true);
  });

  it('strips PostgREST syntax characters from keywords', async () => {
    await GET(req({ q: 'dev,id.is.null) (x' }));
    const ors = listCalls().filter(([m]) => m === 'or').map(([, a]) => String(a[0]));
    expect(ors.every(o => !o.includes('(') && !o.includes(')') && (o.match(/,/g) ?? []).length === 1)).toBe(true);
  });

  it('filters by state, accepting city names', async () => {
    await GET(req({ location: 'Brisbane' }));
    expect(has('eq', 'state', 'QLD')).toBe(true);
  });

  it('includes remote roles alongside a state when remote=1', async () => {
    await GET(req({ location: 'VIC', remote: '1' }));
    expect(has('or', 'state.eq.VIC,is_remote.eq.true')).toBe(true);
  });

  it('applies entry-level, visa-holder, type and posted filters', async () => {
    await GET(req({ level: 'entry', rights: 'visa', type: 'contract', posted: '7' }));
    expect(has('in', 'seniority', ['intern', 'graduate', 'junior'])).toBe(true);
    expect(has('in', 'work_rights', ['sponsorship', 'work_rights'])).toBe(true);
    expect(has('eq', 'employment_type', 'contract')).toBe(true);
    expect(listCalls().some(([m, a]) => m === 'gte' && a[0] === 'posted_at')).toBe(true);
  });

  it('filters sponsorship roles from the ad text, not employer history', async () => {
    await GET(req({ rights: 'sponsor' }));
    expect(has('eq', 'work_rights', 'sponsorship')).toBe(true);
    expect(has('eq', 'sponsor_signal', true)).toBe(false);
  });

  it('can list ads that never stated work rights', async () => {
    await GET(req({ rights: 'unspecified' }));
    expect(has('in', 'work_rights', ['unspecified'])).toBe(true);
  });

  it('counts only jobs first seen after `since`, and says which time it used', async () => {
    const since = new Date(Date.now() - 3 * 86_400_000).toISOString();
    const body = await (await GET(req({ since }))).json();
    expect(has('gt', 'first_seen_at', since)).toBe(true);
    expect(body.since).toBe(since);
  });

  it('rejects a `since` that is invalid, in the future or too old, so the total is not read as new jobs', async () => {
    const days = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
    for (const since of ['yesterday', days(1), days(-91), `${days(-1)}' or 1=1 --`]) {
      calls = []; fromCount = 0;
      const body = await (await GET(req({ since }))).json();
      expect(listCalls().some(([, a]) => a[0] === 'first_seen_at')).toBe(false);
      expect(body.since).toBeNull();
    }
  });

  it('ignores invalid filter values instead of passing them to the database', async () => {
    await GET(req({ type: 'drop table', rights: 'x', posted: '999', salary_min: 'abc', location: 'Mars' }));
    expect(listCalls().some(([m]) => m === 'eq')).toBe(false);
    expect(listCalls().some(([m, a]) => m === 'gte' && a[0] === 'posted_at')).toBe(false);
  });

  it('sorts by salary when asked', async () => {
    await GET(req({ sort: 'salary' }));
    expect(has('order', 'salary_max', { ascending: false, nullsFirst: false })).toBe(true);
  });

  it('paginates with range and reports hasMore', async () => {
    listResult = { data: [ROW], count: 60, error: null };
    const body = await (await GET(req({ page: '2' }))).json();
    expect(has('range', 25, 49)).toBe(true);
    expect(body.hasMore).toBe(true);
  });

  it('returns 503 with a friendly message when the database errors', async () => {
    listResult = { data: null, count: null, error: { message: 'boom' } };
    const res = await GET(req());
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/temporarily unavailable/);
  });
});
