import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// ── Auth mock ──────────────────────────────────────────────────────────────────
const mockRequireAdmin = vi.fn();
const mockRpc          = vi.fn();
const mockRange        = vi.fn();
const query = { select: () => query, like: () => query, gte: () => query, order: () => query, range: mockRange };

vi.mock('@/lib/auth-server', () => ({
  requireAdmin:          mockRequireAdmin,
  createSupabaseService: vi.fn().mockReturnValue({ rpc: mockRpc, from: () => query }),
}));

// ── Subscription mock (ai-insights) ───────────────────────────────────────────
const mockCheckEndpointRateLimit = vi.fn().mockResolvedValue(true);
const mockRecordUsage            = vi.fn().mockResolvedValue(undefined);

vi.mock('@/lib/subscription', () => ({
  checkEndpointRateLimit: mockCheckEndpointRateLimit,
  recordUsage:            mockRecordUsage,
  rateLimitResponse: () =>
    new Response(
      JSON.stringify({ error: 'Rate limit exceeded' }),
      { status: 429, headers: { 'content-type': 'application/json' } },
    ),
}));

// ── OpenAI mock (ai-insights) ─────────────────────────────────────────────────
const mockCreate = vi.fn();

vi.mock('openai', () => ({
  default: vi.fn().mockImplementation(function MockOpenAI() {
    return { chat: { completions: { create: mockCreate } } };
  }),
}));

// ── Route imports ─────────────────────────────────────────────────────────────
const { GET: summaryGET }      = await import('@/app/api/analytics/summary/route');
const { POST: aiInsightsPOST } = await import('@/app/api/analytics/ai-insights/route');

const ADMIN_USER = { id: 'admin-id', email: 'admin@test.com' };

// =============================================================================
// GET /api/analytics/summary
// =============================================================================
describe('GET /api/analytics/summary', () => {
  beforeEach(() => {
    mockRequireAdmin.mockReset();
    mockRpc.mockReset();
    mockRange.mockReset().mockResolvedValue({ data: [], error: null });
  });

  it('returns 403 when caller is not an admin', async () => {
    mockRequireAdmin.mockResolvedValue(null);
    const res  = await summaryGET();
    const body = await res.json();
    expect(res.status).toBe(403);
    expect(body.error).toBe('Forbidden');
  });

  it('maps the SQL stats to the analytics page shape', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    mockRpc.mockResolvedValue({ error: null, data: {
      visits: { sessions: 2, views: 3 },
      daily: [{ date: '2026-05-01', views: 1, sessions: 1, signups: 0 }, { date: '2026-05-02', views: 2, sessions: 1, signups: 1 }],
      topPages: [{ label: '/jobs', count: 3 }], referrers: [{ label: 'Direct', count: 2 }],
      countries: [{ label: 'AU', count: 2 }], devices: [{ label: 'mobile', count: 2 }],
    } });
    mockRange.mockResolvedValue({ error: null, data: [{ referrer: 'utm:reddit/launch', path: '/jobs', session_id: 'a' }] });
    const res = await summaryGET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      overview: { totalViews: 3, uniqueSessions: 2, topDay: { date: '2026-05-02', views: 2 } },
      daily: [{ date: '2026-05-01', views: 1 }, { date: '2026-05-02', views: 2 }],
      campaigns: { rows: [{ label: 'reddit · launch', visits: 1, jobs: 1, signIn: 0, dashboard: 0 }], truncated: false },
      topPages: [{ path: '/jobs', count: 3 }], referrers: [{ source: 'Direct', count: 2 }],
      countries: [{ country: 'AU', count: 2 }], devices: { mobile: 2, tablet: 0, desktop: 0 },
    });
  });

  it('reads past the 1000-row limit, and still answers when the campaign query fails', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    mockRpc.mockResolvedValue({ error: null, data: { visits: { sessions: 0, views: 0 }, daily: [], topPages: [], referrers: [], countries: [], devices: [] } });
    const page = (n: number, from: number) => ({ error: null, data: Array.from({ length: n }, (_, i) => ({ referrer: 'utm:x', path: '/', session_id: `${from + i}` })) });
    mockRange.mockResolvedValueOnce(page(1000, 0)).mockResolvedValueOnce(page(5, 1000));
    expect((await (await summaryGET()).json()).campaigns).toMatchObject({ rows: [{ label: 'x', visits: 1005 }], truncated: false });

    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    mockRange.mockResolvedValue({ data: null, error: { message: 'boom' } });
    const res = await summaryGET();
    expect(res.status).toBe(200);
    expect((await res.json()).campaigns).toBeNull();
  });

  it('returns 500 instead of zeros when the query fails', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    mockRpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    expect((await summaryGET()).status).toBe(500);
  });
});

// =============================================================================
// POST /api/analytics/ai-insights
// =============================================================================
describe('POST /api/analytics/ai-insights', () => {
  const url = 'http://localhost/api/analytics/ai-insights';

  function makeRawPost(body: string) {
    return new NextRequest(url, {
      method:  'POST',
      body,
      headers: { 'content-type': 'application/json' },
    });
  }

  function makePost(body: object) {
    return makeRawPost(JSON.stringify(body));
  }

  const validPayload = {
    overview:  { totalViews: 100, uniqueSessions: 50, topDay: { date: '2026-05-01', views: 20 } },
    topPages:  [{ path: '/jobs', count: 40 }],
    referrers: [{ source: 'Google', count: 30 }],
    countries: [{ country: 'AU', count: 60 }],
    devices:   { desktop: 70, mobile: 25, tablet: 5 },
  };

  beforeEach(() => {
    mockRequireAdmin.mockReset();
    mockCheckEndpointRateLimit.mockResolvedValue(true);
    mockRecordUsage.mockResolvedValue(undefined);
    mockCreate.mockReset();
  });

  it('returns 403 when caller is not an admin', async () => {
    mockRequireAdmin.mockResolvedValue(null);
    const res  = await aiInsightsPOST(makePost(validPayload));
    const body = await res.json();
    expect(res.status).toBe(403);
    expect(body.error).toBe('Forbidden');
  });

  it('returns 429 when rate limit is exceeded', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    mockCheckEndpointRateLimit.mockResolvedValue(false);
    const res = await aiInsightsPOST(makePost(validPayload));
    expect(res.status).toBe(429);
  });

  it('returns 413 when payload exceeds 50 KB', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    const oversized = 'x'.repeat(51 * 1024);
    const res  = await aiInsightsPOST(makeRawPost(oversized));
    const body = await res.json();
    expect(res.status).toBe(413);
    expect(body.error).toBe('Payload too large');
  });

  it('returns 400 on invalid JSON body', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    const res  = await aiInsightsPOST(makeRawPost('{not valid json'));
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toBe('Invalid JSON');
  });

  it('returns 200 with suggestions array on valid payload', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    const suggestions = [
      { title: 'Expand job listings', insight: 'High traffic on /jobs', action: 'Add 20 more job cards' },
    ];
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(suggestions) } }],
    });

    const res  = await aiInsightsPOST(makePost(validPayload));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.suggestions).toEqual(suggestions);
    expect(mockRecordUsage).toHaveBeenCalledWith(ADMIN_USER.id, 'analytics/ai-insights');
  });

  it('returns suggestions array even when OpenAI response is not parseable JSON', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: 'plain text, not JSON' } }],
    });

    const res  = await aiInsightsPOST(makePost(validPayload));
    const body = await res.json();
    expect(res.status).toBe(200);
    // Route falls back to a parse-error suggestion object
    expect(Array.isArray(body.suggestions)).toBe(true);
    expect(body.suggestions[0]).toHaveProperty('title');
  });

  it('returns 502 when OpenAI throws', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    mockCreate.mockRejectedValue(new Error('OpenAI down'));

    const res  = await aiInsightsPOST(makePost(validPayload));
    const body = await res.json();
    expect(res.status).toBe(502);
    expect(body.error).toBe('Failed to generate insights');
  });

  it('returns 503 when OPENAI_API_KEY is missing', async () => {
    mockRequireAdmin.mockResolvedValue(ADMIN_USER);
    const savedKey = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    const res  = await aiInsightsPOST(makePost(validPayload));
    const body = await res.json();
    expect(res.status).toBe(503);
    expect(body.error).toBe('OpenAI API not configured');
    process.env.OPENAI_API_KEY = savedKey;
  });
});
