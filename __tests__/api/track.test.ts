import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { parseTouch, touchValue } from '@/lib/attribution';

// Shared mock so individual tests can override upsert behaviour
const mockUpsert = vi.fn().mockResolvedValue({ error: null });

const mockFrom = vi.fn((_table: string) => ({ upsert: mockUpsert }));

vi.mock('@/lib/auth-server', () => ({
  createSupabaseService: vi.fn().mockReturnValue({
    from: mockFrom,
  }),
}));

const mockCheckRateLimit = vi.fn(async () => false);
vi.mock('@/lib/rate-limit-db', () => ({
  checkRateLimit: mockCheckRateLimit,
}));

// Import after mocking
const { POST } = await import('@/app/api/track/route');

function makeRequest(body: object, ip = '1.2.3.4', consentCookie = 'cookies-consent=accepted-v2', headers = {}) {
  return new NextRequest('http://localhost/api/track', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
      ...(consentCookie ? { 'cookie': consentCookie } : {}),
      ...headers,
    },
  });
}

describe('POST /api/track', () => {
  beforeEach(() => {
    mockUpsert.mockResolvedValue({ error: null });
  });

  it('ignores old anonymous consent before recording a visit or counting a request', async () => {
    mockCheckRateLimit.mockClear();
    const res = await POST(makeRequest({ path: '/', sessionId: 'a'.repeat(32) }, '1.2.3.4', 'cookies-consent=accepted'));
    expect(res.status).toBe(204);
    expect(mockCheckRateLimit).not.toHaveBeenCalled();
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

  it('respects Do Not Track sent by the browser', async () => {
    mockUpsert.mockClear();
    const res = await POST(makeRequest({ path: '/', sessionId: SID }, '1.2.3.4', 'cookies-consent=accepted-v2', { dnt: '1' }));
    expect([res.status, res.headers.get('set-cookie')]).toEqual([204, null]);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('keeps app referrers, and drops ones that are not a site', async () => {
    await POST(makeRequest({ path: '/', sessionId: SID, referrer: 'android-app://com.linkedin.android/' }));
    expect(mockUpsert.mock.lastCall![0]).toMatchObject({ referrer: 'android-app://com.linkedin.android' });
    await POST(makeRequest({ path: '/', sessionId: SID, referrer: 'about:srcdoc' }));
    expect(mockUpsert.mock.lastCall![0]).toMatchObject({ referrer: null });
  });
});

const SID = 'abcdef1234567890abcdef1234567890';

describe('source cookie', () => {
  const track = async (body: object, cookie = '', headers = {}) =>
    (await POST(makeRequest({ path: '/', sessionId: SID, ...body }, '1.2.3.4', `cookies-consent=accepted-v2${cookie && `; hd_src=${encodeURIComponent(cookie)}`}`, headers))).cookies.get('hd_src');

  it('remembers where the visit came from for 30 days', async () => {
    const set = await track({ utmSource: 'reddit', utmCampaign: 'launch' });
    expect(parseTouch(set?.value)).toMatchObject({ tag: 'utm:reddit/launch' });
    expect(set).toMatchObject({ maxAge: 30 * 86_400, sameSite: 'lax', path: '/' });
  });

  it('starts as Direct, is replaced by a real source, and Direct never replaces that', async () => {
    const direct = await track({});
    expect(parseTouch(direct?.value)).toMatchObject({ tag: null });
    expect(parseTouch((await track({ utmSource: 'linkedin' }, direct!.value))?.value)).toMatchObject({ tag: 'utm:linkedin' });
    expect(await track({}, touchValue('utm:linkedin', Date.now()))).toBeUndefined();
  });

  it('keeps the first time a source was seen, so it stays earlier than the sign-up', async () => {
    expect(await track({ utmSource: 'reddit' }, touchValue('utm:reddit', Date.now() - 1000))).toBeUndefined();
  });

  it('is Secure over HTTPS', async () => {
    expect((await track({}, '', { 'x-forwarded-proto': 'https' }))?.secure).toBe(true);
  });

  it('is never set without consent', async () => {
    const res = await POST(makeRequest({ path: '/', sessionId: SID, utmSource: 'reddit' }, '1.2.3.4', 'cookies-consent=essential'));
    expect(res.headers.get('set-cookie')).toBeNull();
  });
});

describe('apply-link clicks', () => {
  const click = (extra = {}, consent?: string) => POST(makeRequest({ event: 'apply', sessionId: SID, url: 'https://boards.example/job?gh_jid=1', ...extra }, '1.2.3.4', consent));
  beforeEach(() => { mockFrom.mockClear(); mockUpsert.mockClear(); });

  it('saves one hashed row per job and visit, never as an application', async () => {
    expect((await click()).status).toBe(200);
    expect(mockFrom.mock.calls).toEqual([['apply_clicks']]);
    const [row, options] = mockUpsert.mock.lastCall!;
    expect(row).toEqual({ session_id: SID, job_key: expect.stringMatching(/^[0-9a-f]{64}$/) });
    expect(options).toEqual({ onConflict: 'session_id,job_key', ignoreDuplicates: true });
    await click({ url: 'https://boards.example/job?gh_jid=2' });
    expect(mockUpsert.mock.lastCall![0].job_key).not.toBe(row.job_key);
  });

  it('rejects anything that is not a web address, and anything without consent', async () => {
    for (const url of [undefined, '', 'javascript:alert(1)', 42]) expect((await click({ url })).status).toBe(400);
    expect((await click({}, 'cookies-consent=essential')).status).toBe(204);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('stays quiet before 045 is applied', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockUpsert.mockResolvedValueOnce({ error: { code: 'PGRST205', message: 'no table' } });
    expect((await click()).status).toBe(200);
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
