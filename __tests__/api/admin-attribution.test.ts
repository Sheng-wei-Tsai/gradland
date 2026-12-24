import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import type { AttributionReport } from '@/lib/attribution';

const requireAdmin = vi.fn();
const rpc = vi.fn();
const results: Record<string, unknown> = {};
const pages = vi.fn();
const from = vi.fn((table: string) => {
  const q: Record<string, unknown> = { then: (ok: (v: unknown) => void) => ok(results[table]) };
  for (const m of ['select', 'gte', 'order', 'limit']) q[m] = () => q;
  q.range = pages;
  return q;
});
vi.mock('@/lib/auth-server', () => ({ requireAdmin, createSupabaseService: () => ({ rpc, from }) }));

const { GET } = await import('@/app/api/admin/attribution/route');
const load = async (days = '30') => {
  const res = await GET(new NextRequest(`http://localhost/api/admin/attribution?days=${days}`));
  return { status: res.status, body: await res.json() as AttributionReport };
};

const counts = { visits: 40, jobs: 20, applyVisits: 4, applyClicks: 9, signups: 3, savers: 2, saves: 7, applicants: 1, confirmed: 2, unconfirmed: 1 };
const full = {
  days: 30, confirmations: true, signupsSince: null, clicksSince: null,
  rows: [{ tag: 'utm:reddit/launch', ...counts }], unlinked: { ...counts, visits: 0 }, earlier: { savers: 1, saves: 2, applicants: 0, confirmed: 0 },
};
const missing = { data: null, error: { code: 'PGRST202', message: 'no function' } };
const ok = { data: [], error: null };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  requireAdmin.mockResolvedValue({ id: 'admin' });
  rpc.mockResolvedValue({ data: full, error: null });
  Object.assign(results, { job_applications: ok, network_success_stories: ok, profiles: { count: 6, error: null } });
  pages.mockResolvedValue(ok);
});

describe('GET /api/admin/attribution', () => {
  it('refuses non-admins before reading anything', async () => {
    requireAdmin.mockResolvedValue(null);
    expect((await load()).status).toBe(403);
    expect(rpc).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });

  it.each([['7', 7], ['90', 90], ['5000', 30]])('period %s reads %i days', async (days, n) => {
    await load(days);
    expect(rpc).toHaveBeenCalledWith('admin_channel_stats', { p_days: n });
  });

  it('returns the full funnel once everything is applied', async () => {
    const { body } = await load();
    expect(body).toMatchObject({ pending: [], truncated: false, earlier: { saves: 2 } });
    expect(body.rows[0]).toEqual({ tag: 'utm:reddit/launch', ...counts });
  });

  it('without 043, leaves confirmed applications unmeasured rather than zero', async () => {
    rpc.mockResolvedValue({ data: { ...full, confirmations: false }, error: null });
    results.job_applications = { data: null, error: { code: '42703', message: 'no column' } };
    const { body } = await load();
    expect(body.pending).toEqual(['043']);
    expect(body.rows[0]).toMatchObject({ applyClicks: 9, signups: 3, saves: 7, applicants: null, confirmed: null });
    expect(body.unlinked).toMatchObject({ confirmed: null });
    expect(body.earlier).toMatchObject({ saves: 2, confirmed: null });
  });

  it('without 045, still reports visits by source and total sign-ups', async () => {
    rpc.mockResolvedValue(missing);
    results.job_applications = { data: null, error: { code: '42703', message: 'no column' } };
    results.network_success_stories = { data: null, error: { code: 'PGRST205', message: 'no table' } };
    const view = (n: number, referrer: string | null) => ({ session_id: `s${n}`, path: '/jobs', referrer, created_at: '2026-12-24T00:00:00Z' });
    pages.mockResolvedValueOnce({ data: Array.from({ length: 1000 }, (_, i) => view(i, 'utm:reddit/launch')), error: null })
      .mockResolvedValueOnce({ data: [view(5000, null)], error: null });
    const { status, body } = await load('7');
    expect(status).toBe(200);
    expect(body).toMatchObject({ days: 7, pending: ['043', '044', '045'], truncated: false, earlier: null });
    expect(body.rows[0]).toMatchObject({ tag: 'utm:reddit/launch', visits: 1000, jobs: 1000, signups: null, applyClicks: null, saves: null });
    expect(body.unlinked).toMatchObject({ signups: 6, saves: null });
  });

  it('says when the pre-045 numbers are cut short', async () => {
    rpc.mockResolvedValue(missing);
    pages.mockResolvedValue({ data: Array.from({ length: 1000 }, (_, i) => ({ session_id: `${i}`, path: '/', referrer: null, created_at: '2026-12-24T00:00:00Z' })), error: null });
    expect((await load()).body.truncated).toBe(true);
    expect(pages.mock.calls.length).toBeLessThanOrEqual(10);
  });

  it('returns 500 instead of zeros when a query really fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { code: '57014', message: 'timeout' } });
    expect((await load()).status).toBe(500);
    rpc.mockResolvedValue(missing);
    pages.mockResolvedValue({ data: null, error: { code: '57014', message: 'timeout' } });
    expect((await load()).status).toBe(500);
  });

  it('never returns anything that identifies a person', async () => {
    expect(JSON.stringify((await load()).body)).not.toMatch(/user_id|email|session_id|full_name/);
  });
});
