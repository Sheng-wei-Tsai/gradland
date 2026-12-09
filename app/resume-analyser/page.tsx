import { redirect } from 'next/navigation';

// The analyser itself lives in the dashboard; this path exists so the
// breadcrumb on /resume-analyser/how-it-works has somewhere to go.
export default function ResumeAnalyserIndex() {
  redirect('/dashboard/resume-analyser');
}
