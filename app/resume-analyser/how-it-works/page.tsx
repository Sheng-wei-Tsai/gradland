import type { Metadata } from 'next';
import Link from 'next/link';
import { parseResumeText } from '@/lib/resume/parse';
import { ROLES, roleById } from '@/lib/resume/skills';
import { MIN_ADS, WINDOW_DAYS } from '@/lib/resume/demand';
import {
  CATEGORY_LABELS, LABEL_BANDS, MARKET_TARGET_COVERAGE, READINESS_BANDS, RELEVANCE_CAP,
  RELEVANCE_MIN_COVERAGE, RUBRIC_VERSION, SRC, baselineDemand, scoreResume,
  type CategoryId, type Criterion,
} from '@/lib/resume/rubric';
import { RESUME_ANALYSER_MODEL } from '@/lib/resume-analyser';

export const metadata: Metadata = {
  title: 'How the resume analyser works — Gradland',
  description:
    'Every rule the Gradland resume analyser scores, its weight, its target, why it matters and the Australian source behind it. The score is calculated in code: the same resume always gets the same score.',
};

// The rule list is generated from the scoring code itself, so this page can't drift
// from what the analyser actually does. Rule targets shown are the graduate ones.
const RULES: Criterion[] = scoreResume({
  doc: parseResumeText(['Sample']),
  role: roleById('software-engineer')!,
  level: 'graduate',
  demand: baselineDemand(roleById('software-engineer')!),
}).criteria;

const card: React.CSSProperties = {
  background: 'var(--warm-white)',
  border: '1px solid var(--panel-border)',
  borderRadius: '14px',
  padding: '1.1rem 1.3rem',
  marginBottom: '0.8rem',
};
const h2: React.CSSProperties = {
  fontFamily: "'Lora', serif",
  fontSize: '1.35rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  margin: '2.5rem 0 0.6rem',
};
const h3: React.CSSProperties = {
  fontFamily: "'Lora', serif",
  fontSize: '1.02rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  margin: '0 0 0.4rem',
};
const p: React.CSSProperties = { color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7, margin: '0 0 0.8rem' };
const small: React.CSSProperties = { color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.6, margin: 0 };
const list: React.CSSProperties = { ...p, paddingLeft: '1.2rem' };
const strong: React.CSSProperties = { color: 'var(--text-primary)' };

const pct = (n: number) => `${Math.round(n * 100)}%`;

function RuleCard({ c }: { c: Criterion }) {
  const isMarket = c.id === 'market-match';
  return (
    <div style={card} id={`rule-${c.id}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'baseline' }}>
        <h3 style={h3}>{isMarket ? 'Skills employers ask for in your target role' : c.title}</h3>
        <span style={{ ...small, whiteSpace: 'nowrap', fontWeight: 700 }}>{c.weight} pts</span>
      </div>
      <p style={{ ...p, marginBottom: '0.4rem' }}>
        <strong style={strong}>Target: </strong>
        {c.target}
      </p>
      <p style={{ ...p, marginBottom: '0.4rem' }}>
        <strong style={strong}>Why: </strong>
        {isMarket
          ? `ATS ranking and recruiter searches match the skills in the ad. When we have at least ${MIN_ADS} ads for your role from the last ${WINDOW_DAYS} days, each skill is weighted by the share of those ads that ask for it; otherwise we use a labelled baseline list for the role.`
          : c.why}
      </p>
      {c.critical && (
        <p style={{ ...small, marginBottom: '0.4rem' }}>
          <strong>Critical:</strong> failing this rule blocks “Ready to apply now”, whatever the total.
        </p>
      )}
      <p style={small}>
        {c.source ? (
          <>
            Source:{' '}
            <a href={c.source.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>
              {c.source.label}
            </a>
          </>
        ) : (
          'Gradland rule — no outside source.'
        )}
      </p>
    </div>
  );
}

export default function HowItWorksPage() {
  const cats = Object.keys(CATEGORY_LABELS) as CategoryId[];
  const weightOf = (id: CategoryId) => RULES.filter(r => r.category === id).reduce((n, r) => n + r.weight, 0);

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '3rem 1.5rem 4rem' }}>
      <Link href="/dashboard/resume-analyser" style={{ fontSize: '0.85rem', color: 'var(--terracotta)', fontWeight: 600, textDecoration: 'none' }}>
        ← Resume analyser
      </Link>
      <h1
        style={{
          fontFamily: "'Lora', serif",
          fontSize: 'clamp(1.7rem, 4vw, 2.3rem)',
          fontWeight: 700,
          color: 'var(--text-primary)',
          lineHeight: 1.15,
          margin: '1rem 0 0.7rem',
        }}
      >
        How the resume analyser works
      </h1>
      <p style={p}>
        Code measures, AI coaches. Your score comes from {RULES.length} published rules worth 100 points, calculated by our
        code from the text in your PDF. The same resume always gets the same score, and every point you lose comes with what
        we measured, the target, why it matters, the source and how to fix it. AI is used only to suggest rewrites of your
        weakest bullet points; it never changes the score.
      </p>
      <p style={small}>Rubric version {RUBRIC_VERSION}. When a rule changes, the version changes, and progress is only compared between checks on the same version.</p>

      <h2 style={h2}>What happens to your file</h2>
      <ol style={list}>
        <li>Our server reads the text layer out of your PDF — the same text an applicant tracking system reads — and counts its pages and images.</li>
        <li>If there is no readable text (a scan or an image), we stop and say so. Nothing is sent anywhere.</li>
        <li>The text is split into sections and bullet points, and the {RULES.length} rules are applied. This is plain code: no AI.</li>
        <li>
          Up to 5 of your weakest bullet points and your summary are sent as text (not the PDF) to Anthropic’s API, where{' '}
          {RESUME_ANALYSER_MODEL} suggests rewrites. Each suggestion is checked: it must match one of your bullets, start
          with an action verb, stay under 36 words and add no numbers that aren’t in your resume — gaps are left as
          [placeholders] for you to fill. Suggestions that fail are dropped.
        </li>
        <li>We store the score and the points for each rule against your account so you can track progress. We do not store the PDF or its text.</li>
      </ol>

      <h2 style={h2}>The 100 points</h2>
      <div style={card}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <caption className="visually-hidden">Points per category</caption>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '0.3rem 0', borderBottom: '1px solid var(--panel-border)', color: 'var(--text-primary)' }}>Category</th>
              <th style={{ textAlign: 'right', padding: '0.3rem 0', borderBottom: '1px solid var(--panel-border)', color: 'var(--text-primary)' }}>Points</th>
            </tr>
          </thead>
          <tbody>
            {cats.map(id => (
              <tr key={id}>
                <td style={{ padding: '0.35rem 0', color: 'var(--text-secondary)' }}>
                  <a href={`#cat-${id}`} style={{ color: 'var(--text-secondary)' }}>{CATEGORY_LABELS[id]}</a>
                </td>
                <td style={{ padding: '0.35rem 0', textAlign: 'right', color: 'var(--text-primary)', fontWeight: 700 }}>{weightOf(id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul style={list}>
        <li>Partial credit is proportional: 30% quantified bullets against a 50% target earns 60% of that rule’s points.</li>
        <li>
          Points for <em>avoiding</em> mistakes (no photo, no date of birth, Australian spelling…) only count in full when there
          is enough to assess — at least 3 bullet points and 120 words. An empty page can’t earn them.
        </li>
        <li>
          Market match: a skill only listed in your skills section, never shown in use, counts half. Covering{' '}
          {pct(MARKET_TARGET_COVERAGE)} of demand earns the full points.
        </li>
        <li>
          If your resume shows under {pct(RELEVANCE_MIN_COVERAGE)} of the skills your target role asks for, the total is capped
          at {RELEVANCE_CAP}: formatting can’t make up for missing role skills. The cap and its reason are shown on your result.
        </li>
        <li>Targets for page count and word count depend on the level you pick (graduate, mid or senior). This page shows the graduate targets.</li>
      </ul>

      <h2 style={h2}>Labels and readiness</h2>
      <div style={card}>
        <h3 style={h3}>Label</h3>
        <p style={{ ...small, marginBottom: '0.8rem' }}>
          {LABEL_BANDS.map((b, i) => `${b.min > 0 ? `${b.min}+` : `below ${LABEL_BANDS[i - 1].min}`}: ${b.label}`).join(' · ')}
        </p>
        <h3 style={h3}>Readiness</h3>
        <p style={small}>
          {READINESS_BANDS.map((b, i) => `${b.min > 0 ? `${b.min}+` : `below ${READINESS_BANDS[i - 1].min}`}${b.note ? ` ${b.note}` : ''}: “${b.label}”`).join(' · ')}
        </p>
      </div>

      <h2 style={h2}>Every rule</h2>
      <p style={p}>
        Each rule on your result shows the same fields plus what we measured on your resume and the lines it’s based on.
      </p>
      {cats.map(id => (
        <section key={id} aria-labelledby={`cat-${id}`}>
          <h3 id={`cat-${id}`} style={{ ...h3, fontSize: '1.1rem', margin: '1.6rem 0 0.7rem' }}>
            {CATEGORY_LABELS[id]} — {weightOf(id)} points
          </h3>
          {RULES.filter(r => r.category === id).map(r => <RuleCard key={r.id} c={r} />)}
        </section>
      ))}

      <h2 style={h2}>Roles we score against</h2>
      <p style={p}>
        Pick a target role, or we infer one from your titles and skills: {ROLES.map(r => r.label).join(', ')}.
      </p>

      <h2 style={h2}>What it does not do</h2>
      <ul style={list}>
        <li>It does not compare your resume with one specific job ad. Tailor it to each ad yourself.</li>
        <li>
          The rules are simple and literal. The spelling rule knows a fixed list of US spellings; the bullet rules depend on
          how your PDF lays out text. Every result shows the lines it is based on, so you can tell when a rule misread your layout.
        </li>
        <li>An AI rewrite can still read wrongly. Only use one that is true, and fill every [placeholder] with a real figure.</li>
        <li>No score tells you whether you will get an interview. Nobody outside an employer can measure that.</li>
      </ul>

      <h2 style={h2}>How we test it</h2>
      <p style={p}>
        We keep 12 sample resumes that each test one thing — a strong graduate resume, a near-empty scan, one with a date of
        birth and marital status, US spelling, keyword stuffing, hidden instructions for AI screeners, a four-page resume and
        others — each with an expected score range and the problems it must flag. Automated tests run them on every change and
        check that the same resume scores the same twice. The AI rewrites are tested separately for inventing facts.
      </p>

      <h2 style={h2} id="sources">Sources</h2>
      <ul style={list}>
        {Object.values(SRC).map(s => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>{s.label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
