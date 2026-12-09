import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Resume Analyser — Gradland',
  description:
    'Check your resume against what Australian IT recruiters and applicant tracking systems look for: 17 automatic checks with quotes from your resume, plus a five-part content rubric.',
};

export default function ResumeAnalyserLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
