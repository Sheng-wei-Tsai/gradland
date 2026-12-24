import Link from 'next/link';
import CompanyLogo from '@/components/CompanyLogo';
import { longDate } from '@/lib/au-facts';
import { GRAD_PROGRAMS, applicationTiming, workRightsNote } from '../data/grad-programs';

export default function GradPrograms() {
  return (
    <div className="insights-sections">
      <section>
        <p>
          Check work rights first. A general requirement for full working rights does not confirm acceptance of a 485 visa.
          Dates without a year are estimates based on employer calendars. Always confirm the current round with the employer.
        </p>
        <nav className="insights-next" aria-label="Graduate jobs">
          <Link href="/jobs?keywords=graduate&entry=1">Search graduate jobs</Link>
          <Link href="/au-insights?tab=visa">Understand work rights</Link>
        </nav>
      </section>
      <ul className="insights-programs">
        {GRAD_PROGRAMS.map(prog => (
          <li key={prog.slug}>
            <h3><CompanyLogo name={prog.company} size={20} variant="bare" /> {prog.company}</h3>
            <p>{prog.program}</p>
            <dl>
              <div><dt>Work rights</dt><dd>{workRightsNote(prog)}</dd></div>
              <div><dt>Applications</dt><dd>{applicationTiming(prog)}</dd></div>
              <div><dt>Checked</dt><dd>{longDate(prog.verifiedAt)}</dd></div>
            </dl>
            {prog.httpStatus === 403 && <p>Direct check blocked (403). We reviewed the indexed employer page. Confirm details directly.</p>}
            <a href={prog.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Check ${prog.company} careers page`}>
              Check the employer’s page
            </a>
            {prog.eligibilityUrl && <p><a href={prog.eligibilityUrl}>International student requirements</a></p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
