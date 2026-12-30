import type { Metadata } from 'next';
import { layoutTitle } from '@/lib/seo';

export const metadata: Metadata = {
  title: layoutTitle('Dashboard'),
  description: 'Your personalised Australian IT career dashboard — readiness score, job tracker, skill progress and onboarding checklist.',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
