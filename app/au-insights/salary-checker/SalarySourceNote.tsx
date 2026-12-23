import { formatSuperRate } from '@/lib/au-facts';

export default function SalarySourceNote() {
  return (
    <aside className="insights-note">
      <strong>Where these figures come from.</strong> The salary ranges are rough figures from 2025.
      We have not been able to trace every figure to a published guide, and the graduate figures are the least certain.
      Use them as a starting point, not as proof in a negotiation. All amounts are base salary in Australian dollars, and super ({formatSuperRate()}) is extra.
      Before you negotiate, find two or three current ads that show pay for the same role and city, or check{' '}
      <a href="https://www.seek.com.au/career-advice/salary-insights" target="_blank" rel="noopener noreferrer">SEEK salary insights</a>.
    </aside>
  );
}
