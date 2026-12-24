'use client';
import { useEffect, useState } from 'react';
import { MIN_SAMPLE, groupChannels, percent, sumRows, type AttributionReport, type Counts } from '@/lib/attribution';
import './admin-attribution.css';

const UNLINKED = 'No source recorded';
const ALL = 'All channels';
const MIGRATIONS: Record<string, [file: string, unlocks: string]> = {
  '043': ['043_job_outcomes.sql', 'confirmed applications'],
  '044': ['044_network_career_help.sql', 'networking profiles; nothing on this page needs it'],
  '045': ['045_campaign_attribution.sql', 'sign-ups, saved jobs and apply clicks by channel'],
};

const num = (n: number) => n.toLocaleString('en-AU');
const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;
const date = (d: string) => new Date(d).toLocaleDateString('en-AU', { timeZone: 'Australia/Brisbane', day: 'numeric', month: 'short', year: 'numeric' });

type Row = { name: string; share?: number; campaign?: boolean } & Counts;

function Tile({ label, value, note }: { label: string; value: number | null; note?: string | null }) {
  return (
    <div>
      <dt>{label}</dt>
      {value === null ? <dd className="attr-untracked">Not tracked yet</dd> : <dd>{num(value)}</dd>}
      {value !== null && note && <small>{note}</small>}
    </div>
  );
}

function Cell({ label, value, note }: { label: string; value: number | string | null; note?: string | null }) {
  return (
    <td role="cell" data-label={label}>
      {value === null ? '–' : typeof value === 'number' ? num(value) : value}
      {value !== null && note && <small>{note}</small>}
    </td>
  );
}

const COLUMNS = ['Channel', 'Visits', 'Viewed jobs', 'New sign-ups', 'Saved jobs', 'Apply clicks', 'Confirmed applications', 'Visits that became sign-ups'];

// The roles repeat what the tags mean because the phone layout turns rows into cards,
// and changing "display" makes some browsers forget a table is a table.
function ChannelTable({ rows }: { rows: Row[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="attr-scroll">
      {/* Phones only: wider screens always list the campaigns. */}
      <button type="button" className="attr-toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Show'} campaigns</button>
      <table className={`attr-table${open ? ' attr-open' : ''}`} role="table" aria-label="Results by channel">
        <thead role="rowgroup">
          <tr role="row">{COLUMNS.map(c => <th key={c} role="columnheader" scope="col">{c}</th>)}</tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((r, i) => {
            const share = percent(r.jobs, r.visits);
            const rate = percent(r.signups, r.visits) ?? (r.signups !== null && r.visits !== null && r.visits < MIN_SAMPLE ? `Under ${MIN_SAMPLE} visits` : null);
            return (
              <tr key={i} role="row" className={r.campaign ? 'attr-campaign' : undefined}>
                <th role="rowheader" scope="row">
                  {r.name}
                  {r.share !== undefined && <i aria-hidden="true" style={{ width: `${r.share * 100}%` }} />}
                </th>
                <Cell label={COLUMNS[1]} value={r.visits} />
                <Cell label={COLUMNS[2]} value={r.jobs} note={share && `${share} of visits`} />
                <Cell label={COLUMNS[3]} value={r.signups} />
                <Cell label={COLUMNS[4]} value={r.saves} note={r.savers ? plural(r.savers, 'member') : null} />
                <Cell label={COLUMNS[5]} value={r.applyClicks} note={r.applyVisits ? plural(r.applyVisits, 'visit') : null} />
                <Cell label={COLUMNS[6]} value={r.confirmed} note={r.applicants ? plural(r.applicants, 'member') : null} />
                <Cell label={COLUMNS[7]} value={rate} />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Steps({ title, steps }: { title: string; steps: [label: string, value: number | null][] }) {
  const first = steps[0][1];
  return (
    <div>
      <h3>{title}</h3>
      <ol className="attr-steps">
        {steps.map(([label, value], i) => {
          const share = i > 0 ? percent(value, first) : null;
          return (
            <li key={label}>
              <span>{label}</span>
              <strong>{value === null ? 'Not tracked yet' : num(value)}{share && <small>{share}</small>}</strong>
              <i aria-hidden="true" style={{ width: `${first && value ? Math.min(100, (value / first) * 100) : 0}%` }} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Funnel({ rows, total }: { rows: Row[]; total: Counts }) {
  const [picked, setPicked] = useState(ALL);
  const channels = rows.filter(r => !r.campaign);
  const chosen = channels.find(r => r.name === picked);
  const c = chosen ?? total;
  return (
    <section className="admin-card" aria-labelledby="attr-funnel">
      <div className="attr-funnel-head">
        <h2 id="attr-funnel">Funnel</h2>
        <label htmlFor="attr-channel">Channel</label>
        <select id="attr-channel" value={chosen ? picked : ALL} onChange={e => setPicked(e.target.value)}>
          {[ALL, ...channels.map(r => r.name)].map(name => <option key={name}>{name}</option>)}
        </select>
      </div>
      <div className="attr-funnel">
        <Steps title="Visits" steps={[['Visited', c.visits], ['Viewed jobs', c.jobs], ['Opened an apply link', c.applyVisits]]} />
        <Steps title="New accounts" steps={[['Signed up', c.signups], ['Saved a job', c.savers], ['Confirmed an application', c.applicants]]} />
      </div>
    </section>
  );
}

function Report({ data, notes }: { data: AttributionReport; notes?: { visits: string; signups: string } }) {
  const channels = groupChannels(data.rows);
  const unlinked = data.unlinked && { ...data.unlinked, visits: null, jobs: null, applyVisits: null, applyClicks: null };
  const total = sumRows([...data.rows, ...(unlinked ? [unlinked] : [])]);
  const largest = Math.max(1, ...channels.map(c => c.total.visits ?? 0));
  const rows: Row[] = channels.flatMap(({ name, total: t, sources }) => [
    { name, ...t, share: (t.visits ?? 0) / largest },
    // A single source with the channel's own name adds nothing.
    ...(sources.length > 1 || sources[0].name !== name ? sources.map(s => ({ ...s, campaign: true })) : []),
  ]);
  if (unlinked?.signups) rows.push({ name: UNLINKED, ...unlinked });
  const { earlier } = data;
  const has045 = !data.pending.includes('045');
  const hasConfirmed = has045 && !data.pending.includes('043');

  return (
    <>
      {data.pending.length > 0 && (
        <div role="note" className="admin-card attr-pending">
          <h2>Some numbers aren’t tracked yet</h2>
          <p>Run these files in the Supabase SQL editor, in this order:</p>
          <ol>{data.pending.map(n => <li key={n}><code>supabase/{MIGRATIONS[n][0]}</code> for {MIGRATIONS[n][1]}</li>)}</ol>
          {!has045 && <p>Until then you can compare visits and viewed jobs by channel. Sign-ups are a site-wide total.</p>}
        </div>
      )}

      <dl className="admin-tiles attr-tiles">
        <Tile label="Visits" value={total.visits ?? 0} note={notes?.visits} />
        <Tile label="Viewed jobs" value={total.jobs ?? 0} note={total.visits ? `${percent(total.jobs, total.visits) ?? num(total.jobs ?? 0)} of visits` : null} />
        <Tile label="New sign-ups" value={total.signups ?? 0} note={notes?.signups} />
        <Tile label="Saved jobs" value={has045 ? total.saves ?? 0 : null} note={total.savers ? `By ${plural(total.savers, 'new member')}` : null} />
        <Tile label="Apply clicks" value={has045 ? total.applyClicks ?? 0 : null} note="Opened the ad; may not have applied" />
        <Tile label="Confirmed applications" value={hasConfirmed ? total.confirmed ?? 0 : null}
          note={total.unconfirmed ? `${plural(total.unconfirmed, 'older record isn’t', 'older records aren’t')} confirmed` : 'New members said they applied'} />
      </dl>

      <h2 className="admin-heading">Results by channel</h2>
      {rows.length === 0 ? (
        <p className="admin-card admin-empty">
          No visits or sign-ups in this period. Add <code>?utm_source=reddit&amp;utm_campaign=launch</code> to a link you share, and it will appear here.
        </p>
      ) : (
        <>
          <div className="admin-card"><ChannelTable rows={rows} /></div>
          <Funnel rows={rows} total={total} />
        </>
      )}

      <div className="admin-note">
        {earlier && Boolean(earlier.saves || earlier.confirmed) && (
          <p>Members who joined before this period saved {plural(earlier.saves ?? 0, 'job')}{earlier.confirmed !== null && ` and confirmed ${plural(earlier.confirmed, 'application')}`}. They aren’t counted above.</p>
        )}
        {has045 && <p>{data.signupsSince ? `Sources for new accounts have been recorded since ${date(data.signupsSince)}.` : 'No new account has a recorded source yet.'}</p>}
        {data.truncated && <p>Only the latest 10,000 page views are included.</p>}
        <details>
          <summary>How these are counted</summary>
          <ul>
            <li><b>Visits</b> are browser-tab sessions from people who accept analytics cookies, so real traffic is higher. A visit belongs to the source it started from.</li>
            <li><b>New sign-ups</b> are accounts created in this period, including ones that never confirmed their email. Each belongs to the last source, other than Direct, seen in the 30 days before it was created. Existing members never count.</li>
            <li><b>{UNLINKED}</b> means the person declined cookies, signed up on another device, or joined before sources were recorded.</li>
            <li><b>Saved jobs</b> and <b>confirmed applications</b> are everything those new accounts have done so far. Removed saves don’t count.</li>
            <li><b>Apply clicks</b> count each job once per visit, signed in or not.</li>
            <li>Percentages appear from {MIN_SAMPLE} visits or accounts. Channels differ in how many people accept cookies, so treat small gaps as noise.</li>
          </ul>
        </details>
      </div>
    </>
  );
}

export default function ChannelReport({ days, notes }: { days: number; notes?: { visits: string; signups: string } }) {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<AttributionReport | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    fetch(`/api/admin/attribution?days=${days}`)
      .then(async r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { if (current) { setData(d); setFailed(false); } })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [days, attempt]);

  if (failed) return <p role="alert" className="admin-card">Couldn’t load channels. <button type="button" onClick={() => setAttempt(n => n + 1)}>Try again</button></p>;
  if (!data) return <p role="status" className="admin-card admin-loading">Loading channels…</p>;
  return <div className="attr-report" aria-busy={data.days !== days}><Report data={data} notes={data.days === days ? notes : undefined} /></div>;
}
