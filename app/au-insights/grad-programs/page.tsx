import Link from 'next/link';
import SectionIntro from '@/components/SectionIntro';
import GradPrograms from './GradPrograms';

export default function GradProgramsPage() {
  return (
    <div className="guide-page insights-page">
      <SectionIntro title="Graduate programs" scene="hills">
        Find the employer page for well-known Australian IT programs, and see when they opened last time.
        {' '}<Link href="/au-insights">Australian IT market</Link>
      </SectionIntro>
      <GradPrograms />
    </div>
  );
}
