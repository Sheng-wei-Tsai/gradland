'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { AdminScamReport } from '@/app/api/admin/scam-reports/route';
import { RED_FLAGS, type RedFlag } from '@/lib/scam-reports';

type Filter = 'pending' | 'approved' | 'rejected' | 'all';
type Action = 'approve' | 'reject' | 'reopen';

function fmt(d: string) {
  return new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ScamReportsAdminClient() {
  const [reports, setReports] = useState<AdminScamReport[]>([]);
  const [filter, setFilter] = useState<Filter>('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    fetch('/api/admin/scam-reports')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))
      .then(d => { setReports(d.reports ?? []); setError(''); })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function act(id: string, action: Action) {
    setBusy(id + action);
    try {
      const r = await fetch('/api/admin/scam-reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? r.statusText);
      load();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(null);
    }
  }

  const visible = filter === 'all' ? reports : reports.filter(r => r.status === filter);
  const count = (f: Filter) => (f === 'all' ? reports.length : reports.filter(r => r.status === f).length);

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto', padding: '2.5rem 1.5rem 5rem' }}>
      <p style={{ margin: 0 }}><Link href="/admin" style={{ color: 'var(--terracotta)' }}>← Admin</Link></p>
      <h1 style={{ fontFamily: "'Lora', serif", color: 'var(--brown-dark)' }}>Scam reports</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        Approve only when the description and red flags are specific and credible. Approved addresses are listed
        publicly on <Link href="/scam-alerts" style={{ color: 'var(--terracotta)' }}>/scam-alerts</Link> (no reporter
        details, no descriptions). Reject anything that looks like a personal dispute or a guess.
      </p>

      <div role="tablist" aria-label="Filter reports" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '1rem 0' }}>
        {(['pending', 'approved', 'rejected', 'all'] as Filter[]).map(f => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            className={filter === f ? 'job-tab job-tab-active' : 'job-tab'}
            onClick={() => setFilter(f)}
          >
            {f[0].toUpperCase() + f.slice(1)} ({count(f)})
          </button>
        ))}
      </div>

      {error && <p role="alert" style={{ color: 'var(--vermilion)' }}>{error}</p>}
      {loading && (
        <div aria-busy="true" style={{ display: 'grid', gap: '0.75rem' }}>
          {[0, 1, 2].map(i => (
            <div key={i} className="comic-card" style={{ height: '110px', opacity: 0.5 }} />
          ))}
        </div>
      )}
      {!loading && visible.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No {filter === 'all' ? '' : filter} reports.</p>}

      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.9rem' }}>
        {!loading && visible.map(r => (
          <li key={r.id} className="comic-card" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
              <code style={{ fontWeight: 700, wordBreak: 'break-all' }}>{r.sender_email}</code>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{r.status} · {r.channel} · {fmt(r.created_at)}</span>
            </div>
            {(r.sender_name || r.claimed_company) && (
              <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem' }}>
                {r.sender_name && <>Name: {r.sender_name}. </>}
                {r.claimed_company && <>Claimed: {r.claimed_company}.</>}
              </p>
            )}
            {r.red_flags.length > 0 && (
              <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem', fontSize: '0.86rem' }}>
                {r.red_flags.map(f => <li key={f}>{RED_FLAGS[f as RedFlag] ?? f}</li>)}
              </ul>
            )}
            <p style={{ margin: '0.5rem 0 0', whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>{r.description}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              {r.status !== 'approved' && (
                <button className="hero-btn-primary" disabled={busy !== null} onClick={() => act(r.id, 'approve')}>
                  {busy === r.id + 'approve' ? 'Publishing…' : 'Approve and publish'}
                </button>
              )}
              {r.status !== 'rejected' && (
                <button className="hero-btn-secondary" disabled={busy !== null} onClick={() => act(r.id, 'reject')}>
                  {r.status === 'approved' ? 'Unpublish (reject)' : 'Reject'}
                </button>
              )}
              {r.status !== 'pending' && (
                <button className="hero-btn-secondary" disabled={busy !== null} onClick={() => act(r.id, 'reopen')}>
                  Back to pending
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
