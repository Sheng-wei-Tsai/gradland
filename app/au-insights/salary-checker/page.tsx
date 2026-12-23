'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import SalarySourceNote from './SalarySourceNote';

const SalaryChecker = dynamic(() => import('./SalaryChecker'), { ssr: false });

export default function SalaryCheckerPage() {
  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 1.5rem', paddingBottom: '5rem' }}>
      <div style={{ paddingTop: '2.5rem' }}>
        <Link href="/au-insights" style={{
          fontSize: '0.85rem', color: 'var(--terracotta)',
          textDecoration: 'none', fontWeight: 600,
          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
        }}>
          ← Australian IT market
        </Link>
      </div>
      <div style={{ paddingTop: '1.5rem', paddingBottom: '2rem' }}>
        <h1 style={{
          fontFamily: "'Lora', serif",
          fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', fontWeight: 700,
          color: 'var(--brown-dark)', lineHeight: 1.15, marginBottom: '0.7rem',
        }}>
          Check a salary offer
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: '52ch', marginBottom: '0.5rem' }}>
          Compare your job offer with a rough guide, check it against visa salary thresholds,
          and get a negotiation message you can adapt.
        </p>
      </div>

      <SalaryChecker />

      <SalarySourceNote />
    </div>
  );
}
