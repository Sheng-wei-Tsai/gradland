import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

const page = pageMetadata({
  title: 'Australian IT Job Market 2026, With Sources',
  description: 'Sourced figures on Australian tech job ads, international graduate outcomes and skill shortages, plus work rights and visa salary thresholds. Limits stated.',
  path: '/au-insights',
});

// A plain string title here would stop the pages below from getting the "· Gradland" ending.
export const metadata: Metadata = { ...page, title: { absolute: `${page.title} · Gradland`, template: '%s · Gradland' } };

export default function AUInsightsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
