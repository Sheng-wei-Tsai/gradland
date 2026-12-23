'use client';
import SectionIntro from '@/components/SectionIntro';
import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { resolveInsightsTab, type InsightsTab } from '@/lib/au-insights-tabs';
import JobMarketCharts from './JobMarketCharts';
import WorkRights from './WorkRights';
import SalarySourceNote from './salary-checker/SalarySourceNote';
import VisaThresholds from './salary-checker/VisaThresholds';

function TabSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      {[80, 60, 90, 55].map(w => (
        <div key={w} style={{
          height: '0.9rem', width: `${w}%`, borderRadius: '6px', marginBottom: '0.75rem',
          background: 'var(--parchment)', animation: 'pulse 1.4s ease-in-out infinite',
        }} />
      ))}
    </div>
  );
}

const SalaryChecker = dynamic(() => import('./salary-checker/SalaryChecker'), { ssr: false, loading: () => <TabSkeleton /> });
const GradPrograms  = dynamic(() => import('./grad-programs/GradPrograms'), { loading: () => <TabSkeleton /> });

const SECTIONS: { id: InsightsTab; label: string; desc: string }[] = [
  { id: 'market',       label: 'Market reality',        desc: 'How many tech jobs are advertised, how graduates fare and which roles are in shortage.' },
  { id: 'visa',         label: 'Work rights and visas', desc: 'What job ads mean for your visa, and what an employer needs to sponsor you.' },
  { id: 'salary',       label: 'Check a salary',        desc: 'Check an offer against the 482 visa salary thresholds, then against our rough guide.' },
  { id: 'gradprograms', label: 'Graduate programs',     desc: 'Employer pages for well-known programs, and when they opened last time.' },
];

function AUInsightsContent() {
  const activeTab = resolveInsightsTab(useSearchParams().get('tab'));
  const active = SECTIONS.find(s => s.id === activeTab)!;

  return (
    <div className="guide-page insights-page">
      <SectionIntro title="The Australian IT market" scene="hills">
        See what the job market is really like before you plan your search. We link our sources and say where our figures are rough.
      </SectionIntro>

      <nav className="insights-tabs" aria-label="Market topics">
        {SECTIONS.map(sec => (
          <Link
            key={sec.id}
            href={sec.id === 'market' ? '/au-insights' : `/au-insights?tab=${sec.id}`}
            scroll={false}
            aria-current={sec.id === activeTab ? 'page' : undefined}
          >
            {sec.label}
          </Link>
        ))}
      </nav>

      <h2>{active.label}</h2>
      <p className="insights-desc">{active.desc}</p>

      {activeTab === 'market'       && <JobMarketCharts />}
      {activeTab === 'visa'         && <WorkRights />}
      {activeTab === 'salary'       && <><VisaThresholds /><SalaryChecker /><SalarySourceNote /></>}
      {activeTab === 'gradprograms' && <GradPrograms />}
    </div>
  );
}

export default function AUInsightsPage() {
  return (
    <Suspense fallback={<div className="guide-page"><TabSkeleton /></div>}>
      <AUInsightsContent />
    </Suspense>
  );
}
