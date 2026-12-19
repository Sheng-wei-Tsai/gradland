import type Stripe from 'stripe';

// Statuses Stripe never charges again.
const ENDED: Stripe.Subscription.Status[] = ['canceled', 'incomplete_expired'];

/** Every subscription that can still charge this customer, including failed renewals Stripe is retrying. */
export async function billableSubscriptions(stripe: Stripe, customer: string): Promise<Stripe.Subscription[]> {
  const { data } = await stripe.subscriptions.list({ customer, status: 'all', limit: 100 });
  return data.filter(s => !ENDED.includes(s.status));
}

/**
 * Closes unpaid checkout pages, which otherwise stay payable for 24 hours.
 * Throws if one is being paid right now, so callers should run this first and stop.
 */
export async function expireOpenCheckouts(stripe: Stripe, customer: string): Promise<void> {
  const { data } = await stripe.checkout.sessions.list({ customer, status: 'open', limit: 100 });
  for (const session of data) await stripe.checkout.sessions.expire(session.id);
}
