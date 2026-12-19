import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

type Result = { data?: unknown; error: { message: string; code?: string } | null };
const USER = 'user-1';
const END  = Math.floor(Date.now() / 1000) + 30 * 86400;

// In-memory stand-ins for the database and for Stripe's current state.
const db = { events: new Set<string>(), profiles: {} as Record<string, Record<string, unknown>>, listings: [] as Record<string, unknown>[] };
const fail = { profiles: false, listings: false, lookup: false, record: false };
let subs: { status: string; metadata: object; customer: string; items: { data: { current_period_end: number }[] } }[] = [];

vi.mock('@/lib/auth-server', () => ({
  createSupabaseService: () => ({
    from: (table: string) => {
      if (table === 'stripe_events') return {
        select: () => ({ eq: (_: string, id: string) => ({ maybeSingle: async (): Promise<Result> =>
          fail.lookup ? { data: null, error: { message: 'down' } } : { data: db.events.has(id) ? { event_id: id } : null, error: null } }) }),
        upsert: async (row: { event_id: string }): Promise<Result> => {
          if (fail.record) return { error: { message: 'down' } };
          db.events.add(row.event_id); return { error: null };
        },
      };
      if (table === 'job_listings') return { insert: async (row: Record<string, unknown>): Promise<Result> => {
        if (fail.listings) return { error: { message: 'down' } };
        if (db.listings.some(l => l.stripe_session_id === row.stripe_session_id)) return { error: { message: 'duplicate', code: '23505' } };
        db.listings.push(row); return { error: null };
      } };
      return { update: (patch: object) => ({ eq: (_: string, id: string) => ({ select: async (): Promise<Result> => {
        if (fail.profiles) return { data: null, error: { message: 'down' } };
        if (!db.profiles[id]) return { data: [], error: null };
        Object.assign(db.profiles[id], patch); return { data: [{ id }], error: null };
      } }) }) };
    },
  }),
}));

const sendEmail = vi.fn();
vi.mock('@/lib/email', () => ({ sendJobListingConfirmation: (...args: unknown[]) => sendEmail(...args) }));

const constructEvent = vi.fn();
const retrieve = vi.fn();
vi.mock('stripe', () => ({
  default: class {
    webhooks      = { constructEvent };
    subscriptions = { retrieve, list: async () => ({ data: subs }) };
  },
}));

const { POST } = await import('@/app/api/stripe/webhook/route');

const sub = (status: string, end = END) => ({ status, metadata: { supabase_user_id: USER }, customer: 'cus_1', items: { data: [{ current_period_end: end }] } });
async function deliver(type: string, object: object, id = `evt_${type}`) {
  constructEvent.mockReturnValueOnce({ id, type, data: { object } });
  return POST(new NextRequest('http://localhost/api/stripe/webhook', { method: 'POST', body: '{}', headers: { 'stripe-signature': 'sig' } }));
}
const checkout = { id: 'cs_1', customer: 'cus_1', subscription: 'sub_1', metadata: { supabase_user_id: USER } };
const listing  = { id: 'cs_job', metadata: { type: 'job_listing', company: 'Canva', title: 'Designer', location: 'Sydney', jobType: 'Full-time', description: 'x', applyUrl: 'https://example.test', salary: '', contactEmail: 'hire@example.test' } };

describe('POST /api/stripe/webhook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    sendEmail.mockResolvedValue(undefined);
    retrieve.mockImplementation(async () => sub('active'));
    db.events.clear(); db.listings = [];
    db.profiles = { [USER]: { subscription_tier: 'free', subscription_expires_at: null } };
    Object.assign(fail, { profiles: false, listings: false, lookup: false, record: false });
    subs = [sub('active')];
  });

  it('rejects an invalid signature', async () => {
    constructEvent.mockImplementationOnce(() => { throw new Error('bad'); });
    const res = await POST(new NextRequest('http://localhost/api/stripe/webhook', { method: 'POST', body: '{}' }));
    expect(res.status).toBe(400);
  });

  it('accepts event types it does not handle', async () => {
    expect((await deliver('payment_intent.created', {})).status).toBe(200);
  });

  it.each([
    ['checkout.session.completed', checkout],
    ['invoice.payment_succeeded', { subscription: 'sub_1' }],
    ['invoice.payment_succeeded', { parent: { subscription_details: { subscription: 'sub_1' } } }],
    ['customer.subscription.updated', sub('active')],
    ['customer.subscription.updated', sub('trialing')],
  ])('%s grants Pro until the period ends', async (type, object) => {
    expect((await deliver(type, object)).status).toBe(200);
    expect(db.profiles[USER]).toEqual({ subscription_tier: 'pro', subscription_expires_at: new Date(END * 1000).toISOString() });
  });

  it.each([
    ['customer.subscription.deleted', sub('canceled'), 'canceled'],
    ['customer.subscription.updated', sub('past_due'), 'past_due'],
    ['invoice.payment_failed', { subscription: 'sub_1' }, 'past_due'],
  ])('%s removes Pro when nothing is active', async (type, object, status) => {
    db.profiles[USER] = { subscription_tier: 'pro', subscription_expires_at: 'x' };
    subs = [sub(status)];
    expect((await deliver(type, object)).status).toBe(200);
    expect(db.profiles[USER]).toEqual({ subscription_tier: 'free', subscription_expires_at: null });
  });

  it('asks Stripe to retry when the plan cannot be saved, then unlocks it on the retry', async () => {
    fail.profiles = true;
    expect((await deliver('checkout.session.completed', checkout)).status).toBe(500);
    expect(db.events.size).toBe(0);

    fail.profiles = false;
    const retry = await deliver('checkout.session.completed', checkout);
    expect(await retry.json()).toEqual({ received: true });
    expect(db.profiles[USER].subscription_tier).toBe('pro');
  });

  it('asks Stripe to retry when Stripe itself cannot be read', async () => {
    retrieve.mockRejectedValueOnce(new Error('timeout'));
    expect((await deliver('invoice.payment_succeeded', { subscription: 'sub_1' })).status).toBe(500);
    expect(db.events.size).toBe(0);
  });

  it('ignores a stale "active" event after the plan was cancelled', async () => {
    subs = [sub('canceled')];
    await deliver('customer.subscription.updated', sub('active'));
    expect(db.profiles[USER].subscription_tier).toBe('free');
  });

  it('keeps Pro when an old plan ends but a newer one is active', async () => {
    subs = [sub('canceled'), sub('active')];
    await deliver('customer.subscription.deleted', sub('canceled'));
    expect(db.profiles[USER].subscription_tier).toBe('pro');
  });

  it('skips an event it already processed', async () => {
    await deliver('checkout.session.completed', checkout);
    subs = [];
    const replay = await deliver('checkout.session.completed', checkout);
    expect((await replay.json()).replay).toBe(true);
    expect(db.profiles[USER].subscription_tier).toBe('pro');
  });

  it('still processes events when the event log is unavailable', async () => {
    fail.lookup = fail.record = true;
    expect((await deliver('checkout.session.completed', checkout)).status).toBe(200);
    expect(db.profiles[USER].subscription_tier).toBe('pro');
  });

  it('does not retry forever when the account no longer exists', async () => {
    db.profiles = {};
    expect((await deliver('checkout.session.completed', checkout)).status).toBe(200);
    expect(console.error).toHaveBeenCalled();
  });

  it('ignores subscriptions that are not linked to a member', async () => {
    expect((await deliver('customer.subscription.deleted', { customer: 'cus_1', metadata: {} })).status).toBe(200);
    expect(db.profiles[USER].subscription_tier).toBe('free');
  });

  it('saves a paid job listing once and emails once', async () => {
    await deliver('checkout.session.completed', listing, 'evt_a');
    expect((await deliver('checkout.session.completed', listing, 'evt_b')).status).toBe(200);
    expect(db.listings).toHaveLength(1);
    expect(sendEmail).toHaveBeenCalledOnce();
  });

  it('asks Stripe to retry when a paid job listing cannot be saved', async () => {
    fail.listings = true;
    expect((await deliver('checkout.session.completed', listing)).status).toBe(500);
    fail.listings = false;
    expect((await deliver('checkout.session.completed', listing)).status).toBe(200);
    expect(db.listings).toHaveLength(1);
  });

  it('keeps the listing when the confirmation email fails', async () => {
    sendEmail.mockRejectedValueOnce(new Error('smtp'));
    expect((await deliver('checkout.session.completed', listing)).status).toBe(200);
    expect(db.listings).toHaveLength(1);
  });
});
