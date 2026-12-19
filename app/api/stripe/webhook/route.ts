export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createSupabaseService } from '@/lib/auth-server';
import { sendJobListingConfirmation } from '@/lib/email';

type Db = ReturnType<typeof createSupabaseService>;

function periodEnd(sub: Stripe.Subscription): number {
  // In v22 / basil API, current_period_end lives on the subscription item
  const item = sub.items?.data?.[0] as (Stripe.SubscriptionItem & { current_period_end?: number }) | undefined;
  return item?.current_period_end
      ?? (sub as unknown as { current_period_end?: number }).current_period_end
      ?? Math.floor(Date.now() / 1000) + 30 * 86400;
}

/**
 * Sets a member's plan from what Stripe says right now, not from the event.
 * Events arrive out of order and are retried for days, so an old payload could
 * otherwise re-grant a cancelled plan or remove a renewed one.
 */
async function syncPlan(stripe: Stripe, sb: Db, userId: string, customer: string | { id: string } | null, eventId: string) {
  if (!customer) throw new Error('event has no customer');
  const customerId = typeof customer === 'string' ? customer : customer.id;
  const { data: subs } = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 100 });
  const ends = subs.filter(s => s.status === 'active' || s.status === 'trialing').map(periodEnd);

  const { data, error } = await sb
    .from('profiles')
    .update({
      subscription_tier:       ends.length ? 'pro' : 'free',
      subscription_expires_at: ends.length ? new Date(Math.max(...ends) * 1000).toISOString() : null,
    })
    .eq('id', userId)
    .select('id');
  if (error) throw new Error(`profiles update failed: ${error.message}`);
  // Retrying can't help when the account is gone, so report it instead.
  if (!data?.length) console.error(`[stripe/webhook] no profile for user=${userId} event=${eventId}`);
}

async function createJobListing(sb: Db, session: Stripe.Checkout.Session) {
  const m = session.metadata!;
  const { error } = await sb.from('job_listings').insert({
    company:           m.company,
    title:             m.title,
    location:          m.location,
    job_type:          m.jobType,
    description:       m.description,
    apply_url:         m.applyUrl,
    salary:            m.salary || null,
    contact_email:     m.contactEmail,
    status:            'pending',
    stripe_session_id: session.id,
    expires_at:        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  });
  // Unique on stripe_session_id (039): an earlier delivery already saved it.
  if (error?.code === '23505') return;
  if (error) throw new Error(`job_listings insert failed: ${error.message}`);

  try {
    await sendJobListingConfirmation({
      to:        m.contactEmail,
      company:   m.company,
      title:     m.title,
      listingId: session.id,
    });
  } catch (err) {
    console.error(`[stripe/webhook] confirmation email failed session=${session.id}:`, err);
  }
}

async function handleEvent(stripe: Stripe, sb: Db, event: Stripe.Event) {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.metadata?.type === 'job_listing') return createJobListing(sb, session);

      const userId = session.metadata?.supabase_user_id;
      if (userId) await syncPlan(stripe, sb, userId, session.customer, event.id);
      return;
    }

    case 'invoice.payment_succeeded':
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      // In v22 basil, subscription is nested under parent
      const subRef  = (invoice as unknown as { subscription?: string | null }).subscription
                   ?? (invoice as unknown as { parent?: { subscription_details?: { subscription?: string } } }).parent?.subscription_details?.subscription;
      if (!subRef) return;

      const sub    = await stripe.subscriptions.retrieve(subRef);
      const userId = sub.metadata?.supabase_user_id;
      if (userId) await syncPlan(stripe, sb, userId, sub.customer, event.id);
      return;
    }

    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const sub    = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.supabase_user_id;
      if (userId) await syncPlan(stripe, sb, userId, sub.customer, event.id);
      return;
    }
  }
}

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-06-30.basil',
  });

  const body      = await req.text();
  const signature = req.headers.get('stripe-signature') ?? '';

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  const sb = createSupabaseService();

  // Skip replays. If this lookup fails we carry on: every handler is safe to repeat.
  const { data: seen } = await sb
    .from('stripe_events')
    .select('event_id')
    .eq('event_id', event.id)
    .maybeSingle();
  if (seen) return NextResponse.json({ received: true, replay: true });

  try {
    await handleEvent(stripe, sb, event);
  } catch (err) {
    // A non-2xx makes Stripe retry, so a paying customer isn't left without access.
    console.error(`[stripe/webhook] ${event.type} failed event=${event.id}:`, err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
  }

  // Recorded only after success; recording first would turn every retry into a skipped replay.
  const { error } = await sb
    .from('stripe_events')
    .upsert({ event_id: event.id, event_type: event.type }, { onConflict: 'event_id', ignoreDuplicates: true });
  if (error) console.error(`[stripe/webhook] could not record event=${event.id}:`, error.message);

  return NextResponse.json({ received: true });
}
