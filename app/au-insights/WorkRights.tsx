import Link from 'next/link';
import { WORK_RIGHTS_BADGE } from '@/app/jobs/jobs-ui';
import type { WorkRights as RightsLabel } from '@/lib/jobs/classify';
import {
  BRIDGING_A, CHARGE_482, CHARGE_485, CSIT, ONSHORE_CHARGE, SKILLS_ASSESSMENT_482, SKILLS_ASSESSMENT_485, SSIT,
  aud, audLabel, financialYearLabel, longDate,
} from '@/lib/au-facts';

const HOME_AFFAIRS_482 = 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-visa-subclass-482';
const HOME_AFFAIRS_485 = 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-graduate-485';
const PRICING_ESTIMATOR = 'https://immi.homeaffairs.gov.au/visas/visa-pricing-estimator';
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
          Processing times and the occupation list change, so we don’t list them here. Check Home Affairs, or ask a registered migration agent about your own case.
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
        <h3>What the application costs</h3>
        <dl className="insights-terms">
          <div>
            <dt>Graduate visa (485)</dt>
            <dd>
              {aud(CHARGE_485.value + ONSHORE_CHARGE.value)} for a first 485: the {audLabel(CHARGE_485)} visa charge plus the {audLabel(ONSHORE_CHARGE)} onshore charge that started on {longDate(ONSHORE_CHARGE.validFrom)}.
              Each family member in the application adds {aud(CHARGE_485.adult)} (18 or over) or {aud(CHARGE_485.child)} (under 18), plus their own {audLabel(ONSHORE_CHARGE)}.
            </dd>
          </div>
          <div>
            <dt>Skills in Demand visa (482)</dt>
            <dd>
              {audLabel(CHARGE_482)}. Each family member adds {aud(CHARGE_482.adult)} (18 or over) or {aud(CHARGE_482.child)} (under 18).
              The onshore charge doesn’t apply to the 482, even if you apply in Australia.
            </dd>
          </div>
        </dl>
        <p className="insights-limit">
          Lower fees and a 485 onshore charge exemption can apply if the main applicant holds an eligible Pacific country or Timor-Leste passport. A second 485 can also have a lower visa charge. Health checks, police certificates and English tests cost extra.
        </p>
        <p className="insights-source">
          Sources: <a href={CHARGE_485.source} target="_blank" rel="noopener noreferrer">Migration Regulations 1994, Schedule 1</a> and <a href={ONSHORE_CHARGE.source} target="_blank" rel="noopener noreferrer">onshore charge regulations</a>, checked {longDate(CHARGE_485.verifiedAt)}
        </p>
        <nav className="insights-next" aria-label="Visa costs">
          <a href={PRICING_ESTIMATOR} target="_blank" rel="noopener noreferrer">Work out your total with Home Affairs</a>
          <a href={HOME_AFFAIRS_485} target="_blank" rel="noopener noreferrer">Home Affairs: 485 visa</a>
        </nav>
      </section>

      <section>
        <h3>Do you need a skills assessment?</h3>
        <dl className="insights-terms">
          <div>
            <dt>482, IT occupations</dt>
            <dd>Usually not. No IT occupation is on the list that must have one before applying. Home Affairs can still ask you for one in writing.</dd>
          </div>
          <div>
            <dt>485 after a degree</dt>
            <dd>No. The Post-Higher Education Work stream doesn’t ask for one.</dd>
          </div>
          <div>
            <dt>485 after a diploma or trade course</dt>
            <dd>Yes. For the Post-Vocational Education Work stream, include evidence that you’ve applied for a skills assessment when you lodge. You’ll need a suitable assessment for your nominated occupation.</dd>
          </div>
        </dl>
        <p className="insights-source">
          Sources: <a href={SKILLS_ASSESSMENT_482.source} target="_blank" rel="noopener noreferrer">482 mandatory assessment list</a> and <a href={SKILLS_ASSESSMENT_485.source} target="_blank" rel="noopener noreferrer">Migration Regulations 1994, Schedule 2</a>, checked {longDate(SKILLS_ASSESSMENT_482.verifiedAt)}
        </p>
      </section>

      <section>
        <h3>Working while you wait for a decision</h3>
        <p>
          If you apply in Australia while you hold a visa, you usually get a Bridging visa A. It starts when your current visa ends. Until then, your current visa’s conditions apply.
        </p>
        <dl className="insights-terms">
          <div>
            <dt>Student visa to 485</dt>
            <dd>Your student visa conditions still apply while it’s in effect. The usual work hours cap applies when your course is in session. Check your Bridging visa A grant for the conditions that apply once it starts.</dd>
          </div>
          <div>
            <dt>485 to 482</dt>
            <dd>Work limits carry over from the visa you held when you applied. A 485 has no work limit to carry over.</dd>
          </div>
          <div>
            <dt>482 to another 482</dt>
            <dd>The condition that ties you to your sponsor and occupation carries over. A pending application may not let you start with a new employer.</dd>
          </div>
          <div>
            <dt>Travel</dt>
            <dd>If you leave Australia after your Bridging visa A has started, it ends and you can’t return on it. Ask about a Bridging visa B before you book.</dd>
          </div>
        </dl>
        <p className="insights-limit">
          Your grant letter and VEVO show the conditions you actually have. Check them before you change jobs, hours or travel plans.
        </p>
        <p className="insights-source">
          Sources: <a href={BRIDGING_A.source} target="_blank" rel="noopener noreferrer">Home Affairs: Bridging visa A</a> and <a href={CHARGE_485.source} target="_blank" rel="noopener noreferrer">Migration Regulations 1994, Schedules 2 and 8</a>, checked {longDate(BRIDGING_A.verifiedAt)}
        </p>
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
