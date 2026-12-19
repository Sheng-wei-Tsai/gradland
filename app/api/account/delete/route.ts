import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { billableSubscriptions, expireOpenCheckouts } from '@/lib/stripe-subscriptions';
import { createSupabaseServer, createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';

export async function POST(req: NextRequest) {
  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const service = createSupabaseService();

  // Fetch profile for Stripe customer ID before we delete
  const { data: profile, error: profileError } = await service
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .maybeSingle();
  if (profileError) {
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 });
  }

  // Stop all billing first. If that fails, keep the account so the member can retry:
  // once it is gone they have no way to cancel and would keep being charged.
  if (profile?.stripe_customer_id) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
        apiVersion: '2025-06-30.basil',
      });
      await expireOpenCheckouts(stripe, profile.stripe_customer_id);
      for (const sub of await billableSubscriptions(stripe, profile.stripe_customer_id)) {
        await stripe.subscriptions.cancel(sub.id);
      }
    } catch (err) {
      // The customer no longer exists in Stripe, so nothing can be charged.
      if ((err as { code?: string }).code !== 'resource_missing') {
        console.error('[account/delete] Stripe cancel failed:', err);
        return NextResponse.json({ error: 'Failed to cancel your subscription' }, { status: 500 });
      }
    }
  }

  // Delete comments — user_id is NOT NULL so anonymization requires schema change;
  // deletion is the correct privacy-compliant action under AU Privacy Act APP 13.
  const { error: deleteCommentsError } = await service
    .from('post_comments')
    .delete()
    .eq('user_id', user.id);
  if (deleteCommentsError) {
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 });
  }

  // Soft-delete the profile
  const { error: softDeleteError } = await service
    .from('profiles')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', user.id);
  if (softDeleteError) {
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 });
  }

  // Sign out all sessions
  await sb.auth.signOut();

  return NextResponse.json({ ok: true });
}
