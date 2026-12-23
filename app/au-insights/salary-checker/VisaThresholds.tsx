import { CSIT, SSIT, audLabel, financialYearLabel, longDate } from '@/lib/au-facts';

/** The only salary figures here with an official source, so they come first. */
export default function VisaThresholds() {
  return (
    <section className="salary-thresholds" aria-labelledby="salary-thresholds">
      <h3 id="salary-thresholds">Minimum salaries for 482 sponsorship, {financialYearLabel(CSIT)}</h3>
      <dl>
        <div><dt>Core Skills stream</dt><dd>{audLabel(CSIT)}</dd></div>
        <div><dt>Specialist Skills stream</dt><dd>{audLabel(SSIT)}</dd></div>
      </dl>
      <p>
        These are legal minimums for the Skills in Demand visa (subclass 482), not typical pay.
        The employer must also pay the market rate for the role if that is higher.
      </p>
      <p className="insights-source">
        Source: <a href={CSIT.source} target="_blank" rel="noopener noreferrer">Home Affairs salary requirements</a>, checked {longDate(CSIT.verifiedAt)}
      </p>
    </section>
  );
}
