import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Australian IT Graduate Programs — Gradland',
  description: 'Employer pages for well-known Australian IT graduate programs, with past opening months and work rights notes to confirm.',
};

export default function GradProgramsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
