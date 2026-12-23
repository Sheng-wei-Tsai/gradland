import type { Metadata } from 'next';
import { layoutTitle, pageMetadata } from '@/lib/seo';

const page = pageMetadata({
  title: 'Australian IT Job Market 2026, With Sources',
  description: 'Sourced figures on Australian tech job ads, international graduate outcomes and skill shortages, plus work rights and visa salary thresholds. Limits stated.',
  path: '/au-insights',
});

export const metadata: Metadata = { ...page, title: layoutTitle(page.title as string) };

export default function AUInsightsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
