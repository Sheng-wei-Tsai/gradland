import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockGetUser = vi.fn();
const mockFrom = vi.fn();

vi.mock('@/lib/auth-server', () => ({
  createSupabaseServer: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  })),
}));

vi.mock('@/lib/safety', () => ({
  assertSameOrigin: vi.fn(() => null),
}));

const { POST, PATCH } = await import('@/app/api/dashboard/applications/route');

function req(method: string, body: object) {
  return new NextRequest('http://localhost/api/dashboard/applications', {
    method,
    headers: { 'content-type': 'application/json', origin: 'http://localhost' },
    body: JSON.stringify(body),
  });
}

function chain(result: { data?: unknown; error?: unknown }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c: any = {};
  c.select = vi.fn().mockReturnValue(c);
  c.eq = vi.fn().mockReturnValue(c);
  c.limit = vi.fn().mockReturnValue(c);
  c.maybeSingle = vi.fn().mockResolvedValue({ data: result.data ?? null, error: result.error ?? null });
  c.insert = vi.fn().mockReturnValue(c);
  c.update = vi.fn().mockReturnValue(c);
  c.order = vi.fn().mockReturnValue(c);
  return c;
}

describe('POST /api/dashboard/applications', () => {
  beforeEach(() => {
    mockGetUser.mockReset();
    mockFrom.mockReset();
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
  });

  it('rejects a write that is not an explicit confirmation', async () => {
    const res = await POST(req('POST', { job_id: 'j1', title: 'Dev', company: 'Co', url: 'https://example.com' }));
    expect(res.status).toBe(400);
  });

  it('does not overwrite an interview when the same job is confirmed again', async () => {
    const existing = {
      id: '00000000-0000-0000-0000-000000000001',
      job_id: 'j1', title: 'Dev', company: 'Co', url: 'https://example.com',
      status: 'interview', applied_at: '2026-12-01', confirmed: true, ever_interviewed: true,
    };
    mockFrom.mockImplementation((table: string) => {
      if (table === 'job_application_events') return chain({ data: null });
      return chain({ data: existing });
    });
    const res = await POST(req('POST', {
      confirm: true, job_id: 'j1', title: 'Dev', company: 'Co', url: 'https://example.com',
    }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.unchanged).toBe(true);
    expect(body.application.status).toBe('interview');
  });
});

describe('PATCH /api/dashboard/applications', () => {
  beforeEach(() => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
  });

  it('records offer without inventing an interview', async () => {
    const current = {
      id: '00000000-0000-0000-0000-000000000001',
      job_id: 'j1', title: 'Dev', company: 'Co', url: 'https://example.com',
      status: 'applied', applied_at: '2026-12-01', confirmed: true,
    };
    const updated = { ...current, status: 'offer', ever_offered: true, offer_at: '2026-12-18T00:00:00Z' };
    const updates: unknown[] = [];
    mockFrom.mockImplementation((table: string) => {
      const c = chain({ data: table === 'job_applications' ? current : null });
      c.update = vi.fn().mockImplementation((patch: unknown) => {
        updates.push(patch);
        c.maybeSingle = vi.fn().mockResolvedValue({ data: updated, error: null });
        return c;
      });
      return c;
    });

    const res = await PATCH(req('PATCH', { id: current.id, status: 'offer' }));
    expect(res.status).toBe(200);
    expect(updates[0]).toMatchObject({ status: 'offer', ever_offered: true });
    expect((updates[0] as { ever_interviewed?: boolean }).ever_interviewed).toBeUndefined();
  });
});
