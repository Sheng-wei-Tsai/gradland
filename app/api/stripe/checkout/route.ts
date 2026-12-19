import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getServerUser } from '@/lib/auth-server';
import { createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';
import { billableSubscriptions, expireOpenCheckouts } from '@/lib/stripe-subscriptions';

const unavailable = () => NextResponse.json({ error: 'Checkout is unavailable right now. Please try again.' }, { status: 500 });

export async function POST(req: NextRequest) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required', code: 'UNAUTHENTICATED' }, { status: 401 });
  }

  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-06-30.basil',
  });

  const sb = createSupabaseService();

  // Fetch or create Stripe customer
  const { data: profile } = await sb
    .from('profiles')
    .select('stripe_customer_id, email, full_name')
    .eq('id', user.id)
    .maybeSingle();

  // Without a profile row the payment could never unlock anything.
  if (!profile) {
    console.error(`[stripe/checkout] no profile for user=${user.id}`);
    return unavailable();
  }

  let customerId = profile.stripe_customer_id as string | null;
  let isNewCustomer = false;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email ?? profile.email ?? undefined,
      name:  profile.full_name ?? undefined,
      metadata: { supabase_user_id: user.id },
    });
    // Only fill an empty value: if a second click got here first, use its customer,
    // because cancelling and account deletion only look at the saved one.
    const { data: saved, error } = await sb
      .from('profiles')
      .update({ stripe_customer_id: customer.id })
      .eq('id', user.id)
      .is('stripe_customer_id', null)
      .select('stripe_customer_id')
      .maybeSingle();
    if (error) {
      console.error('[stripe/checkout] profiles.update stripe_customer_id failed:', error.message);
      return unavailable();
    }
    customerId = saved?.stripe_customer_id ?? null;
    isNewCustomer = !!customerId;
    if (!customerId) {
      const { data: current } = await sb.from('profiles').select('stripe_customer_id').eq('id', user.id).maybeSingle();
      customerId = current?.stripe_customer_id ?? null;
    }
    if (!customerId) return unavailable();
  }

  // Validate origin against allowlist so user-controlled input can't redirect
  // Stripe success/cancel URLs to an arbitrary host (open-redirect prevention).
  const allowedOrigins = new Set<string>(
    process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim()).filter(Boolean)
      : [process.env.NEXT_PUBLIC_APP_URL ?? 'https://gradland.au', 'http://localhost:3000'],
  );
  const rawOrigin = req.headers.get('origin');
  const origin    = rawOrigin && allowedOrigins.has(rawOrigin)
    ? rawOrigin
    : (process.env.NEXT_PUBLIC_APP_URL ?? 'https://gradland.au');

  // Already subscribed (or a renewal is being retried): manage that plan instead of
  // selling a second one. An unfinished first payment ("incomplete") may start again.
  if (!isNewCustomer) {
    await expireOpenCheckouts(stripe, customerId);
    const current = await billableSubscriptions(stripe, customerId);
    if (current.some(s => s.status !== 'incomplete')) {
      const portal = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: `${origin}/dashboard` });
      return NextResponse.json({ url: portal.url });
    }
  }

  const session = await stripe.checkout.sessions.create({
    customer:   customerId,
    mode:       'subscription',
    // Cards only: a pending bank debit looks unpaid, so the member could buy twice
    payment_method_types: ['card'],
    line_items: [{ price: process.env.STRIPE_PRICE_ID!, quantity: 1 }],
    success_url: `${origin}/dashboard?subscribed=1`,
    cancel_url:  `${origin}/pricing?cancelled=1`,
    metadata:    { supabase_user_id: user.id },
    subscription_data: {
      metadata: { supabase_user_id: user.id },
    },
    allow_promotion_codes: true,
    consent_collection: {
      terms_of_service: 'required',
    },
    custom_text: {
      terms_of_service_acceptance: {
        message: 'I have read and agree to the [Terms of Service](https://gradland.au/terms) and [Privacy Policy](https://gradland.au/privacy) of Gradland.',
      },
    },
  });

  return NextResponse.json({ url: session.url });
}
