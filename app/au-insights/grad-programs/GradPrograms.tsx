import Link from 'next/link';
import CompanyLogo from '@/components/CompanyLogo';
import { GRAD_PROGRAMS, lastRound, workRightsNote } from '../data/grad-programs';

export default function GradPrograms() {
  return (
    <div className="insights-sections">
      <section>
        <p>
          Many programs open once a year, often months before the start date, so check the employer’s page early.
          Our dates are estimates from the last round. We don’t know which programs are open today.
        </p>
        <p>
          Read the work rights rule before you start an application. Some programs only accept Australian citizens and permanent residents.
        </p>
        <nav className="insights-next" aria-label="Graduate jobs">
          <Link href="/jobs?keywords=graduate&entry=1">Search graduate jobs</Link>
          <Link href="/au-insights?tab=visa">Understand work rights</Link>
        </nav>
      </section>

      <ul className="insights-programs">
        {GRAD_PROGRAMS.map(prog => (
          <li key={prog.company}>
            <h3><CompanyLogo name={prog.company} size={20} variant="bare" /> {prog.company}</h3>
            <p>{prog.program.roles.join(', ')}</p>
            <dl>
              <div><dt>Cities</dt><dd>{prog.program.locations.join(', ')}</dd></div>
              <div><dt>Last round</dt><dd>{lastRound(prog)}</dd></div>
              <div><dt>Work rights</dt><dd>{workRightsNote(prog)}</dd></div>
            </dl>
            <a href={prog.program.url} target="_blank" rel="noopener noreferrer" aria-label={`Check ${prog.company} careers page`}>
              Check the employer’s page
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
