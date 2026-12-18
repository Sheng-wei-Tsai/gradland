'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import UpgradeCTA from '@/components/UpgradeCTA';
import { ROLES } from '@/lib/resume/skills';
import type { Level } from '@/lib/resume/rubric';
import ReportView, { type AnalyseResponse } from './ReportView';

const LEVELS: { value: Level; label: string }[] = [
  { value: 'graduate', label: 'Graduate / junior (0–2 yrs)' },
  { value: 'mid',      label: 'Mid-level (3–5 yrs)' },
  { value: 'senior',   label: 'Senior (6+ yrs)' },
];

const STEPS = ['Reading the text an ATS sees', 'Measuring 20 rules', 'Comparing with Australian job ads', 'Drafting rewrites'];

const field: React.CSSProperties = {
  width: '100%', padding: '0.6rem 0.75rem', borderRadius: 8, border: '1px solid var(--parchment)',
  background: 'var(--warm-white)', color: 'var(--text-primary)', fontSize: '0.9rem', fontFamily: 'inherit',
};

export default function ResumeAnalyserPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState<string>('auto');
  const [level, setLevel] = useState<Level>('graduate');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [needsPro, setNeedsPro] = useState(false);
  const [result, setResult] = useState<AnalyseResponse | null>(null);

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading, router]);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep(s => Math.min(s + 1, STEPS.length - 1)), 1600);
    return () => clearInterval(t);
  }, [busy]);

  function pick(f: File) {
    if (f.type !== 'application/pdf') { setError('Please upload a PDF file.'); return; }
    if (f.size > 5 * 1024 * 1024) { setError('PDF must be under 5 MB.'); return; }
    setFile(f); setError('');
  }

  async function analyse() {
    if (!file) return;
    setBusy(true); setStep(0); setError(''); setNeedsPro(false);
    try {
      const form = new FormData();
      form.append('resume', file);
      if (role !== 'auto') form.append('role', role);
      form.append('level', level);
      const res = await fetch('/api/resume-analyse', { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403) { setNeedsPro(true); return; }
      if (!res.ok) { setError(data.error ?? 'Analysis failed — please try again.'); return; }
      setResult(data as AnalyseResponse);
      if (role === 'auto') setRole((data as AnalyseResponse).report.role.id);
      requestAnimationFrame(() => document.getElementById('report')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch {
      setError('Network error — please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return null;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: '0 1rem 5rem' }}>
      <div style={{ paddingTop: '2.5rem' }}>
        <Link href="/dashboard" style={{ fontSize: '0.85rem', color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600 }}>← Dashboard</Link>
      </div>

      <header style={{ padding: '1.5rem 0 1.5rem' }}>
        <h1 style={{ fontFamily: "'Lora', serif", fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.15, margin: '0 0 0.6rem' }}>
          Resume analyser
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: '60ch', margin: 0 }}>
          Your resume is measured against 20 published rules for the Australian IT market — not a gut-feel AI score.
          Every point shows what was measured, the target, why it matters (with a source) and exactly how to fix it.
          Skills are compared with what Australian employers ask for in real job ads.
        </p>
      </header>

      <section style={{ background: 'var(--warm-white)', border: 'var(--panel-border)', borderRadius: 14, padding: '1.25rem', boxShadow: 'var(--panel-shadow)', marginBottom: '1.5rem' }}>
        <div
          role="button"
          tabIndex={0}
          aria-label={file ? `Selected ${file.name}. Press to choose a different PDF` : 'Choose a resume PDF'}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileRef.current?.click(); } }}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) pick(f); }}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? 'var(--terracotta)' : file ? 'var(--jade)' : 'var(--parchment)'}`,
            borderRadius: 12, padding: '2rem 1rem', textAlign: 'center', cursor: 'pointer', marginBottom: '1rem',
          }}
        >
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) pick(f); }} />
          {file ? (
            <>
              <p style={{ fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.2rem' }}>📄 {file.name}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>{(file.size / 1024).toFixed(0)} KB — click to change</p>
            </>
          ) : (
            <>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.2rem' }}>Drop your resume PDF here, or click to browse</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>PDF · max 5 MB · we store your scores, never your resume text</p>
            </>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'grid', gap: '0.3rem' }}>
            Target role
            <select value={role} onChange={e => setRole(e.target.value)} style={field}>
              <option value="auto">Detect from my resume</option>
              {ROLES.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </label>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'grid', gap: '0.3rem' }}>
            Experience level
            <select value={level} onChange={e => setLevel(e.target.value as Level)} style={field}>
              {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </label>
        </div>

        {error && <p role="alert" style={{ color: 'var(--vermilion)', fontSize: '0.85rem', margin: '0 0 0.75rem' }}>{error}</p>}

        <button type="button" onClick={analyse} disabled={!file || busy} style={{
          width: '100%', padding: '0.85rem', borderRadius: 10, border: 'none', fontWeight: 700, fontSize: '1rem', fontFamily: 'inherit',
          background: !file || busy ? 'var(--parchment)' : 'var(--terracotta)', color: !file || busy ? 'var(--text-muted)' : 'white',
          cursor: !file || busy ? 'not-allowed' : 'pointer', minHeight: 48,
        }}>
          {busy ? `${STEPS[step]}…` : result ? 'Re-check my resume' : 'Analyse my resume'}
        </button>
        <div role="status" aria-live="polite" className="visually-hidden">{busy ? STEPS[step] : result ? `Score ${result.report.score} out of 100` : ''}</div>
      </section>

      {needsPro && (
        <UpgradeCTA
          headline="The resume analyser is a Pro feature"
          body="Pro measures your resume against 20 published rules, compares your skills with live Australian job ads, and rewrites your weakest bullets — re-check as often as you like to track your score."
        />
      )}

      {result && (
        <div id="report" style={{ scrollMarginTop: '1rem' }}>
          <ReportView data={result} />
        </div>
      )}
    </div>
  );
}
