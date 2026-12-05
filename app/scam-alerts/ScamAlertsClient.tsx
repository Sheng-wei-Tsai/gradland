'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CHANNELS, RED_FLAGS, isFreeEmailDomain, normalizeEmail, type PublicScamAlert, type RedFlag } from '@/lib/scam-reports';

function fmt(d: string) {
  return new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

const labelStyle: React.CSSProperties = { display: 'grid', gap: '0.3rem', fontSize: '0.9rem', fontWeight: 600 };
const inputStyle: React.CSSProperties = {
  font: 'inherit', fontWeight: 400, padding: '0.55rem 0.7rem', borderRadius: '8px',
  border: '1.5px solid var(--parchment)', background: 'var(--warm-white)', color: 'var(--text-primary)',
};

export default function ScamAlertsClient({ alerts, loadFailed }: { alerts: PublicScamAlert[]; loadFailed: boolean }) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const visible = useMemo(
    () => (needle ? alerts.filter(a => a.sender_email.includes(needle)) : alerts),
    [alerts, needle],
  );
  const checked = normalizeEmail(needle);
  const exactHit = checked ? alerts.find(a => a.sender_email === checked) : undefined;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <label style={labelStyle}>
        Check an email address
        <input
          className="search-input"
          type="search"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="recruiter@example.com"
          style={inputStyle}
          aria-describedby="scam-check-result"
        />
      </label>
      <p id="scam-check-result" role="status" style={{ margin: 0, fontSize: '0.9rem' }}>
        {checked && exactHit && (
          <strong style={{ color: 'var(--vermilion)' }}>
            Reported {exactHit.report_count} time{exactHit.report_count === 1 ? '' : 's'}. Don&apos;t send documents or money.
          </strong>
        )}
        {checked && !exactHit && (
          <span style={{ color: 'var(--text-secondary)' }}>
            Not reported yet. That doesn&apos;t make it safe
            {isFreeEmailDomain(checked) ? ': recruiters rarely use free email addresses, so verify the agency first.' : '.'}
          </span>
        )}
      </p>

      {loadFailed && (
        <p role="alert" className="comic-card" style={{ padding: '0.9rem 1rem', color: 'var(--vermilion)', margin: 0 }}>
          Couldn&apos;t load the reported addresses right now. Please try again later.
        </p>
      )}
      {!loadFailed && alerts.length === 0 && (
        <p className="comic-card" style={{ padding: '0.9rem 1rem', margin: 0, color: 'var(--text-muted)' }}>
          No reviewed reports yet.
        </p>
      )}
      {visible.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
          {visible.map(a => (
            <li key={a.sender_email} className="comic-card" style={{ padding: '0.9rem 1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                <code style={{ fontWeight: 700, wordBreak: 'break-all' }}>{a.sender_email}</code>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {a.report_count} report{a.report_count === 1 ? '' : 's'} · last {fmt(a.last_reported_at)}
                </span>
              </div>
              {a.claimed_companies.length > 0 && (
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem' }}>Claimed to represent: {a.claimed_companies.join(', ')}</p>
              )}
              {a.red_flags.length > 0 && (
                <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {a.red_flags.filter(f => f in RED_FLAGS).map(f => <li key={f}>{RED_FLAGS[f as RedFlag]}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}

      <ReportForm />
    </div>
  );
}

type FormState = 'idle' | 'sending' | 'sent' | 'error' | 'signin';

function ReportForm() {
  const [state, setState] = useState<FormState>('idle');
  const [message, setMessage] = useState('');
  const [flags, setFlags] = useState<RedFlag[]>([]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState('sending');
    try {
      const res = await fetch('/api/scam-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_email:    fd.get('sender_email'),
          sender_name:     fd.get('sender_name'),
          claimed_company: fd.get('claimed_company'),
          channel:         fd.get('channel'),
          description:     fd.get('description'),
          red_flags:       flags,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 401) { setState('signin'); return; }
      if (!res.ok) { setState('error'); setMessage(body.error ?? 'Something went wrong. Please try again.'); return; }
      setState('sent');
    } catch {
      setState('error');
      setMessage('Network error. Please try again.');
    }
  }

  if (state === 'sent') {
    return (
      <p role="status" className="comic-card" style={{ padding: '1rem', margin: 0 }}>
        Thanks. Your report is private until we review it; approved reports appear above without your name.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="comic-card" style={{ padding: '1.1rem', display: 'grid', gap: '0.85rem' }}>
      <h3 style={{ fontFamily: "'Lora', serif", margin: 0, color: 'var(--brown-dark)' }}>Report a suspicious recruiter</h3>
      <label style={labelStyle}>
        Their email address
        <input name="sender_email" type="email" required maxLength={254} style={inputStyle} />
      </label>
      <label style={labelStyle}>
        Name they used (optional)
        <input name="sender_name" maxLength={120} style={inputStyle} />
      </label>
      <label style={labelStyle}>
        Company or agency they claimed (optional)
        <input name="claimed_company" maxLength={120} style={inputStyle} />
      </label>
      <label style={labelStyle}>
        Where they contacted you
        <select name="channel" defaultValue="email" style={inputStyle}>
          {CHANNELS.map(c => <option key={c} value={c}>{c === 'sms' ? 'SMS' : c[0].toUpperCase() + c.slice(1)}</option>)}
        </select>
      </label>
      <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.35rem' }}>
        <legend style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.3rem' }}>What made you suspicious?</legend>
        {(Object.keys(RED_FLAGS) as RedFlag[]).map(f => (
          <label key={f} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.88rem', alignItems: 'flex-start' }}>
            <input
              type="checkbox"
              checked={flags.includes(f)}
              onChange={e => setFlags(prev => e.target.checked ? [...prev, f] : prev.filter(x => x !== f))}
            />
            {RED_FLAGS[f]}
          </label>
        ))}
      </fieldset>
      <label style={labelStyle}>
        What happened? (private, only we see this)
        <textarea name="description" required minLength={20} maxLength={2000} rows={4} style={inputStyle} />
      </label>
      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        Only report messages you actually received. Don&apos;t include your own phone number, address or documents.
      </p>
      {state === 'error' && <p role="alert" style={{ margin: 0, color: 'var(--vermilion)' }}>{message}</p>}
      {state === 'signin' && (
        <p role="alert" style={{ margin: 0 }}>
          Please <Link href="/login?next=/scam-alerts" style={{ color: 'var(--terracotta)', textDecoration: 'underline' }}>sign in</Link> to report.
          This keeps reports accountable.
        </p>
      )}
      <button type="submit" className="hero-btn-primary" disabled={state === 'sending'} style={{ justifySelf: 'start' }}>
        {state === 'sending' ? 'Sending…' : 'Submit report for review'}
      </button>
    </form>
  );
}
