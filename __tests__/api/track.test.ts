import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Shared mock so individual tests can override upsert behaviour
const mockUpsert = vi.fn().mockResolvedValue({ error: null });

vi.mock('@/lib/auth-server', () => ({
  createSupabaseService: vi.fn().mockReturnValue({
    from: () => ({ upsert: mockUpsert }),
  }),
}));

const mockCheckRateLimit = vi.fn(async () => false);
vi.mock('@/lib/rate-limit-db', () => ({
  checkRateLimit: mockCheckRateLimit,
}));

// Import after mocking
const { POST } = await import('@/app/api/track/route');

function makeRequest(body: object, ip = '1.2.3.4', consentCookie = 'cookies-consent=accepted') {
  return new NextRequest('http://localhost/api/track', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
      ...(consentCookie ? { 'cookie': consentCookie } : {}),
    },
  });
}

describe('POST /api/track', () => {
  beforeEach(() => {
    mockUpsert.mockResolvedValue({ error: null });
  });

  it('returns 204 when cookies-consent cookie is absent', async () => {
    const req = makeRequest({ path: '/blog', sessionId: 'abcdef1234567890abcdef1234567890' }, '1.2.3.4', '');
    const res = await POST(req);
    expect(res.status).toBe(204);
  });

  it('returns 204 when cookies-consent cookie has a non-accepted value', async () => {
    const req = makeRequest({ path: '/blog', sessionId: 'abcdef1234567890abcdef1234567890' }, '1.2.3.4', 'cookies-consent=denied');
    const res = await POST(req);
    expect(res.status).toBe(204);
  });

  it('returns 400 when sessionId is missing', async () => {
    const res = await POST(makeRequest({ path: '/blog' }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when sessionId format is invalid', async () => {
    const res = await POST(makeRequest({ path: '/blog', sessionId: 'bad!' }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when path is missing', async () => {
    const res = await POST(makeRequest({ sessionId: 'abc123abc123abc123abc123abc12312' }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when path does not start with /', async () => {
    const res = await POST(makeRequest({ path: 'noslash', sessionId: 'abc123abc123abc123abc123abc12312' }));
    expect(res.status).toBe(400);
  });

  it('accepts a valid UUID-like sessionId', async () => {
    const res = await POST(makeRequest({
      path: '/blog',
      sessionId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    }));
    const body = await res.json();
    expect(res.status).not.toBe(400);
    expect(body).toHaveProperty('ok');
  });

  it('accepts a valid 32-char hex sessionId', async () => {
    const res = await POST(makeRequest({
      path: '/learn',
      sessionId: 'abcdef1234567890abcdef1234567890',
    }));
    const body = await res.json();
    expect(res.status).not.toBe(400);
    expect(body.ok).toBe(true);
  });

  it('returns 429 when rate limit is exceeded', async () => {
    mockCheckRateLimit.mockResolvedValueOnce(true);
    const res = await POST(makeRequest({ path: '/blog', sessionId: 'abcdef1234567890abcdef1234567890' }, '7.7.7.7'));
    expect(res.status).toBe(429);
  });

  it('saves the campaign in the referrer column, ahead of the referring site', async () => {
    const sessionId = 'abcdef1234567890abcdef1234567893';
    await POST(makeRequest({ path: '/jobs', sessionId, referrer: 'https://www.reddit.com/r/x', utmSource: 'Reddit', utmCampaign: 'launch' }));
    expect(mockUpsert.mock.lastCall![0]).toMatchObject({ path: '/jobs', referrer: 'utm:reddit/launch' });
    await POST(makeRequest({ path: '/jobs', sessionId, referrer: 'https://www.reddit.com/r/x', utmSource: { bad: 1 } }));
    expect(mockUpsert.mock.lastCall![0]).toMatchObject({ referrer: 'https://www.reddit.com' });
  });

  it('saves no campaign without consent', async () => {
    mockUpsert.mockClear();
    const res = await POST(makeRequest({ path: '/jobs', sessionId: 'abcdef1234567890abcdef1234567894', utmSource: 'reddit' }, '1.2.3.4', ''));
    expect(res.status).toBe(204);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('returns 500 when Supabase upsert throws (surfaces to observability)', async () => {
    mockUpsert.mockRejectedValueOnce(new Error('connection refused'));
    const res = await POST(makeRequest({
      path: '/blog',
      sessionId: 'abcdef1234567890abcdef1234567891',
    }, '8.8.8.8'));
    expect(res.status).toBe(500);
  });

  it('logs console.error when Supabase upsert returns an error object', async () => {
    mockUpsert.mockResolvedValueOnce({ error: { message: 'DB constraint violation' } });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const res = await POST(makeRequest({
      path: '/blog',
      sessionId: 'abcdef1234567890abcdef1234567892',
    }));
    expect(res.status).toBe(200);
    expect(errorSpy).toHaveBeenCalledWith('[track] page_views upsert failed:', 'DB constraint violation');
    errorSpy.mockRestore();
  });
});
