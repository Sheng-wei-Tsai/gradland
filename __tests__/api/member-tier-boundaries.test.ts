import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { mockGetUser, mockProfileMaybeSingle, mockServiceFrom } = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockProfileMaybeSingle: vi.fn(),
  mockServiceFrom: vi.fn(),
}));

vi.mock('@/lib/auth-server', async () => {
  const actual = await vi.importActual<typeof import('@/lib/auth-server')>('@/lib/auth-server');
  return {
    ...actual,
    createSupabaseServer: vi.fn().mockImplementation(async () => ({
      auth: { getUser: mockGetUser },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: mockProfileMaybeSingle,
          }),
        }),
      }),
    })),
    createSupabaseService: vi.fn().mockImplementation(() => ({
      from: mockServiceFrom,
      rpc: vi.fn().mockResolvedValue({ data: null, error: { message: 'rpc stub' } }),
    })),
  };
});

const { GET: getAdminUsers } = await import('@/app/api/admin/users/route');
const { GET: getAdminScamReports, PATCH: patchAdminScamReports } = await import('@/app/api/admin/scam-reports/route');
const { GET: getAnalyticsSummary } = await import('@/app/api/analytics/summary/route');
const { POST: postAnalyticsInsights } = await import('@/app/api/analytics/ai-insights/route');
const { POST: postVisaPathway } = await import('@/app/api/visa/pathway/route');

function makeReq(url: string, method = 'GET', body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: {
      origin: 'http://localhost:3000',
      host: 'localhost:3000',
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

function setSyntheticSession(role: 'anon' | 'free' | 'pro' | 'expired_pro' | 'admin') {
  if (role === 'anon') {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    mockProfileMaybeSingle.mockResolvedValue({ data: null, error: null });
    return;
  }
  mockGetUser.mockResolvedValue({
    data: { user: { id: `user-${role}`, email: `${role}@example.com` } },
    error: null,
  });
  mockProfileMaybeSingle.mockResolvedValue({
    data: { role: role === 'admin' ? 'admin' : 'user' },
    error: null,
  });

  const subRow =
    role === 'pro'
      ? { subscription_tier: 'pro', subscription_expires_at: new Date(Date.now() + 86_400_000).toISOString() }
      : role === 'expired_pro'
        ? { subscription_tier: 'pro', subscription_expires_at: new Date(Date.now() - 86_400_000).toISOString() }
        : role === 'admin'
          ? { subscription_tier: 'admin', subscription_expires_at: null }
          : { subscription_tier: 'free', subscription_expires_at: null };

  mockServiceFrom.mockImplementation((table: string) => {
    if (table === 'profiles') {
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: subRow, error: null }),
          }),
        }),
      };
    }
    if (table === 'api_usage') {
      return {
        select: () => ({
          eq: () => ({
            gte: vi.fn().mockResolvedValue({ count: 0, error: null }),
            eq: () => ({ gte: vi.fn().mockResolvedValue({ count: 0, error: null }) }),
          }),
        }),
        insert: vi.fn().mockResolvedValue({ error: null }),
      };
    }
    return {
      select: () => ({ order: () => ({ limit: vi.fn().mockResolvedValue({ data: [], error: null }) }) }),
    };
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Admin route boundaries for Free and Pro non-admin members', () => {
  for (const tier of ['anon', 'free', 'pro'] as const) {
    it(`blocks ${tier} session from admin users, scam reports, analytics summary, and analytics AI insights`, async () => {
      setSyntheticSession(tier);

      const resUsers = await getAdminUsers(makeReq('http://localhost:3000/api/admin/users?page=1'));
      expect(resUsers.status).toBe(403);

      const resScamGet = await getAdminScamReports();
      expect(resScamGet.status).toBe(403);

      const resScamPatch = await patchAdminScamReports(
        makeReq('http://localhost:3000/api/admin/scam-reports', 'PATCH', {
          id: '11111111-1111-4111-8111-111111111111',
          action: 'approve',
        }),
      );
      expect(resScamPatch.status).toBe(403);

      const resAnalytics = await getAnalyticsSummary();
      expect(resAnalytics.status).toBe(403);

      const resInsights = await postAnalyticsInsights(
        makeReq('http://localhost:3000/api/analytics/ai-insights', 'POST', { overview: { totalViews: 1, uniqueSessions: 1 } }),
      );
      expect(resInsights.status).toBe(403);
    });
  }
});

describe('Free vs Pro vs Expired Pro gating on Visa Pathway Planner', () => {
  const validPayload = {
    currentVisa: 'graduate',
    anzsco: '261313',
    ageBracket: '25-32',
    experienceYears: 2,
    auExperienceYears: 1,
    englishLevel: 'proficient',
    educationLevel: 'bachelor-or-master',
    salary: 85000,
    state: 'NSW',
    partner: 'single-or-au-partner',
  };

  it('returns 401 for anonymous, 403 for free and expired Pro, and 200 with scored pathways for active Pro', async () => {
    setSyntheticSession('anon');
    expect((await postVisaPathway(makeReq('http://localhost:3000/api/visa/pathway', 'POST', validPayload))).status).toBe(401);

    setSyntheticSession('free');
    expect((await postVisaPathway(makeReq('http://localhost:3000/api/visa/pathway', 'POST', validPayload))).status).toBe(403);

    setSyntheticSession('expired_pro');
    expect((await postVisaPathway(makeReq('http://localhost:3000/api/visa/pathway', 'POST', validPayload))).status).toBe(403);

    setSyntheticSession('pro');
    const proRes = await postVisaPathway(makeReq('http://localhost:3000/api/visa/pathway', 'POST', validPayload));
    expect(proRes.status).toBe(200);
    const body = await proRes.json();
    expect(body.analysis.pathways).toHaveLength(5);
    expect(body.analysis.points.base).toBeGreaterThanOrEqual(65);
  });
});
