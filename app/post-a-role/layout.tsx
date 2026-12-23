import type { Metadata } from 'next';
import { layoutTitle } from '@/lib/seo';

export const metadata: Metadata = {
  title: layoutTitle('Post a Role — Hire International IT Talent in Australia'),
  description: 'Reach thousands of qualified international IT graduates, 482 and 485 visa holders actively job-seeking in Australia. Post a role for $99 AUD per 30-day listing.',
};

export default function PostARoleLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
