import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { touchValue } from '@/lib/attribution';

const getUser = vi.fn();
const upsert = vi.fn();
const from = vi.fn((_table: string) => ({ upsert }));
vi.mock('@/lib/auth-server', () => ({
  createSupabaseServer: async () => ({ auth: { getUser } }),
  createSupabaseService: () => ({ from }),
}));
const limited = vi.fn(async () => false);
vi.mock('@/lib/rate-limit-db', () => ({ checkRateLimit: limited }));

const { POST } = await import('@/app/api/auth/attribution/route');

const landed = Date.parse('2026-12-24T00:00:00Z');
const created = (ms: number) => getUser.mockResolvedValue({ data: { user: { id: 'u1', created_at: new Date(landed + ms).toISOString() } } });
const claim = ({ consent = 'accepted-v2', cookie = touchValue('utm:reddit/launch', landed) as string | null, headers = {}, body = '' } = {}) =>
  POST(new NextRequest('http://localhost/api/auth/attribution', {
    method: 'POST', body: body || undefined,
    headers: { cookie: [`cookies-consent=${consent}`, cookie && `hd_src=${encodeURIComponent(cookie)}`].filter(Boolean).join('; '), ...headers },
  }));

beforeEach(() => {
  vi.clearAllMocks();
  upsert.mockResolvedValue({ error: null });
  created(5 * 60_000);
});

describe('POST /api/auth/attribution', () => {
  it('records the source of a new account, without replacing an earlier one', async () => {
    const res = await claim();
    expect(await res.json()).toEqual({ recorded: true });
    expect(from).toHaveBeenCalledWith('signup_attribution');
    expect(upsert).toHaveBeenCalledWith(
      { user_id: 'u1', tag: 'utm:reddit/launch', touched_at: '2026-12-24T00:00:00.000Z' },
      { onConflict: 'user_id', ignoreDuplicates: true },
    );
  });

  it('records a direct sign-up as having no tag', async () => {
    await claim({ cookie: touchValue(null, landed) });
    expect(upsert.mock.calls[0][0]).toMatchObject({ tag: null });
  });

  it('ignores an existing member who opens a campaign link', async () => {
    created(-90 * 86_400_000);
    expect(await (await claim()).json()).toEqual({ recorded: false });
    expect(upsert).not.toHaveBeenCalled();
  });

  it('takes the account from the session and the source from the cookie, never from the request body', async () => {
    await claim({ body: JSON.stringify({ user_id: 'someone-else', tag: 'utm:fake' }) });
    expect(upsert.mock.calls[0][0]).toMatchObject({ user_id: 'u1', tag: 'utm:reddit/launch' });
  });

  it.each([
    ['old anonymous consent', { consent: 'accepted' }],
    ['no consent', { consent: 'essential' }],
    ['Do Not Track', { headers: { dnt: '1' } }],
  ])('does nothing with %s', async (_name, opts) => {
    expect((await claim(opts)).status).toBe(204);
    expect(getUser).not.toHaveBeenCalled();
    expect(upsert).not.toHaveBeenCalled();
  });

  it('does nothing with a missing or broken cookie', async () => {
    for (const cookie of [null, 'junk']) expect(await (await claim({ cookie })).json()).toEqual({ recorded: false });
    expect(upsert).not.toHaveBeenCalled();
  });

  it('needs a signed-in user, and is rate limited', async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    expect((await claim()).status).toBe(401);
    created(1000);
    limited.mockResolvedValueOnce(true);
    expect((await claim()).status).toBe(429);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('stays quiet before 045 is applied, but reports a real failure', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    upsert.mockResolvedValue({ error: { code: 'PGRST205', message: 'no table' } });
    const res = await claim();
    expect([res.status, await res.json()]).toEqual([200, { recorded: false }]);
    expect(log).not.toHaveBeenCalled();
    upsert.mockResolvedValue({ error: { code: '57014', message: 'timeout' } });
    expect((await claim()).status).toBe(500);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});
