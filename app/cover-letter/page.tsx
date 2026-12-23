'use client';
import SectionIntro from '@/components/SectionIntro';
import { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import UpgradeCTA from '@/components/UpgradeCTA';
import { supabase } from '@/lib/supabase';
import { useSearchParams } from 'next/navigation';

const BACKGROUND_KEY = 'cover_letter_background';

interface CoverLetterHistoryItem {
  id: string;
  job_title: string;
  company: string;
  cover_letter: string;
  created_at: string;
}

const BACKGROUND_PLACEHOLDER = `Example:
- Recent IT graduate (Bachelor of IT, Griffith University, 2026)
- 1 year internship at XYZ as a fullstack developer (React, Node.js, PostgreSQL)
- Built a personal blog with AI digest pipeline and job search engine
- Strong in TypeScript, Next.js, Supabase, REST APIs
- Based in Brisbane, Australia, open to hybrid/remote roles
- Looking for graduate developer or junior fullstack roles`;

function CoverLetterContent() {
  const { user }       = useAuth();
  const searchParams   = useSearchParams();

  const [jobTitle,        setJobTitle]        = useState(searchParams.get('title') ?? '');
  const [company,         setCompany]         = useState(searchParams.get('company') ?? '');
  const [jobDescription,  setJobDescription]  = useState(searchParams.get('desc') ?? '');
  const [background,      setBackground]      = useState('');
  const [output,          setOutput]          = useState('');
  const [generating,      setGenerating]      = useState(false);
  const [error,           setError]           = useState('');
  const [needsPro,        setNeedsPro]        = useState(false);
  const [needsAuth,       setNeedsAuth]       = useState(false);
  const [saved,           setSaved]           = useState(false);
  const [copied,          setCopied]          = useState(false);
  const [history,         setHistory]         = useState<CoverLetterHistoryItem[]>([]);
  const [showHistory,     setShowHistory]     = useState(false);
  const outputRef = useRef<HTMLTextAreaElement>(null);

  const [storageReady, setStorageReady] = useState(false);
  // Persist background locally so they don't retype it every time
  useEffect(() => {
    try {
      const savedBg = localStorage.getItem(BACKGROUND_KEY);
      if (savedBg) setBackground(savedBg);
    } catch { /* storage unavailable */ }
    setStorageReady(true);
  }, []);
  useEffect(() => {
    if (!storageReady) return;
    try {
      if (background) localStorage.setItem(BACKGROUND_KEY, background);
      else localStorage.removeItem(BACKGROUND_KEY);
    } catch { /* storage unavailable */ }
  }, [background, storageReady]);

  // Load history if logged in
  useEffect(() => {
    if (!user) return;
    supabase
      .from('cover_letters')
      .select('id, job_title, company, cover_letter, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }) => setHistory(data ?? []));
  }, [user]);

  const canGenerate = Boolean(
    jobTitle.trim() && company.trim() && jobDescription.trim() && background.trim()
  );

  const generate = async () => {
    if (!canGenerate) return;
    setGenerating(true);
    setOutput('');
    setError('');
    setNeedsPro(false);
    setNeedsAuth(false);
    setSaved(false);

    try {
      const res = await fetch('/api/cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          company: company.trim(),
          jobDescription: jobDescription.trim(),
          background: background.trim(),
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null) as { error?: string } | null;
        if (res.status === 401) {
          setNeedsAuth(true);
          setError('Please sign in to generate cover letters.');
          return;
        }
        if (res.status === 403) {
          setNeedsPro(true);
          return;
        }
        throw new Error(body?.error || 'Generation failed — please try again.');
      }

      if (!res.body) throw new Error('Empty response — please try again.');

      // Read the stream
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        full += chunk;
        setOutput(full);
        // Auto-scroll output
        if (outputRef.current) {
          outputRef.current.scrollTop = outputRef.current.scrollHeight;
        }
      }

      full += decoder.decode();
      if (!full.trim()) throw new Error('No letter was generated. Please try again.');
      setOutput(full);

      // Auto-save to Supabase if logged in
      if (user && full) {
        const { data } = await supabase.from('cover_letters').insert({
          user_id:         user.id,
          job_title:       jobTitle.trim(),
          company:         company.trim(),
          job_description: jobDescription.trim(),
          cover_letter:    full,
        }).select('id,job_title,company,cover_letter,created_at').maybeSingle();
        if (data) {
          setHistory(prev => [data, ...prev].slice(0, 10));
          setSaved(true);
        } else {
          setError('Your letter could not be saved. Copy it before leaving this page.');
        }
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy to clipboard — please select and copy the text manually.');
    }
  };

  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `cover-letter-${company.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadFromHistory = (item: CoverLetterHistoryItem) => {
    setJobTitle(item.job_title);
    setCompany(item.company);
    setOutput(item.cover_letter);
    setShowHistory(false);
  };

  const inputStyle = {
    width: '100%', padding: '0.7rem 1rem', borderRadius: '10px',
    border: '1px solid var(--parchment)', fontSize: '0.95rem',
    background: 'var(--warm-white)', color: 'var(--brown-dark)',
    fontFamily: 'inherit', boxSizing: 'border-box' as const,
  };
  const labelStyle = {
    display: 'block', fontSize: '0.85rem', fontWeight: 600,
    color: 'var(--text-secondary)', marginBottom: '0.4rem',
  };

  return (
    <div className="guide-page">
      <SectionIntro title="Your cover letter" scene="wattle">
        Bring a job ad and a project you loved working on. Use the first draft as a starting point, then make it sound like you.
        {!user && <> <Link href="/login">Sign in</Link> to save your drafts.</>}
      </SectionIntro>

      <div className="cl-grid">

        {/* ── LEFT: Inputs ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>

          <div style={{
            background: 'var(--warm-white)', border: '1px solid var(--parchment)',
            borderRadius: '16px', padding: '1.4rem',
            display: 'flex', flexDirection: 'column', gap: '1rem',
          }}>
            <h2 style={{ fontFamily: "'Lora', serif", fontSize: '1.1rem', fontWeight: 600, color: 'var(--brown-dark)', margin: 0 }}>
              Job Details
            </h2>

            <div>
              <label htmlFor="cl-job-title" style={labelStyle}>Job Title *</label>
              <input
                id="cl-job-title"
                style={inputStyle} value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                placeholder="e.g. Junior Software Developer"
              />
            </div>

            <div>
              <label htmlFor="cl-company" style={labelStyle}>Company *</label>
              <input
                id="cl-company"
                style={inputStyle} value={company}
                onChange={e => setCompany(e.target.value)}
                placeholder="e.g. Atlassian"
              />
            </div>

            <div>
              <label htmlFor="cl-job-description" style={labelStyle}>Job Description * <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(paste from job listing)</span></label>
              <textarea
                id="cl-job-description"
                style={{ ...inputStyle, minHeight: '180px', resize: 'vertical', lineHeight: 1.6 }}
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here..."
              />
            </div>
          </div>

          <div style={{
            background: 'var(--warm-white)', border: '1px solid var(--parchment)',
            borderRadius: '16px', padding: '1.4rem',
          }}>
            <label htmlFor="cl-background" style={{ ...labelStyle, fontSize: '1rem', marginBottom: '0.6rem' }}>
              Your Background *
              <span style={{ fontWeight: 400, fontSize: '0.82rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                (saved automatically)
              </span>
            </label>
            <textarea
              id="cl-background"
              style={{ ...inputStyle, minHeight: '160px', resize: 'vertical', lineHeight: 1.6, fontSize: '0.9rem' }}
              value={background}
              onChange={e => setBackground(e.target.value)}
              placeholder={BACKGROUND_PLACEHOLDER}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              Fill this in once — it's saved to your browser and reused every time.
            </p>
          </div>

          <button
            onClick={generate}
            disabled={generating || !canGenerate}
            className="cl-generate"
            style={{
              background: generating || !canGenerate ? 'var(--parchment)' : 'var(--terracotta)',
              color: generating || !canGenerate ? 'var(--text-muted)' : 'white',
              border: 'none', borderRadius: '12px',
              padding: '0.9rem', fontSize: '1rem', fontWeight: 600,
              cursor: generating || !canGenerate ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {generating ? '✍️ Writing...' : '✨ Generate Cover Letter'}
          </button>
        </div>

        {/* ── RIGHT: Output ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>

          {/* History button */}
          {user && history.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowHistory(v => !v)} style={{
                background: 'none', border: '1px solid var(--parchment)',
                borderRadius: '99px', padding: '0.3rem 0.9rem',
                fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer',
              }}>
                📋 History ({history.length})
              </button>
            </div>
          )}

          {/* History dropdown */}
          {showHistory && (
            <div style={{
              background: 'var(--warm-white)', border: '1px solid var(--parchment)',
              borderRadius: '12px', padding: '0.8rem',
              display: 'flex', flexDirection: 'column', gap: '0.4rem',
            }}>
              {history.map(item => (
                <button key={item.id} onClick={() => loadFromHistory(item)}
                  className="cover-letter-history-item"
                  style={{
                    border: 'none', textAlign: 'left',
                    padding: '0.5rem 0.6rem', borderRadius: '8px', cursor: 'pointer',
                    fontSize: '0.85rem', color: 'var(--brown-dark)',
                  }}
                >
                  <strong>{item.job_title}</strong> at {item.company}
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginLeft: '0.5rem' }}>
                    {new Date(item.created_at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Output area */}
          <div className="cl-output-area" style={{
            flex: 1, background: 'var(--warm-white)', border: '1px solid var(--parchment)',
            borderRadius: '16px', padding: '1.4rem',
            display: 'flex', flexDirection: 'column', gap: '1rem',
            minHeight: '500px',
          }}>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Check every company fact, number and experience before you send. A draft is writing help, not proof that the letter will lead to an interview.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontFamily: "'Lora', serif", fontSize: '1.1rem', fontWeight: 600, color: 'var(--brown-dark)', margin: 0 }}>
                Generated Letter
                {saved && <span style={{ fontSize: '0.78rem', fontWeight: 400, color: 'var(--jade)', marginLeft: '0.5rem' }}>✓ Saved</span>}
              </h2>
              {output && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={copy} style={{
                    background: 'none', border: '1px solid var(--parchment)',
                    borderRadius: '99px', padding: '0.3rem 0.8rem',
                    fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-secondary)',
                  }}>
                    {copied ? '✓ Copied!' : 'Copy'}
                  </button>
                  <button onClick={download} style={{
                    background: 'none', border: '1px solid var(--parchment)',
                    borderRadius: '99px', padding: '0.3rem 0.8rem',
                    fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-secondary)',
                  }}>
                    Download
                  </button>
                  <button onClick={generate} disabled={generating} style={{
                    background: 'var(--terracotta)', color: 'white',
                    border: 'none', borderRadius: '99px',
                    padding: '0.3rem 0.8rem', fontSize: '0.8rem', cursor: 'pointer',
                  }}>
                    Regenerate
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div role="alert" style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--vermilion)', background: 'rgba(192,40,28,0.08)', color: 'var(--vermilion)', fontSize: '0.88rem' }}>
                {error}
                {needsAuth && (
                  <>
                    {' '}
                    <Link href="/login?next=/cover-letter" style={{ color: 'var(--terracotta)', fontWeight: 600 }}>
                      Sign in →
                    </Link>
                  </>
                )}
              </div>
            )}

            {needsPro && (
              <UpgradeCTA
                headline="Cover letter generation is a Pro feature"
                body="Upgrade to Pro to draft tailored Australian IT cover letters from any job ad and save your history."
              />
            )}

            {!output && !generating && !needsPro && (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.5rem', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem' }}>✍️</div>
                <p style={{ fontFamily: "'Caveat', cursive", fontSize: '1.2rem' }}>
                  Your cover letter will appear here
                </p>
              </div>
            )}

            {(output || generating) && (
              <textarea
                ref={outputRef}
                readOnly={generating}
                value={generating && !output ? 'Writing...' : output}
                onChange={e => setOutput(e.target.value)}
                style={{
                  flex: 1, border: 'none', resize: 'none',
                  background: 'transparent', fontSize: '0.92rem',
                  lineHeight: 1.8, color: 'var(--brown-dark)',
                  fontFamily: 'Georgia, serif', minHeight: '420px',
                  cursor: generating ? 'default' : 'text',
                }}
              />
            )}
          </div>

          {output && !generating && (
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              ✏️ Click the letter to edit directly — copy will capture your changes.
            </p>
          )}
        </div>
      </div>

    </div>
  );
}

export default function CoverLetterPage() {
  return (
    <Suspense fallback={<div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>}>
      <CoverLetterContent />
    </Suspense>
  );
}
