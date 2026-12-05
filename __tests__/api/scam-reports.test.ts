import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockGetUser       = vi.fn();
const mockUserFrom      = vi.fn();
const mockServiceFrom   = vi.fn();
const mockRequireAdmin  = vi.fn();
const mockCheckRateLimit = vi.fn();

vi.mock('@/lib/auth-server', () => ({
  createSupabaseServer:  vi.fn().mockImplementation(async () => ({ auth: { getUser: mockGetUser }, from: mockUserFrom })),
  createSupabaseService: vi.fn().mockImplementation(() => ({ from: mockServiceFrom })),
  requireAdmin:          mockRequireAdmin,
}));
vi.mock('@/lib/rate-limit-db', () => ({ checkRateLimit: mockCheckRateLimit }));

const { GET, POST } = await import('@/app/api/scam-reports/route');
const admin = await import('@/app/api/admin/scam-reports/route');

const VALID_UUID = '123e4567-e89b-12d3-a456-426614174000';
const REPORT = {
  sender_email: 'blessing.talentcoach980@gmail.com',
  description:  'Asked for my CV straight away and would not name the company.',
  red_flags:    ['no_company'],
};

function post(body: unknown) {
  return new NextRequest('http://localhost/api/scam-reports', {
    method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' },
  });
}

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://supabase.test');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key');
  [mockGetUser, mockUserFrom, mockServiceFrom, mockRequireAdmin, mockCheckRateLimit].forEach(m => m.mockReset());
  mockCheckRateLimit.mockResolvedValue(false);
});

describe('GET /api/scam-reports', () => {
  function chain(result: { data: unknown; error: unknown }) {
    const limit = vi.fn().mockResolvedValue(result);
    const order = vi.fn().mockReturnValue({ limit });
    const eq    = vi.fn().mockReturnValue({ order });
    const select = vi.fn().mockReturnValue({ eq, order });
    mockServiceFrom.mockReturnValue({ select });
    return { select, eq, limit };
  }

  it('reads only the public view', async () => {
    const c = chain({ data: [{ sender_email: 'a@b.com', report_count: 2 }], error: null });
    const res = await GET(new NextRequest('http://localhost/api/scam-reports'));
    expect(res.status).toBe(200);
    expect(mockServiceFrom).toHaveBeenCalledWith('public_scam_alerts');
    expect(c.select.mock.calls[0][0]).not.toContain('description');
    expect((await res.json()).alerts).toHaveLength(1);
  });

  it('looks up a normalised address', async () => {
    const c = chain({ data: [], error: null });
    await GET(new NextRequest('http://localhost/api/scam-reports?email=%20A@Gmail.COM'));
    expect(c.eq).toHaveBeenCalledWith('sender_email', 'a@gmail.com');
    expect(c.limit).toHaveBeenCalledWith(1);
  });

  it('rejects an invalid lookup', async () => {
    const res = await GET(new NextRequest('http://localhost/api/scam-reports?email=nope'));
    expect(res.status).toBe(400);
  });
});

describe('POST /api/scam-reports', () => {
  it('requires sign-in', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    expect((await POST(post(REPORT))).status).toBe(401);
  });

  it('enforces the daily limit', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    mockCheckRateLimit.mockResolvedValue(true);
    expect((await POST(post(REPORT))).status).toBe(429);
    expect(mockCheckRateLimit).toHaveBeenCalledWith('scam-report:u1', 86_400, 5);
  });

  it('validates the body', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    expect((await POST(post({ ...REPORT, sender_email: 'x' }))).status).toBe(400);
  });

  it('saves a pending report as the signed-in user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    const insert = vi.fn().mockResolvedValue({ error: null });
    mockUserFrom.mockReturnValue({ insert });
    const res = await POST(post({ ...REPORT, status: 'approved', reporter_id: 'someone-else' }));
    expect(res.status).toBe(201);
    const row = insert.mock.calls[0][0];
    expect(row.reporter_id).toBe('u1');
    expect(row).not.toHaveProperty('status');            // DB default 'pending'; RLS also enforces it
    expect(row.red_flags).toEqual(['no_company', 'free_email']);
  });

  it('returns 409 for a duplicate report', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    mockUserFrom.mockReturnValue({ insert: vi.fn().mockResolvedValue({ error: { code: '23505' } }) });
    expect((await POST(post(REPORT))).status).toBe(409);
  });
});

describe('admin /api/admin/scam-reports', () => {
  function patch(body: unknown) {
    return new NextRequest('http://localhost/api/admin/scam-reports', {
      method: 'PATCH', body: JSON.stringify(body), headers: { 'content-type': 'application/json' },
    });
  }

  it('forbids non-admins', async () => {
    mockRequireAdmin.mockResolvedValue(null);
    expect((await admin.GET()).status).toBe(403);
    expect((await admin.PATCH(patch({ id: VALID_UUID, action: 'approve' }))).status).toBe(403);
  });

  it('validates id and action', async () => {
    mockRequireAdmin.mockResolvedValue({ id: 'admin' });
    expect((await admin.PATCH(patch({ id: 'nope', action: 'approve' }))).status).toBe(400);
    expect((await admin.PATCH(patch({ id: VALID_UUID, action: 'publish-everything' }))).status).toBe(400);
  });

  it('approves a report', async () => {
    mockRequireAdmin.mockResolvedValue({ id: 'admin' });
    const maybeSingle = vi.fn().mockResolvedValue({ data: { id: VALID_UUID, status: 'approved' }, error: null });
    const update = vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ select: vi.fn().mockReturnValue({ maybeSingle }) }) });
    mockServiceFrom.mockReturnValue({ update });
    const res = await admin.PATCH(patch({ id: VALID_UUID, action: 'approve' }));
    expect(res.status).toBe(200);
    expect(update.mock.calls[0][0].status).toBe('approved');
    expect(update.mock.calls[0][0].reviewed_at).toEqual(expect.any(String));
  });

  it('returns 404 for an unknown report', async () => {
    mockRequireAdmin.mockResolvedValue({ id: 'admin' });
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    mockServiceFrom.mockReturnValue({ update: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ select: vi.fn().mockReturnValue({ maybeSingle }) }) }) });
    expect((await admin.PATCH(patch({ id: VALID_UUID, action: 'reject' }))).status).toBe(404);
  });
});
