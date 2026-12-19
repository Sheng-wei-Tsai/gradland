'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminGuard from '@/components/AdminGuard';
import { STAT_RANGES, type DailyStat, type SiteStats, type Tally } from '@/lib/site-stats';

interface Payload {
  stats: SiteStats;
  recentComments: Array<{ id: string; content: string; post_slug: string; created_at: string; profiles: { full_name: string } | null }>;
  recentUsers: Array<{ id: string; full_name: string; email: string; role: string; created_at: string }>;
}

const date = (d: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(d).toLocaleDateString('en-AU', { timeZone: 'Australia/Brisbane', ...opts });
// Daily rows are plain Brisbane dates, so format them without shifting the zone.
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-AU', { timeZone: 'UTC', day: 'numeric', month: 'short' });

function change(now: number, before: number, days: number) {
  if (!before) return `No data for the previous ${days} days`;
  const pct = Math.round(((now - before) / before) * 100);
  return `${pct > 0 ? '+' : ''}${pct}% vs previous ${days} days`;
}

function Tile({ label, value, note }: { label: string; value: number; note?: string }) {
  return <div><dt>{label}</dt><dd>{value.toLocaleString('en-AU')}</dd>{note && <small>{note}</small>}</div>;
}

function DailyBars({ title, unit, data, field }: { title: string; unit: string; data: DailyStat[]; field: 'sessions' | 'signups' }) {
  const max = Math.max(...data.map(d => d[field]));
  const total = data.reduce((sum, d) => sum + d[field], 0);
  return (
    <section className="admin-card">
      <h2>{title}</h2>
      {max === 0 ? <p className="admin-empty">None in this period.</p> : (
        <>
          <div className="admin-bars" role="img" aria-label={`${title}: ${total} in total, ${max} on the busiest day`}>
            <span className="admin-bars-max">{max}</span>
            {data.map(d => (
              <div key={d.date} className="admin-bar">
                <i style={{ height: `${(d[field] / max) * 100}%` }} />
                <span className="admin-tip">{day(d.date)} · {d[field]} {unit}</span>
              </div>
            ))}
          </div>
          <div className="admin-axis"><span>{day(data[0].date)}</span><span>{day(data[data.length - 1].date)}</span></div>
          <details>
            <summary>Show as table</summary>
            <table>
              <thead><tr><th scope="col">Day</th><th scope="col">{title}</th></tr></thead>
              <tbody>{[...data].reverse().filter(d => d[field] > 0).map(d => <tr key={d.date}><td>{day(d.date)}</td><td>{d[field]}</td></tr>)}</tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}

function Ranked({ title, note, rows }: { title: string; note?: string; rows: Tally[] }) {
  const max = Math.max(...rows.map(r => r.count), 1);
  return (
    <section className="admin-card">
      <h2>{title}</h2>
      {note && <small>{note}</small>}
      {rows.length === 0 ? <p className="admin-empty">No data yet.</p> : (
        <ul className="admin-ranked">
          {rows.map(r => (
            <li key={r.label}>
              <span title={r.label}>{r.label}</span><strong>{r.count.toLocaleString('en-AU')}</strong>
              <i style={{ width: `${(r.count / max) * 100}%` }} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const countryNames = new Intl.DisplayNames(['en-AU'], { type: 'region' });
function countryName(code: string) {
  try { return /^[A-Z]{2}$/.test(code) ? countryNames.of(code) ?? code : code; } catch { return code; }
}

function Dashboard() {
  const [days, setDays] = useState<number>(30);
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<Payload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    fetch(`/api/admin/stats?days=${days}`)
      .then(async r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { if (current) { setData(d); setFailed(false); } })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [days, attempt]);

  const s = data?.stats;
  const period = s && `Last ${s.days} days`;
  return (
    <div className="admin-page">
      <header>
        <h1>Site overview</h1>
        <nav aria-label="Admin sections">
          <Link href="/admin/users">Members</Link>
          <Link href="/admin/analytics">Traffic and AI suggestions</Link>
          <Link href="/admin/comments">Comments</Link>
          <Link href="/admin/job-listings">Job listings</Link>
          <Link href="/admin/scam-reports">Scam reports</Link>
        </nav>
        <div className="admin-range" role="group" aria-label="Period">
          {STAT_RANGES.map(n => (
            <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>{n} days</button>
          ))}
        </div>
      </header>

      {failed ? (
        <p role="alert" className="admin-card">Couldn’t load the latest numbers. <button type="button" onClick={() => setAttempt(n => n + 1)}>Try again</button></p>
      ) : !s || !data ? (
        <p role="status" className="admin-card admin-loading">Loading site stats…</p>
      ) : (
        <div aria-busy={s.days !== days}>
          <dl className="admin-tiles">
            <Tile label="Visits" value={s.visits.sessions} note={change(s.visits.sessions, s.visits.previousSessions, s.days)} />
            <Tile label="Pages viewed" value={s.visits.views} />
            <Tile label="New sign-ups" value={s.members.new} note={change(s.members.new, s.members.previousNew, s.days)} />
            <Tile label="Active members" value={s.members.active} note="Used a signed-in tool" />
          </dl>
          <p className="admin-note">
            {s.visits.trackingSince
              ? `Visits have been recorded since ${date(s.visits.trackingSince)}.`
              : 'No visits recorded yet.'}{' '}
            Only people who accept analytics cookies are counted, so real traffic is higher. A visit is one browser tab session.
          </p>

          <div className="admin-grid">
            <DailyBars title="Visits per day" unit="visits" data={s.daily} field="sessions" />
            <DailyBars title="Sign-ups per day" unit="sign-ups" data={s.daily} field="signups" />
          </div>

          <h2 className="admin-heading">All time</h2>
          <dl className="admin-tiles">
            <Tile label="Total members" value={s.members.total} note={s.members.deleted ? `${s.members.deleted} deleted accounts not included` : undefined} />
            <Tile label="Finished setup" value={s.members.onboarded} />
            <Tile label="Paying members" value={s.members.paid} />
            <Tile label="Live jobs" value={s.health.liveJobs} note={s.health.jobsUpdatedAt ? `Updated ${date(s.health.jobsUpdatedAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : undefined} />
          </dl>

          <div className="admin-grid">
            <Ranked title="Most viewed pages" note={period} rows={s.topPages} />
            <Ranked title="Feature use" note={period} rows={s.usage} />
            <Ranked title="Where visits come from" note={period} rows={s.referrers} />
            <Ranked title="Countries" note={period} rows={s.countries.map(c => ({ ...c, label: countryName(c.label) }))} />
            <Ranked title="Devices" note={period} rows={s.devices.map(d => ({ ...d, label: d.label[0].toUpperCase() + d.label.slice(1) }))} />
            <section className="admin-card">
              <h2>Needs attention</h2>
              <ul className="admin-list">
                <li><Link href="/admin/scam-reports">Scam reports to review</Link><strong>{s.health.pendingReports}</strong></li>
                <li><span>Site errors logged, last {s.days} days</span><strong>{s.health.errors}</strong></li>
              </ul>
            </section>
            <section className="admin-card">
              <h2>Newest members</h2>
              <ul className="admin-list">
                {data.recentUsers.map(u => (
                  <li key={u.id}>
                    <span>{u.full_name || u.email}<small>{date(u.created_at)}</small></span>
                    <span className={`role-pill role-pill-${u.role === 'admin' ? 'admin' : u.role === 'banned' ? 'banned' : 'user'}`}>{u.role}</span>
                  </li>
                ))}
              </ul>
              <Link href="/admin/users">See all members</Link>
            </section>
            <section className="admin-card">
              <h2>Recent comments</h2>
              {data.recentComments.length === 0 ? <p className="admin-empty">No comments yet.</p> : (
                <ul className="admin-list">
                  {data.recentComments.map(c => (
                    <li key={c.id}><span>{c.content.slice(0, 140)}<small>{c.profiles?.full_name ?? 'Unknown'} on {c.post_slug}, {date(c.created_at)}</small></span></li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return <AdminGuard><Dashboard /></AdminGuard>;
}
