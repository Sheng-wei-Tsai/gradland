'use client';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { CRITERIA, CHECKS_WEIGHT, INJECTION_CAP, type Quote, type ResumeAnalysis } from '@/lib/resume-analyser';
import { CHECK_RULES, type ResumeCheck } from '@/lib/resume-checks';
import { RESUME_SOURCES } from '@/lib/resume-sources';

const METHOD_HREF = '/resume-analyser/how-it-works';

function scoreColour(score: number) {
  return score >= 80 ? 'var(--jade)' : score >= 60 ? 'var(--gold)' : 'var(--terracotta)';
}

function ScoreRing({ score, size = 80 }: { score: number; size?: number }) {
  const color = scoreColour(score);
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--parchment)" strokeWidth="7" />
        <circle
          cx="40" cy="40" r="34" fill="none"
          stroke={color} strokeWidth="7"
          strokeDasharray={`${(score / 100) * 213.6} 213.6`}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: size > 60 ? '1.3rem' : '0.9rem', fontWeight: 700, color, lineHeight: 1 }}>{score}</span>
      </div>
    </div>
  );
}

const STATUS = {
  pass: { icon: '✓', label: 'Pass',    color: 'var(--jade)',       bg: 'rgba(30,122,82,0.06)',  border: 'rgba(30,122,82,0.2)' },
  warn: { icon: '!', label: 'Warning', color: 'var(--gold)',       bg: 'rgba(200,138,20,0.07)', border: 'rgba(200,138,20,0.25)' },
  fail: { icon: '✕', label: 'Fail',    color: 'var(--terracotta)', bg: 'rgba(192,40,28,0.06)',  border: 'rgba(192,40,28,0.2)' },
} as const;

const PRIORITY_COLOR = { high: 'var(--terracotta)', medium: 'var(--gold)', low: 'var(--text-muted)' };

const PROGRESS_STEPS = [
  { icon: '📤', label: 'Reading your PDF',         detail: 'Extracting the text an applicant tracking system would see…' },
  { icon: '🔍', label: 'Running automatic checks', detail: 'Length, contact details, work rights, dates, numbers, spelling…' },
  { icon: '📊', label: 'Rating content',           detail: 'Claude rates five criteria against the rubric and quotes your resume…' },
];

const card: React.CSSProperties = {
  background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', padding: '1.2rem 1.4rem',
};
const h2: React.CSSProperties = {
  fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700, color: 'var(--brown-dark)', margin: '0 0 0.35rem',
};
const sub: React.CSSProperties = { fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0 0 0.9rem', lineHeight: 1.5 };

function Quoted({ text }: { text: string }) {
  return (
    <span style={{
      display: 'inline-block', fontSize: '0.78rem', padding: '0.15rem 0.5rem', borderRadius: '6px',
      background: 'var(--parchment)', color: 'var(--text-secondary)', lineHeight: 1.45,
    }}>
      “{text}”
    </span>
  );
}

function QuoteLine({ q }: { q: Quote }) {
  return (
    <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
      <Quoted text={q.quote} />
      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: q.found ? 'var(--jade)' : 'var(--terracotta)' }}>
        {q.found ? 'found in your PDF' : 'not found in your PDF text — treat with caution'}
      </span>
    </li>
  );
}

function CheckRow({ c }: { c: ResumeCheck }) {
  const cfg = STATUS[c.status];
  return (
    <div style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: '8px', padding: '0.7rem 0.9rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline' }}>
        <span aria-hidden="true" style={{ fontWeight: 800, color: cfg.color, width: '1rem', textAlign: 'center' }}>{cfg.icon}</span>
        <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--brown-dark)' }}>{c.title}</span>
        <span style={{ marginLeft: 'auto', fontSize: '0.68rem', fontWeight: 700, color: cfg.color }}>{cfg.label}</span>
      </div>
      <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5, paddingLeft: '1.5rem' }}>{c.detail}</p>
      {c.evidence.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', margin: '0.4rem 0 0', paddingLeft: '1.5rem' }}>
          {c.evidence.map((e, i) => <Quoted key={i} text={e} />)}
        </div>
      )}
      <details style={{ paddingLeft: '1.5rem', marginTop: '0.35rem' }}>
        <summary style={{ fontSize: '0.72rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Why this check</summary>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0.3rem 0 0' }}>{c.basis}</p>
        {c.sources.length > 0 && (
          <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1rem' }}>
            {c.sources.map((id) => {
              const src = RESUME_SOURCES[id];
              return (
                <li key={id} style={{ fontSize: '0.72rem', lineHeight: 1.5 }}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="resume-external-link" style={{ color: 'var(--terracotta)' }}>
                    {src.publisher}: {src.title}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </details>
    </div>
  );
}

function CheckGroup({ title, intro, checks }: { title: string; intro: string; checks: ResumeCheck[] }) {
  const open = checks.filter((c) => c.status !== 'pass');
  const passed = checks.filter((c) => c.status === 'pass');
  return (
    <div style={card}>
      <h2 style={h2}>{title}</h2>
      <p style={sub}>{intro}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {open.map((c) => <CheckRow key={c.id} c={c} />)}
        {passed.length > 0 && (
          <details>
            <summary style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--jade)', cursor: 'pointer', padding: '0.3rem 0' }}>
              {passed.length} check{passed.length === 1 ? '' : 's'} passed
            </summary>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.4rem' }}>
              {passed.map((c) => <CheckRow key={c.id} c={c} />)}
            </div>
          </details>
        )}
      </div>
    </div>
  );
}

function RatingBar({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 3`} style={{ display: 'inline-flex', gap: '3px' }}>
      {[1, 2, 3].map((n) => (
        <span key={n} style={{
          width: 18, height: 6, borderRadius: 99,
          background: n <= rating ? scoreColour((rating / 3) * 100) : 'var(--parchment)',
        }} />
      ))}
    </span>
  );
}

function ScoreBreakdown({ a }: { a: ResumeAnalysis }) {
  const counts = { pass: 0, warn: 0, fail: 0 };
  a.checks.forEach((c) => counts[c.status]++);
  const multiplier = 1 - CHECKS_WEIGHT + CHECKS_WEIGHT * (a.checksScore / 100);
  const capped = a.checks.some((c) => c.id === 'hidden-instructions' && c.status === 'fail');
  const row: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.8rem', padding: '0.25rem 0' };
  return (
    <div style={{ marginTop: '1rem', borderTop: '1px solid var(--parchment)', paddingTop: '0.9rem' }}>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>
        How this score was worked out
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-secondary)' }}>Content: 5 criteria rated 0–3 by Claude</span>
        <strong style={{ color: scoreColour(a.contentScore) }}>{a.contentScore}/100</strong>
      </div>
      <div style={row}>
        <span style={{ color: 'var(--text-secondary)' }}>
          Automatic checks: {counts.pass} passed, {counts.warn} warning{counts.warn === 1 ? '' : 's'}, {counts.fail} failed
        </span>
        <strong style={{ color: scoreColour(a.checksScore) }}>{a.checksScore}/100</strong>
      </div>
      <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0.4rem 0 0', lineHeight: 1.55 }}>
        Score = content × ({(1 - CHECKS_WEIGHT).toFixed(1)} + {CHECKS_WEIGHT.toFixed(1)} × checks) = {a.contentScore} × {multiplier.toFixed(2)}
        {capped ? `, capped at ${INJECTION_CAP} because the resume contains instructions aimed at AI screeners` : ''} = <strong>{a.overallScore}</strong>.
        {' '}Content decides the score; failed checks take up to {Math.round(CHECKS_WEIGHT * 100)}% off it.
        {' '}{a.quotesFound.found} of {a.quotesFound.total} quotes Claude gave were found word for word in your PDF.
        {' '}<Link href={METHOD_HREF} style={{ color: 'var(--terracotta)', fontWeight: 600 }}>How the analyser works →</Link>
      </p>
    </div>
  );
}

export default function ResumeAnalyserPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [progStep, setProgStep] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ResumeAnalysis | null>(null);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  function handleFile(f: File) {
    if (f.type !== 'application/pdf') { setError('Please upload a PDF file.'); return; }
    if (f.size > 5 * 1024 * 1024)    { setError('PDF must be under 5 MB.'); return; }
    setFile(f); setError(''); setResult(null);
  }

  async function analyse() {
    if (!file) return;
    setAnalysing(true); setError(''); setResult(null); setProgStep(1);
    const stepTimer = setTimeout(() => setProgStep(2), 1500);
    const stepTimer2 = setTimeout(() => setProgStep(3), 3000);
    try {
      const form = new FormData();
      form.append('resume', file);
      const res = await fetch('/api/resume-analyse', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Analysis failed.'); return; }
      setResult(data as ResumeAnalysis);
    } catch {
      setError('Network error — please try again.');
    } finally {
      clearTimeout(stepTimer); clearTimeout(stepTimer2);
      setAnalysing(false); setProgStep(0);
    }
  }

  if (loading) return null;

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 1.5rem', paddingBottom: '5rem' }}>

      <div style={{ paddingTop: '2.5rem' }}>
        <Link href="/dashboard" style={{ fontSize: '0.85rem', color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600 }}>
          ← Dashboard
        </Link>
      </div>

      <div style={{ paddingTop: '1.5rem', paddingBottom: '2rem' }}>
        <h1 style={{ fontFamily: "'Lora', serif", fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', fontWeight: 700, color: 'var(--brown-dark)', lineHeight: 1.15, marginBottom: '0.6rem' }}>
          AU Resume Analyser
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: '58ch', margin: 0 }}>
          Upload your resume PDF. We run {Object.keys(CHECK_RULES).length} automatic checks on the text an applicant tracking
          system would read, then Claude rates the content against a five-part rubric, quoting your resume for every rating.{' '}
          <Link href={METHOD_HREF} style={{ color: 'var(--terracotta)', fontWeight: 600 }}>What we check and why</Link>
        </p>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
        onClick={() => fileRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? 'var(--terracotta)' : file ? 'var(--jade)' : 'var(--parchment)'}`,
          borderRadius: '12px', padding: '2.5rem 1.5rem',
          textAlign: 'center', cursor: 'pointer',
          background: dragging ? 'rgba(192,40,28,0.04)' : file ? 'rgba(30,122,82,0.04)' : 'var(--warm-white)',
          transition: 'all 0.2s',
          marginBottom: '1rem',
        }}
      >
        <input ref={fileRef} type="file" accept=".pdf" aria-label="Resume PDF" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{file ? '📄' : '⬆️'}</div>
        {file ? (
          <>
            <p style={{ fontWeight: 700, color: 'var(--jade)', margin: '0 0 0.2rem', fontSize: '0.95rem' }}>{file.name}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>{(file.size / 1024).toFixed(0)} KB — click to change</p>
          </>
        ) : (
          <>
            <p style={{ fontWeight: 600, color: 'var(--brown-dark)', margin: '0 0 0.2rem' }}>Drop your PDF here, or click to browse</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
              PDF only · max 5 MB · sent to Anthropic&apos;s Claude for rating; Gradland keeps only the scores, not the file
            </p>
          </>
        )}
      </div>

      {error && (
        <p role="alert" style={{ color: 'var(--terracotta)', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: 1.55 }}>{error}</p>
      )}

      <button
        onClick={analyse}
        disabled={!file || analysing}
        style={{
          width: '100%', padding: '0.85rem', borderRadius: '10px', border: 'none',
          background: !file || analysing ? 'var(--parchment)' : 'var(--terracotta)',
          color: !file || analysing ? 'var(--text-muted)' : 'white',
          fontWeight: 700, fontSize: '1rem', cursor: !file || analysing ? 'not-allowed' : 'pointer',
          fontFamily: 'inherit', transition: 'all 0.15s', marginBottom: '2rem',
        }}
      >
        {analysing ? '🔍 Analysing your resume...' : '🚀 Analyse My Resume'}
      </button>

      {analysing && (
        <div style={{ padding: '2rem 0' }} aria-live="polite">
          {PROGRESS_STEPS.map((step, i) => {
            const done = progStep > i + 1;
            const active = progStep === i + 1;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', padding: '0.65rem 0', opacity: active ? 1 : done ? 0.5 : 0.25 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: done ? 'rgba(30,122,82,0.12)' : active ? 'var(--terracotta)' : 'var(--parchment)',
                }}>
                  {done ? '✓' : step.icon}
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: active ? 'var(--brown-dark)' : 'var(--text-muted)' }}>{step.label}</div>
                  {active && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{step.detail}</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Overall score and how it was reached */}
          <div style={{ ...card, padding: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
              <ScoreRing score={result.overallScore} size={76} />
              <div>
                <div style={{ fontFamily: "'Lora', serif", fontWeight: 700, fontSize: '1.2rem', color: 'var(--brown-dark)', marginBottom: '0.2rem' }}>
                  {result.scoreLabel}
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: scoreColour(result.overallScore), marginBottom: '0.4rem' }}>
                  {result.interviewReadiness}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>{result.summary}</p>
              </div>
            </div>
            <ScoreBreakdown a={result} />
          </div>

          {result.actionItems.length > 0 && (
            <div style={card}>
              <h2 style={h2}>🎯 What to change first</h2>
              <p style={sub}>Suggested by Claude from the ratings below.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {result.actionItems.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start', padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid var(--parchment)' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '0.15rem 0.55rem', borderRadius: '99px', background: 'var(--parchment)', color: PRIORITY_COLOR[item.priority], whiteSpace: 'nowrap', flexShrink: 0, marginTop: '0.1rem' }}>
                      {item.priority.toUpperCase()}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.action}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <CheckGroup
            title="What an applicant tracking system reads"
            intro="Rule-based checks on the text inside your PDF — the same text recruitment software parses. No AI involved."
            checks={result.checks.filter((c) => c.audience === 'ats')}
          />
          <CheckGroup
            title="What a recruiter checks first"
            intro="Rule-based checks for what Australian recruiters look for on a first skim. Expand “Why this check” for the source."
            checks={result.checks.filter((c) => c.audience === 'recruiter')}
          />

          {/* Rubric ratings */}
          <div style={card}>
            <h2 style={h2}>✍️ Content, rated against the rubric</h2>
            <p style={sub}>
              Claude rated each criterion 0–3 using the fixed descriptions on the{' '}
              <Link href={METHOD_HREF} style={{ color: 'var(--terracotta)' }}>methodology page</Link>. Every quote is checked against your PDF&apos;s text.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {result.criteria.map((c) => {
                const def = CRITERIA.find((x) => x.id === c.id);
                return (
                  <div key={c.id} style={{ borderTop: '1px solid var(--parchment)', paddingTop: '0.8rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--brown-dark)' }}>{c.label}</span>
                      <RatingBar rating={c.rating} />
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>{c.rating}/3</span>
                    </div>
                    {def && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', margin: '0 0 0.3rem' }}>
                        Rubric {c.rating}: {def.anchors[c.rating]}
                      </p>
                    )}
                    <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', margin: '0 0 0.4rem', lineHeight: 1.55 }}>{c.feedback}</p>
                    {c.evidence.length > 0 && (
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {c.evidence.map((q, i) => <QuoteLine key={i} q={q} />)}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {result.strengths.length > 0 && (
            <div style={card}>
              <h2 style={h2}>✓ Strengths</h2>
              <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
                {result.strengths.map((s, i) => (
                  <li key={i} style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', lineHeight: 1.5 }}>
                    {s.point}
                    {s.evidence.length > 0 && (
                      <ul style={{ listStyle: 'none', padding: 0, margin: '0.3rem 0 0' }}>
                        {s.evidence.map((q, j) => <QuoteLine key={j} q={q} />)}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div style={card}>
            <h2 style={h2}>🇦🇺 Roles and skills</h2>
            <p style={sub}>Claude&apos;s suggestion from your resume alone. It is not based on job-ad data.</p>
            <div style={{ marginBottom: '0.8rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>Roles this resume fits now</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                {result.topRolesMatch.map((r, i) => (
                  <span key={i} style={{ fontSize: '0.8rem', fontWeight: 600, padding: '0.2rem 0.7rem', borderRadius: '99px', border: '1px solid var(--parchment)', color: 'var(--terracotta)' }}>{r}</span>
                ))}
              </div>
            </div>
            {result.missingSkills.length > 0 && (
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>Often asked for in those roles, not shown in your resume</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                  {result.missingSkills.map((s, i) => (
                    <span key={i} style={{ fontSize: '0.8rem', padding: '0.2rem 0.7rem', borderRadius: '99px', border: '1px solid var(--parchment)', color: 'var(--text-secondary)' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ ...card, borderLeft: '4px solid var(--terracotta)' }}>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--terracotta)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 0.75rem' }}>
              ⚡ What to do next
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {result.topRolesMatch.length > 0 && (
                <Link href={`/jobs?keywords=${encodeURIComponent(result.topRolesMatch[0])}`} style={whatNowLink}>
                  <span style={whatNowEmoji}>💼</span>
                  <div>
                    <div style={whatNowTitle}>Search jobs matching your profile</div>
                    <div style={whatNowDesc}>{result.topRolesMatch[0]} roles in Australia</div>
                  </div>
                  <span style={whatNowArrow}>→</span>
                </Link>
              )}
              <Link href="/interview-prep" style={whatNowLink}>
                <span style={whatNowEmoji}>🎯</span>
                <div>
                  <div style={whatNowTitle}>Practise your interview</div>
                  <div style={whatNowDesc}>Be ready to talk through every bullet on your resume</div>
                </div>
                <span style={whatNowArrow}>→</span>
              </Link>
              {result.missingSkills.length > 0 && (
                <Link href="/learn" style={whatNowLink}>
                  <span style={whatNowEmoji}>📚</span>
                  <div>
                    <div style={whatNowTitle}>Close your skill gaps</div>
                    <div style={whatNowDesc}>Missing: {result.missingSkills.slice(0, 3).join(', ')}</div>
                  </div>
                  <span style={whatNowArrow}>→</span>
                </Link>
              )}
            </div>
          </div>

          <button
            onClick={() => { setFile(null); setResult(null); setError(''); if (fileRef.current) fileRef.current.value = ''; }}
            style={{ background: 'none', border: '1px solid var(--parchment)', borderRadius: '8px', padding: '0.6rem 1.2rem', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.85rem' }}
          >
            ↩ Analyse another resume
          </button>
        </div>
      )}
    </div>
  );
}

const whatNowLink: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '0.75rem',
  padding: '0.65rem 0.8rem', borderRadius: '8px',
  background: 'var(--warm-white)', border: '1px solid var(--parchment)',
  textDecoration: 'none', color: 'inherit',
  transition: 'border-color 0.15s ease',
};
const whatNowEmoji: React.CSSProperties = { fontSize: '1.2rem', flexShrink: 0 };
const whatNowTitle: React.CSSProperties = { fontSize: '0.85rem', fontWeight: 600, color: 'var(--brown-dark)' };
const whatNowDesc: React.CSSProperties  = { fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' };
const whatNowArrow: React.CSSProperties = { marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '1rem', flexShrink: 0 };
