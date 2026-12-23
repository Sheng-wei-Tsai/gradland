import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'The Australian IT job market — Gradland',
  description: 'Sourced figures on Australian tech job ads, graduate outcomes and skill shortages, plus work rights, visa salary thresholds and graduate programs.',
};

export default function AUInsightsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
