import Link from 'next/link';
import { CSIT, audLabel } from '@/lib/au-facts';

const TOOLS = [
  {
    href: '/dashboard/resume-analyser',
    badge: 'AU Recruiter AI',
    label: 'Resume Analyser',
    desc: 'PDF audit calibrated for Australian tech ATS & local spelling.',
  },
  {
    href: '/jobs',
    badge: 'Live Feed',
    label: 'AU IT Job Search',
    desc: 'Aggregated grad & junior roles across Brisbane, Sydney, Melbourne & Remote.',
  },
  {
    href: '/dashboard/visa-tracker',
    badge: `CSIT ${audLabel(CSIT)}`,
    label: '485 → 482 Visa Tracker',
    desc: 'Step-by-step Skills in Demand 482 & PR pathway checklists.',
  },
  {
    href: '/interview-prep',
    badge: 'Mock Mentor',
    label: 'Interview Prep',
    desc: '8 Australian tech tracks, STAR stories & salary negotiation toolkit.',
  },
  {
    href: '/au-insights',
    badge: '2025–26 Data',
    label: 'AU Salary & Market Intel',
    desc: 'ACS benchmarks, visa-sponsoring companies & graduate program dates.',
  },
  {
    href: '/learn/junior-fullstack',
    badge: 'Skill Paths',
    label: 'Learning Roadmaps',
    desc: 'Interactive Mermaid system diagrams & spaced-repetition tracks.',
  },
];

const AU_HUBS = ['Brisbane', 'Sydney', 'Melbourne', 'Canberra', 'Perth', 'AU Remote'];

export default function PublicHero() {
  return (
    <>
      {/* ── Refined Australian Editorial Hero ── */}
      <section className="public-hero-section">
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.78rem',
          color: 'var(--jade)',
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          marginBottom: '1.1rem',
        }}>
          {/* Subtle Southern Cross 5-star emblem */}
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="3.5" r="1.7" />
            <circle cx="12" cy="20.5" r="1.9" />
            <circle cx="5.5" cy="11" r="1.6" />
            <circle cx="18.5" cy="10" r="1.5" />
            <circle cx="15.2" cy="14.6" r="1.1" />
          </svg>
          Built for International IT Graduates in Australia
        </div>

        <h1 style={{
          fontFamily: "var(--font-lora, 'Lora'), serif",
          fontSize: 'clamp(2.1rem, 4.6vw, 3.05rem)',
          fontWeight: 700,
          lineHeight: 1.14,
          color: 'var(--text-primary)',
          marginBottom: '1.1rem',
          letterSpacing: '-0.025em',
        }}>
          Landing your first tech role<br />in Australia shouldn&apos;t feel<br />like{' '}
          <span style={{
            background: 'linear-gradient(125deg, var(--jade) 0%, var(--terracotta) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            guesswork.
          </span>
        </h1>

        <p style={{
          fontSize: '1.05rem',
          color: 'var(--text-secondary)',
          maxWidth: '50ch',
          lineHeight: 1.72,
          marginBottom: '1.35rem',
        }}>
          Calibrated for Australian recruiters, 485/482 visa compliance (CSIT {audLabel(CSIT)}),
          and local engineering hiring — resume analysis, live AU job discovery, company intel,
          and structured interview prep in one calm workspace.
        </p>

        <div className="au-city-strip" aria-label="Australian tech hubs covered">
          {AU_HUBS.map(city => (
            <span key={city} className="au-city-pill">{city}</span>
          ))}
        </div>

        <div className="hero-ctas">
          <Link href="/login" className="hero-btn-primary">Start free workspace →</Link>
          <Link href="/jobs" className="hero-btn-secondary">Browse live AU IT jobs →</Link>
        </div>
      </section>

      {/* ── Career Toolkit Grid ── */}
      <section id="tools" style={{ paddingBottom: '3rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: '1rem',
        }}>
          <h2 style={{
            fontFamily: "var(--font-lora, 'Lora'), serif",
            fontSize: '1.25rem',
            color: 'var(--text-primary)',
            margin: 0,
          }}>
            Australian Career Toolkit
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            6 core tools · Built for 485 / 482 / PR grads
          </span>
        </div>

        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}
          className="tools-grid"
        >
          {TOOLS.map(t => (
            <Link key={t.href} href={t.href} className="au-tool-card">
              <span style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--jade)',
              }}>
                {t.badge}
              </span>
              <span style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {t.label}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                {t.desc}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
