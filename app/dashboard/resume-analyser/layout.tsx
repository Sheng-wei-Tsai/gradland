import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Resume Analyser — Gradland',
  description:
    'Score your resume against a published 100-point rubric for Australian IT roles: every point explained with a reason and a source, skills matched to real AU job ads, and rewrites for your weakest bullets.',
};

export default function ResumeAnalyserLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
