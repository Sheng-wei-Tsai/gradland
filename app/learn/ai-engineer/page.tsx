import type { Metadata } from 'next';
import Link from 'next/link';
import AIEngineerShell from './AIEngineerShell';

export const metadata: Metadata = {
  title: 'AI Engineer Lab — Build a job search assistant',
  description: 'Trace how a job assistant retrieves sources, checks tool permissions and measures mistakes. Try three visual simulations and 15 terminal missions.',
};

export default function AIEngineerPage() {
  return <div className="guide-page engineer-page">
    <Link href="/learn">← All career paths</Link>
    <Link className="ai-course-link" href="/learn/junior-ai-engineer">Full AI Engineer course →</Link>
    <AIEngineerShell />
  </div>;
}
