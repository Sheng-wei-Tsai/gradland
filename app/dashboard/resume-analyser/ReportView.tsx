'use client';
import Link from 'next/link';
import React, { useState } from 'react';
import type { ResumeReport, Criterion, Status, CategoryId } from '@/lib/resume/rubric';
import type { Coaching } from '@/lib/resume-analyser';

export interface AnalyseResponse {
  report: ResumeReport;
  coaching: Coaching | null;
  inferredRoleId: string;
  previous: { score: number; analysedAt: string; criteria: Array<{ id: string; earned: number }> } | null;
}

// Status is never colour alone: icon + label, colour only on the icon/border.
const STATUS: Record<Status, { icon: string; label: string; color: string }> = {
  pass:    { icon: '✓', label: 'Pass',    color: 'var(--jade)' },
  partial: { icon: '◐', label: 'Partial', color: 'var(--gold)' },
  fail:    { icon: '✕', label: 'Fix',     color: 'var(--vermilion)' },
};

const card: React.CSSProperties = {
  background: 'var(--warm-white)', border: 'var(--panel-border)', borderRadius: '14px',
  padding: '1.25rem 1.35rem', boxShadow: 'var(--panel-shadow)',
};
const h2: React.CSSProperties = {
  fontFamily: "'Lora', serif", fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.35rem',
};
const sub: React.CSSProperties = { fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 1rem', lineHeight: 1.55 };
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function StatusIcon({ status }: { status: Status }) {
  const s = STATUS[status];
  return (
    <span aria-hidden="true" style={{
      width: 22, height: 22, borderRadius: '50%', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      border: `2px solid ${s.color}`, color: s.color, fontSize: '0.72rem', fontWeight: 800,
    }}>{s.icon}</span>
  );
}

/** Horizontal bar: neutral ink fill on a parchment track (magnitude, not status). */
function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div role="img" aria-label={label} title={label}
      style={{ height: 10, borderRadius: 4, background: 'var(--parchment)', overflow: 'hidden', flex: 1, minWidth: 60 }}>
      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 4, background: 'var(--text-secondary)' }} />
    </div>
  );
}

/** Highlight [placeholders] the user must fill in. */
function WithPlaceholders({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/g).map((part, i) => /^\[.*\]$/.test(part)
        ? <mark key={i} style={{ background: 'color-mix(in srgb, var(--gold) 22%, transparent)', color: 'var(--text-primary)', borderRadius: 3, padding: '0 2px' }}>{part}</mark>
        : <React.Fragment key={i}>{part}</React.Fragment>)}
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="job-util-btn"
      onClick={() => { navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }).catch(() => {}); }}
      style={{ background: 'none', border: '1px solid var(--parchment)', borderRadius: 99, padding: '0.2rem 0.7rem', fontSize: '0.75rem', color: 'var(--text-secondary)', cursor: 'pointer', minHeight: 32 }}>
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

// ── Sections ─────────────────────────────────────────────────────────────────

function Hero({ data }: { data: AnalyseResponse }) {
  const { report: r, previous } = data;
  const delta = previous ? r.score - previous.score : null;
  const top3 = r.plan.slice(0, 3);
  const after3 = top3.length ? top3[top3.length - 1].scoreAfter : r.score;
  const passed = r.criteria.filter(c => c.status === 'pass').length;
  return (
    <section style={{ ...card, padding: '1.5rem' }} aria-labelledby="score-heading">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '0 0 0.3rem' }}>
            Resume score · {r.role.label} · {r.level}
          </p>
          <h2 id="score-heading" style={{ margin: 0, display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: "'Lora', serif", fontSize: 'clamp(3rem, 10vw, 4.2rem)', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{r.score}</span>
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>/ 100 · {r.label}</span>
          </h2>
          <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {r.readiness}
            {delta !== null && (
              <span style={{ marginLeft: '0.6rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {delta > 0 ? `▲ +${delta}` : delta < 0 ? `▼ ${delta}` : '= no change'} since {new Date(previous!.analysedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
              </span>
            )}
          </p>
        </div>
        {top3.length > 0 && (
          <div>
            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>Fix the top {top3.length} items below</p>
            <p style={{ margin: '0.1rem 0 0', fontFamily: "'Lora', serif", fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {r.score} → {after3}
            </p>
          </div>
        )}
      </div>
      <p style={{ ...sub, margin: '1rem 0 0' }}>
        Measured by {r.criteria.length} published rules ({passed} passed) — not an AI opinion. The same resume and rubric version get the same score. Changing the target role, rubric version or market sample can change the score. Every point below shows what was measured, the target, why it matters and how to fix it. This is practice feedback, not a hiring prediction. <span style={{ whiteSpace: 'nowrap' }}>Rubric {r.version}</span>.
      </p>
      {r.cap && (
        <div role="note" style={{ marginTop: '1rem', borderLeft: '3px solid var(--vermilion)', padding: '0.6rem 0.9rem', background: 'color-mix(in srgb, var(--vermilion) 6%, transparent)', borderRadius: 6, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          <strong style={{ color: 'var(--text-primary)' }}>Score capped at {r.cap.at}</strong> (rules add up to {r.rawScore}). {r.cap.reason}
        </div>
      )}
    </section>
  );
}

function FixPlan({ r }: { r: ResumeReport }) {
  if (!r.plan.length) return null;
  const max = Math.max(...r.plan.map(p => p.gain));
  return (
    <section style={card} aria-labelledby="plan-heading">
      <h2 id="plan-heading" style={h2}>Fix-first plan</h2>
      <p style={sub}>Ordered by points gained. Each score is exact — it's what this rubric gives once that item fully passes.</p>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        {r.plan.map((p, i) => (
          <li key={p.id} style={{ display: 'grid', gridTemplateColumns: '1.6rem 1fr auto', gap: '0.6rem', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{i + 1}</span>
            <div style={{ minWidth: 0 }}>
              <a href={`#crit-${p.id}`} style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none' }}>{p.title}</a>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                <Bar value={p.gain} max={max} label={`+${fmt(p.gain)} points`} />
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>+{fmt(p.gain)} pts</span>
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>→ {p.scoreAfter}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Breakdown({ r }: { r: ResumeReport }) {
  return (
    <section style={card} aria-labelledby="breakdown-heading">
      <h2 id="breakdown-heading" style={h2}>Where the points come from</h2>
      <p style={sub}>Five categories, 100 points in total. The weights are fixed scoring rules for this rubric. They are not a measured effect on shortlisting.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {r.categories.map(c => (
          <div key={c.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem', gap: '0.5rem' }}>
              <a href={`#cat-${c.id}`} style={{ color: 'var(--text-primary)', fontWeight: 600, textDecoration: 'none' }}>{c.label}</a>
              <span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{fmt(c.earned)} / {c.weight}</span>
            </div>
            <Bar value={c.earned} max={c.weight} label={`${c.label}: ${fmt(c.earned)} of ${c.weight} points`} />
          </div>
        ))}
      </div>
    </section>
  );
}

function CriterionCard({ c, prevEarned }: { c: Criterion; prevEarned: number | undefined }) {
  const s = STATUS[c.status];
  const change = prevEarned === undefined ? 0 : Math.round((c.earned - prevEarned) * 10) / 10;
  return (
    <details id={`crit-${c.id}`} open={c.status !== 'pass'} style={{ borderTop: '1px solid var(--parchment)', padding: '0.75rem 0' }}>
      <summary style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', listStyle: 'none', minHeight: 32 }}>
        <StatusIcon status={c.status} />
        <span style={{ flex: 1, fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {c.title}
          <span className="visually-hidden"> — {s.label}</span>
        </span>
        {change !== 0 && <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{change > 0 ? `▲ +${fmt(change)}` : `▼ ${fmt(change)}`}</span>}
        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{fmt(c.earned)} / {c.weight}</span>
      </summary>
      <div style={{ padding: '0.6rem 0 0 2.05rem', display: 'grid', gap: '0.6rem', fontSize: '0.85rem', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
        <div className="report-measure-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem' }}>
          <div><div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>Measured</div>{c.measured}</div>
          <div><div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>Target</div>{c.target}</div>
        </div>
        {c.evidence.length > 0 && (
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>Found in your resume</div>
            <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.1rem' }}>{c.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul>
          </div>
        )}
        <div>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>Why it matters</div>
          {c.why}{' '}
          {c.source && <a href={c.source.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>Source: {c.source.label} ↗</a>}
        </div>
        {c.status !== 'pass' && (
          <div style={{ borderLeft: `3px solid ${s.color}`, paddingLeft: '0.7rem' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>How to fix</div>
            <span style={{ color: 'var(--text-primary)' }}>{c.fix}</span>
          </div>
        )}
      </div>
    </details>
  );
}

function Criteria({ data }: { data: AnalyseResponse }) {
  const { report: r, previous } = data;
  const prev = new Map((previous?.criteria ?? []).map(c => [c.id, c.earned]));
  const order: Record<Status, number> = { fail: 0, partial: 1, pass: 2 };
  return (
    <>
      {r.categories.map(cat => {
        const items = r.criteria.filter(c => c.category === cat.id).sort((a, b) => order[a.status] - order[b.status]);
        return (
          <section key={cat.id} id={`cat-${cat.id}`} style={card} aria-labelledby={`cat-h-${cat.id}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
              <h2 id={`cat-h-${cat.id}`} style={h2}>{cat.label}</h2>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{fmt(cat.earned)} / {cat.weight}</span>
            </div>
            {cat.id === 'market' && <MarketMatch r={r} />}
            {items.map(c => <CriterionCard key={c.id} c={c} prevEarned={prev.get(c.id)} />)}
          </section>
        );
      })}
    </>
  );
}

function MarketMatch({ r }: { r: ResumeReport }) {
  const d = r.skills.demand;
  const live = d.source === 'live';
  const LABEL = { shown: '✓ shown in use', listed: '◐ listed only', missing: '✕ missing' } as const;
  const COLOR = { shown: 'var(--jade)', listed: 'var(--gold)', missing: 'var(--vermilion)' } as const;
  return (
    <div style={{ margin: '0.4rem 0 0.8rem' }}>
      <p style={sub}>
        {live
          ? `Share of ${d.sampleSize} ${r.role.label} ads posted in Australia in the last ${d.windowDays} days that mention each skill.`
          : `Not enough recent ${r.role.label} ads in our database yet, so this uses Gradland's core-skills list for the role (most common first). It switches to live ad data automatically.`}
      </p>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
        <caption className="visually-hidden">Skills employers ask for, and whether your resume shows them</caption>
        <thead className="visually-hidden"><tr><th>Skill</th><th>{live ? 'Share of ads' : 'Rank'}</th><th>On your resume</th></tr></thead>
        <tbody>
          {r.skills.matched.map((m, i) => (
            <tr key={m.skill}>
              <td style={{ padding: '0.3rem 0.5rem 0.3rem 0', color: 'var(--text-primary)', fontWeight: 600, whiteSpace: 'nowrap', width: '1%' }}>{m.skill}</td>
              <td style={{ padding: '0.3rem 0.5rem', width: '55%' }}>
                {live
                  ? <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Bar value={m.share} max={1} label={`${Math.round(m.share * 100)}% of ads`} /><span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: '0.78rem' }}>{Math.round(m.share * 100)}%</span></div>
                  : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>core skill #{i + 1}</span>}
              </td>
              <td style={{ padding: '0.3rem 0', whiteSpace: 'nowrap', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                <span aria-hidden="true" style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: COLOR[m.status], marginRight: 6 }} />
                {LABEL[m.status]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bullets({ data }: { data: AnalyseResponse }) {
  const { report: r, coaching } = data;
  if (!r.bullets.length) return null;
  const rewrites = new Map((coaching?.rewrites ?? []).map(x => [x.before, x]));
  const VERDICT = { strong: { s: 'pass' as Status, l: 'Strong' }, ok: { s: 'partial' as Status, l: 'OK' }, weak: { s: 'fail' as Status, l: 'Weak' } };
  const counts = { strong: 0, ok: 0, weak: 0 };
  for (const b of r.bullets) counts[b.verdict]++;
  return (
    <section style={card} aria-labelledby="bullets-heading">
      <h2 id="bullets-heading" style={h2}>Bullet by bullet</h2>
      <p style={sub}>
        {counts.strong} strong · {counts.ok} OK · {counts.weak} weak. A strong bullet starts with an action verb, includes a number, has no filler and is 6–32 words.
        {coaching ? ' Suggested rewrites keep your facts — fill in the highlighted [placeholders] with your real numbers.' : ''}
      </p>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {r.bullets.map((b, i) => {
          const v = VERDICT[b.verdict];
          const rw = rewrites.get(b.text);
          return (
            <li key={i} style={{ borderTop: '1px solid var(--parchment)', padding: '0.7rem 0', display: 'grid', gridTemplateColumns: '22px 1fr', gap: '0.65rem' }}>
              <StatusIcon status={v.s} />
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  <span className="visually-hidden">{v.l}: </span>{b.text}
                </p>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {v.l} · {b.actionVerb ? '✓ action verb' : '✕ no action verb'} · {b.quantified ? '✓ number' : '✕ no number'} · {b.words} words{b.weakPhrase ? ` · “${b.weakPhrase}”` : ''}
                </p>
                {rw && (
                  <div style={{ marginTop: '0.5rem', padding: '0.55rem 0.75rem', borderRadius: 8, background: 'color-mix(in srgb, var(--jade) 6%, transparent)', border: '1px solid color-mix(in srgb, var(--jade) 25%, transparent)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
                      <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.5 }}><strong>Try: </strong><WithPlaceholders text={rw.after} /></p>
                      <CopyButton text={rw.after} />
                    </div>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rw.why}</p>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Summary({ coaching }: { coaching: Coaching | null }) {
  if (!coaching?.summary) return null;
  return (
    <section style={card} aria-labelledby="summary-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'baseline' }}>
        <h2 id="summary-heading" style={h2}>Suggested summary</h2>
        <CopyButton text={coaching.summary} />
      </div>
      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.6 }}><WithPlaceholders text={coaching.summary} /></p>
      <p style={{ ...sub, margin: '0.5rem 0 0' }}>Written by AI from facts already in your resume. It doesn&apos;t change your score — paste it in and re-check.</p>
    </section>
  );
}

function HowScored({ r }: { r: ResumeReport }) {
  const byCat = new Map<CategoryId, Criterion[]>();
  for (const c of r.criteria) byCat.set(c.category, [...(byCat.get(c.category) ?? []), c]);
  return (
    <details style={card}>
      <summary style={{ cursor: 'pointer', fontFamily: "'Lora', serif", fontWeight: 700, color: 'var(--text-primary)' }}>How the score is calculated</summary>
      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: '0.75rem' }}>
        <p style={{ marginTop: 0 }}>
          We read the same text layer an applicant tracking system reads, split it into sections and bullets, and apply {r.criteria.length} rules.
          Each rule has a fixed weight and target; partial credit is proportional (e.g. 30% quantified bullets against a 50% target earns 60% of that rule&apos;s points).
          Points for avoiding mistakes only count when there&apos;s enough content to assess. AI is used only to suggest rewrites — it never changes the score.
          {' '}<Link href="/resume-analyser/how-it-works" style={{ color: 'var(--terracotta)', fontWeight: 600 }}>Every rule, its reason and source →</Link>
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <caption className="visually-hidden">Rubric weights</caption>
          <thead><tr>
            <th style={{ textAlign: 'left', padding: '0.3rem 0', borderBottom: '1px solid var(--parchment)' }}>Rule</th>
            <th style={{ textAlign: 'right', padding: '0.3rem 0', borderBottom: '1px solid var(--parchment)' }}>Points</th>
          </tr></thead>
          <tbody>
            {r.categories.flatMap(cat => [
              <tr key={cat.id}><td colSpan={2} style={{ paddingTop: '0.6rem', fontWeight: 700, color: 'var(--text-primary)' }}>{cat.label} — {cat.weight}</td></tr>,
              ...(byCat.get(cat.id) ?? []).map(c => (
                <tr key={c.id}><td style={{ padding: '0.15rem 0 0.15rem 0.8rem' }}>{c.title} <span style={{ color: 'var(--text-muted)' }}>— {c.target}</span></td><td style={{ textAlign: 'right', verticalAlign: 'top' }}>{c.weight}</td></tr>
              )),
            ])}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function ReportView({ data }: { data: AnalyseResponse }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <Hero data={data} />
      <FixPlan r={data.report} />
      <Breakdown r={data.report} />
      <Bullets data={data} />
      <Summary coaching={data.coaching} />
      <Criteria data={data} />
      <HowScored r={data.report} />
    </div>
  );
}
