'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

/** Opens the Stripe billing portal, or the pricing page for members who have never subscribed. */
export default function ManageSubscriptionRow() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Coming back from Stripe can restore this page with the button still disabled
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => { if (e.persisted) setLoading(false); };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const open = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' });
      if (res.status === 404) { router.push('/pricing'); return; }
      if (res.status === 401) { router.push('/login?next=/dashboard/profile'); return; }
      if (!res.ok) throw new Error(`Portal returned ${res.status}`);
      const { url } = await res.json();
      window.location.assign(url);
    } catch {
      toast.error('Could not open billing. Please try again, or contact us to cancel.');
      setLoading(false);
    }
  };

  return (
    <button type="button" onClick={open} disabled={loading} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      width: '100%', padding: '0.6rem 0', background: 'none',
      border: 'none', borderBottom: '1px solid var(--parchment)',
      color: 'var(--text-primary)', fontSize: '0.9rem', fontFamily: 'inherit',
      textAlign: 'left', cursor: loading ? 'default' : 'pointer',
    }}>
      {loading ? 'Opening billing…' : 'Manage or cancel subscription'}
      <span aria-hidden="true" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>→</span>
    </button>
  );
}
