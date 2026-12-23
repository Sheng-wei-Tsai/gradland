import Link from 'next/link';
import { WORK_RIGHTS_BADGE } from '@/app/jobs/jobs-ui';
import type { WorkRights as RightsLabel } from '@/lib/jobs/classify';
import { CSIT, SSIT, audLabel, financialYearLabel, longDate } from '@/lib/au-facts';

const HOME_AFFAIRS_482 = 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-visa-subclass-482';
const HOME_AFFAIRS_CONDITIONS = 'https://immi.homeaffairs.gov.au/visas/already-have-a-visa/check-visa-details-and-conditions/check-conditions-online';

/** Same labels as the job cards, so the two pages can't drift apart. */
const AD_MEANINGS: [RightsLabel, string][] = [
  ['sponsorship', 'The ad mentions sponsorship. Ask which visa, which occupation code and when they would nominate you.'],
  ['work_rights', 'You may qualify on a Temporary Graduate visa (485). Tell the employer when your visa ends, and don’t count on sponsorship later.'],
  ['unspecified', 'The ad doesn’t say. Ask before you spend time on a tailored application.'],
  ['citizen_pr', 'Temporary visa holders usually can’t apply, even with full work rights.'],
  ['clearance', 'In practice, open to Australian citizens only.'],
];

export default function WorkRights() {
  return (
    <div className="insights-sections">
      <section>
        <h3>What a job ad tells you</h3>
        <p>We label each job from the words in its ad. The label can be wrong, so read the original ad and confirm with the employer.</p>
        <dl className="insights-terms">
          {AD_MEANINGS.map(([key, meaning]) => (
            <div key={key}><dt>{WORK_RIGHTS_BADGE[key].label}</dt><dd>{meaning}</dd></div>
          ))}
        </dl>
        <nav className="insights-next" aria-label="Jobs by work rights">
          <Link href="/jobs?rights=visa">Jobs that state work rights or sponsorship</Link>
          <Link href="/jobs?rights=sponsor">Jobs that mention sponsorship</Link>
        </nav>
      </section>

      <section>
        <h3>What a 482 sponsorship needs</h3>
        <p>
          For the Core Skills stream of the Skills in Demand visa (482), the salary must be at least {audLabel(CSIT)}.
          The Specialist Skills stream starts at {audLabel(SSIT)}. These are the {financialYearLabel(CSIT)} thresholds.
          The employer must also pay the market rate for the role when that is higher.
        </p>
        <p>
          An employer can’t sponsor you for a salary below the floor. Check it before you accept an offer that you hope will lead to sponsorship.
        </p>
        <p className="insights-limit">
          Fees, skills assessment rules and processing times depend on your occupation and circumstances, and they change. We don’t list them here. Check Home Affairs, or ask a registered migration agent.
        </p>
        <p className="insights-source">
          Source: <a href={CSIT.source} target="_blank" rel="noopener noreferrer">Home Affairs salary requirements</a>, checked {longDate(CSIT.verifiedAt)}
        </p>
        <nav className="insights-next" aria-label="Visa help">
          <Link href="/au-insights?tab=salary">Check an offer</Link>
          <a href={HOME_AFFAIRS_482} target="_blank" rel="noopener noreferrer">Home Affairs: 482 visa</a>
          <a href={HOME_AFFAIRS_CONDITIONS} target="_blank" rel="noopener noreferrer">Check your visa conditions</a>
        </nav>
      </section>

      <section>
        <h3>Plan further ahead</h3>
        <p>
          The visa pathway planner compares points-tested and employer-sponsored routes. It is a Pro feature.
          The visa tracker keeps your 482 documents and dates in one place, and visa news covers policy changes.
        </p>
        <nav className="insights-next" aria-label="Visa tools">
          <Link href="/visa-pathway">Visa pathway planner</Link>
          <Link href="/dashboard/visa-tracker">Visa tracker</Link>
          <Link href="/posts/visa-news">Visa news</Link>
        </nav>
      </section>
    </div>
  );
}
