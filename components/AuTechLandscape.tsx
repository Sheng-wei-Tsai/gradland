import Link from 'next/link';
import {
  AU_TECH_LANDSCAPE_REVIEWED, ICT_JOB_ADS, latestICTMonth, adMonthLabel, adCount,
  JSA_REOS_2025,
  QILT_2025_GOS_INTERNATIONAL,
  QILT_2025_UNDERUTILISED,
  SCAMWATCH_2024_JOBS,
} from '@/lib/au-tech-landscape';

export default function AuTechLandscape() {
  const q = QILT_2025_GOS_INTERNATIONAL;
  const u = QILT_2025_UNDERUTILISED;
  const j = JSA_REOS_2025;
  const s = SCAMWATCH_2024_JOBS;

  return (
    <section className="network-landscape" aria-labelledby="au-landscape-heading">
      <h2 id="au-landscape-heading">Australian IT landscape</h2>
      <p className="network-landscape-lead">
        These notes use sources published and observed from 2024 onward. They describe cohorts and employers, not Gradland results. General notes reviewed {AU_TECH_LANDSCAPE_REVIEWED}.
      </p>

      <article>
        <h3>Online ICT job ads</h3>
        <p>In {adMonthLabel(latestICTMonth.observed)}, Australia recorded an estimated {adCount(latestICTMonth.onlineAds)} online ads for ICT professionals.</p>
        <p className="network-landscape-limit">{ICT_JOB_ADS.limitation}</p>
        <p>
          <a href={ICT_JOB_ADS.source}>{ICT_JOB_ADS.publisher} · {ICT_JOB_ADS.name} (XLSX)</a>
          {' '}· Checked {ICT_JOB_ADS.verifiedAt} · Review by {ICT_JOB_ADS.validUntil}
          {' '}· <Link href="/au-insights">See monthly estimates</Link>
        </p>
      </article>
      <article>
        <h3>Software and applications programmers</h3>
        <p>In February 2026, an estimated 203,200 people worked in this occupation across Australia, up 13,700 over the year. These figures include experienced workers. They measure employment, not vacant graduate roles.</p>
        <p><a href="https://www.jobsandskills.gov.au/data/occupation-and-industry-profiles/occupations-anzsco/2613-software-and-applications-programmers" target="_blank" rel="noopener noreferrer">Jobs and Skills Australia · ABS Labour Force trend, ANZSCO 2613 (archived series)</a></p>
      </article>
      <article>
        <h3>Graduate full-time employment</h3>
        <p>
          {q.sourceLabel}, figure 20. Observed {q.observed}. Computing and information systems bachelor full-time rates were {q.computingBachelorInternationalFullTime}% for international graduates and {q.computingBachelorDomesticFullTime}% for domestic graduates. Coursework postgraduate rates were {q.computingCourseworkPostgradInternationalFullTime}% and {q.computingCourseworkPostgradDomesticFullTime}%. Denominator: {q.denominator}.
        </p>
        <p className="network-landscape-limit">{q.limitation}</p>
        <p>
          <a href={q.sourceUrl} target="_blank" rel="noopener noreferrer">QILT 2025 international report</a>
        </p>
      </article>

      <article>
        <h3>Why some graduates say work does not use their study</h3>
        <p>
          {u.sourceLabel}. Among international graduates who said their work did not fully use their study, {u.bachelorPermanentResidencyReason}% of bachelor graduates and {u.courseworkPermanentResidencyReason}% of coursework postgraduate graduates named lack of permanent residency as the main reason. {u.courseworkExperienceReason}% of the postgraduate group named lack of work experience.
        </p>
        <p className="network-landscape-limit">{u.limitation}</p>
        <p>
          <a href={u.sourceUrl} target="_blank" rel="noopener noreferrer">QILT table 3</a>
        </p>
      </article>

      <article>
        <h3>How employers recruit</h3>
        <p>
          {j.sourceLabel}, published {j.published}. Recruiting employers reported using online job platforms ({j.recruitingOnlineAds}%), word of mouth or poaching ({j.recruitingWordOfMouthOrPoaching}%), and direct approaches from job seekers ({j.recruitingDirectApproach}%). Among employers who filled at least one vacancy, {j.filledViaOnlineAds}%, {j.filledViaWordOfMouthOrPoaching}% and {j.filledViaDirectApproach}% reported filling through those channels.
        </p>
        <p className="network-landscape-limit">{j.limitation}</p>
        <p>
          <a href={j.sourceUrl} target="_blank" rel="noopener noreferrer">JSA recruitment methods spotlight</a>
        </p>
      </article>

      <article>
        <h3>Job-scam reports</h3>
        <p>
          {s.sourceLabel}: {s.reports} reports and {s.losses} in reported losses.
        </p>
        <p className="network-landscape-limit">{s.limitation}</p>
        <p>
          <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer">Scamwatch notice</a>
          {' · '}
          <Link href="/scam-alerts">Scam alerts</Link>
        </p>
      </article>

      <p className="network-landscape-links">
        <Link href="/au-insights">AU insights</Link>
        {' · '}
        <Link href="/jobs">Current jobs</Link>
      </p>
    </section>
  );
}
