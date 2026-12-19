import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// ── Auth / DB mocks ───────────────────────────────────────────────────────────
const mockGetUser  = vi.fn();
const mockSignOut  = vi.fn().mockResolvedValue({});
const mockServiceFrom = vi.fn();

vi.mock('@/lib/auth-server', () => ({
  createSupabaseServer: vi.fn().mockResolvedValue({
    auth: { getUser: mockGetUser, signOut: mockSignOut },
  }),
  createSupabaseService: vi.fn().mockReturnValue({ from: mockServiceFrom }),
}));

// ── Stripe mock ────────────────────────────────────────────────────────────────
const mockSubsList   = vi.fn();
const mockSubsCancel = vi.fn();
const mockSessionsList  = vi.fn();
const mockSessionExpire = vi.fn();

vi.mock('stripe', () => ({
  default: vi.fn().mockImplementation(function MockStripe() {
    return {
      subscriptions: { list: mockSubsList, cancel: mockSubsCancel },
      checkout: { sessions: { list: mockSessionsList, expire: mockSessionExpire } },
    };
  }),
}));

const { POST } = await import('@/app/api/account/delete/route');

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeReq() {
  return new NextRequest('http://localhost/api/account/delete', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
  });
}

function makeServiceChain(
  profileData: Record<string, unknown> | null,
  opts: { commentsError?: { message: string }; updateError?: { message: string } } = {}
) {
  // profile select chain
  const profileSelect = {
    select:      vi.fn(),
    eq:          vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue({ data: profileData, error: null }),
  };
  profileSelect.select.mockReturnValue(profileSelect);
  profileSelect.eq.mockReturnValue(profileSelect);

  // post_comments delete chain
  const commentsDelete = {
    delete: vi.fn(),
    eq: vi.fn().mockResolvedValue({ error: opts.commentsError ?? null }),
  };
  commentsDelete.delete.mockReturnValue(commentsDelete);

  // profile update chain
  const profileUpdate = {
    update: vi.fn(),
    eq: vi.fn().mockResolvedValue({ error: opts.updateError ?? null }),
  };
  profileUpdate.update.mockReturnValue(profileUpdate);

  // Route calls from('profiles') twice (select then update) and from('post_comments') once
  mockServiceFrom.mockImplementation((table: string) => {
    if (table === 'post_comments') return commentsDelete;
    // First profiles call → select; second → update
    const callCount = mockServiceFrom.mock.calls.filter((c: string[]) => c[0] === 'profiles').length;
    return callCount <= 1 ? profileSelect : profileUpdate;
  });

  return { profileSelect, commentsDelete, profileUpdate };
}

// ── Tests ─────────────────────────────────────────────────────────────────────
beforeEach(() => {
  vi.clearAllMocks();
  mockSessionsList.mockResolvedValue({ data: [] });
  process.env.STRIPE_SECRET_KEY = 'sk_test_dummy';
});

describe('POST /api/account/delete', () => {
  it('returns 401 when no session', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const res = await POST(makeReq());
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toMatch(/unauthorized/i);
  });

  it('soft-deletes profile and deletes comments for free user (no Stripe call)', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-abc' } } });
    const { profileUpdate, commentsDelete } = makeServiceChain({
      stripe_customer_id: null,
      subscription_tier:  'free',
    });

    const res  = await POST(makeReq());
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);

    // Comments deleted for user
    expect(commentsDelete.eq).toHaveBeenCalledWith('user_id', 'user-abc');

    // Profile soft-deleted with a deleted_at timestamp
    const updateArg = profileUpdate.update.mock.calls[0][0] as Record<string, unknown>;
    expect(updateArg).toHaveProperty('deleted_at');
    expect(new Date(updateArg.deleted_at as string).getFullYear()).toBeGreaterThan(2020);

    // No Stripe calls for free user
    expect(mockSubsList).not.toHaveBeenCalled();
    expect(mockSubsCancel).not.toHaveBeenCalled();

    // Session signed out
    expect(mockSignOut).toHaveBeenCalledOnce();
  });

  it('cancels active Stripe subscription before soft-deleting for pro user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-pro' } } });
    makeServiceChain({ stripe_customer_id: 'cus_123', subscription_tier: 'pro' });

    mockSubsList.mockResolvedValue({ data: [{ id: 'sub_active_456', status: 'active' }] });
    mockSubsCancel.mockResolvedValue({});

    const res  = await POST(makeReq());
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(mockSubsList).toHaveBeenCalledWith(
      expect.objectContaining({ customer: 'cus_123', status: 'all' })
    );
    expect(mockSubsCancel).toHaveBeenCalledWith('sub_active_456');
  });

  it('does not call Stripe cancel when subscription list is empty', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-lapsed' } } });
    makeServiceChain({ stripe_customer_id: 'cus_no_sub', subscription_tier: 'pro' });

    mockSubsList.mockResolvedValue({ data: [] });

    const res = await POST(makeReq());
    expect(res.status).toBe(200);
    expect(mockSubsCancel).not.toHaveBeenCalled();
  });

  it('cancels every plan that can still charge, even for a member shown as free', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-past-due' } } });
    makeServiceChain({ stripe_customer_id: 'cus_1', subscription_tier: 'free' });
    mockSubsList.mockResolvedValue({ data: [
      { id: 'sub_past_due', status: 'past_due' }, { id: 'sub_trial', status: 'trialing' },
      { id: 'sub_old', status: 'canceled' }, { id: 'sub_expired', status: 'incomplete_expired' },
    ] });
    expect((await POST(makeReq())).status).toBe(200);
    expect(mockSubsCancel.mock.calls.flat()).toEqual(['sub_past_due', 'sub_trial']);
  });

  it('keeps the account when billing could not be stopped', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-stripe-err' } } });
    const { commentsDelete, profileUpdate } = makeServiceChain({ stripe_customer_id: 'cus_broken', subscription_tier: 'pro' });
    mockSubsList.mockRejectedValue(new Error('Stripe API down'));

    expect((await POST(makeReq())).status).toBe(500);
    expect(commentsDelete.delete).not.toHaveBeenCalled();
    expect(profileUpdate.update).not.toHaveBeenCalled();
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it('closes unpaid checkout pages, and keeps the account if one is being paid', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-open' } } });
    const { profileUpdate } = makeServiceChain({ stripe_customer_id: 'cus_open' });
    mockSessionsList.mockResolvedValue({ data: [{ id: 'cs_open' }] });
    mockSessionExpire.mockRejectedValueOnce(new Error('session is complete'));
    expect((await POST(makeReq())).status).toBe(500);
    expect(mockSessionExpire).toHaveBeenCalledWith('cs_open');
    expect(profileUpdate.update).not.toHaveBeenCalled();
  });

  it('still deletes when the customer no longer exists in Stripe', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-gone' } } });
    makeServiceChain({ stripe_customer_id: 'cus_gone', subscription_tier: 'free' });
    mockSubsList.mockRejectedValue(Object.assign(new Error('No such customer'), { code: 'resource_missing' }));
    expect((await POST(makeReq())).status).toBe(200);
  });

  it('skips Stripe when profile row is null (new user edge case)', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-norow' } } });
    makeServiceChain(null);

    const res = await POST(makeReq());
    expect(res.status).toBe(200);
    expect(mockSubsList).not.toHaveBeenCalled();
  });

  it('returns 500 and does NOT sign out when post_comments delete fails', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-cmt-err' } } });
    makeServiceChain(
      { stripe_customer_id: null, subscription_tier: 'free' },
      { commentsError: { message: 'DB error' } }
    );

    const res  = await POST(makeReq());
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toMatch(/failed to delete account/i);
    // Must not sign out — deletion did not complete
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it('returns 500 and does NOT sign out when profiles soft-delete fails', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-upd-err' } } });
    makeServiceChain(
      { stripe_customer_id: null, subscription_tier: 'free' },
      { updateError: { message: 'RLS blocked' } }
    );

    const res  = await POST(makeReq());
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toMatch(/failed to delete account/i);
    // Must not sign out — profile still exists
    expect(mockSignOut).not.toHaveBeenCalled();
  });
});
