import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AU Tech Salary Checker — Gradland',
  description: 'Check an Australian IT job offer against the official 482 (Skills in Demand) salary thresholds, then compare it with our rough salary guide.',
};

export default function SalaryCheckerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
