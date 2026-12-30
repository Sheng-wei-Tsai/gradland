import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Check an IT Salary Against 482 Visa Thresholds',
  description: 'Check an Australian IT offer against the 482 (Skills in Demand) salary thresholds, sourced to Home Affairs, then compare it with a rough salary guide.',
  path: '/au-insights/salary-checker',
});

export default function SalaryCheckerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
