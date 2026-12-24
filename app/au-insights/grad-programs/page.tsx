import Link from 'next/link';
import SectionIntro from '@/components/SectionIntro';
import GradPrograms from './GradPrograms';

export default function GradProgramsPage() {
  return (
    <div className="guide-page insights-page">
      <SectionIntro title="Graduate programs" scene="hills">
        Compare application dates and work rights for Australian graduate roles and early career pathways.
        {' '}<Link href="/au-insights">Australian IT market</Link>
      </SectionIntro>
      <GradPrograms />
    </div>
  );
}
