import { longDate } from '@/lib/au-facts';
import Link from 'next/link';
import { GRAD_BY_FIELD } from './data/job-market';
import {
  OSL_2026_META, OSL_2026_ICT, OSL_RATING_LABEL, OSL_SHARE_IN_SHORTAGE,
  OSL_2025_TO_2026_CHANGES,
  isInShortage, type OslRating,
} from '@/lib/osl-2026';
import {
  JSA_REOS_2025, QILT_2025_GOS_INTERNATIONAL, QILT_2025_UNDERUTILISED,
  ICT_JOB_ADS, latestICTMonth, adMonthLabel, adCount, TECH_JOB_ADS_2026, TECH_WORKFORCE_2025,
} from '@/lib/au-tech-landscape';

function Citation({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <p className="insights-source">
      Source: <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
    </p>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="insights-label">{children}</p>;
}

function GraduateRates() {
  return (
    <div role="table" aria-label="Computing graduates in full-time work">
      {GRAD_BY_FIELD.map(row => (
        <div role="row" key={row.field} className="insights-rate">
          <span role="rowheader">{row.field}</span>
          <span role="cell">
            <span aria-hidden className="insights-bar" style={{ width: `${row.rate}%`, background: row.color }} />
            <strong>{row.rate}%</strong>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   JSA 2026 OSL — ICT occupations table (official 6-digit ratings)
   ══════════════════════════════════════════════════════════════════════ */
const RATING_STYLE: Record<OslRating, { bg: string; text: string }> = {
  S:  { bg: 'color-mix(in srgb, var(--vermilion) 10%, transparent)', text: 'var(--vermilion)' },
  R:  { bg: 'color-mix(in srgb, var(--gold) 12%, transparent)',      text: 'var(--gold)' },
  M:  { bg: 'color-mix(in srgb, var(--gold) 12%, transparent)',      text: 'var(--gold)' },
  NS: { bg: 'color-mix(in srgb, var(--jade) 8%, transparent)',       text: 'var(--jade)' },
};

// Shortage rows first, then by ANZSCO code — so the handful of shortage roles are visible at a glance.
const OSL_ROWS = [...OSL_2026_ICT].sort((a, b) =>
  Number(isInShortage(b)) - Number(isInShortage(a)) || a.anzsco.localeCompare(b.anzsco));

const ICT_SHORTAGE = OSL_ROWS.filter(isInShortage);
const ICT_NOT_IN_SHORTAGE = OSL_ROWS.filter(o => !isInShortage(o));

function OSLTable({ rows }: { rows: typeof OSL_ROWS }) {
  const th: React.CSSProperties = { padding: '0.4rem 0.5rem', color: 'var(--text-muted)', fontWeight: 600 };
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--parchment)' }}>
            <th style={{ ...th, textAlign: 'left', minWidth: 64 }}>ANZSCO</th>
            <th style={{ ...th, textAlign: 'left', minWidth: 180 }}>Occupation</th>
            <th style={{ ...th, textAlign: 'center', minWidth: 96 }}>2026 rating</th>
            <th style={{ ...th, textAlign: 'center', minWidth: 80 }}>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((occ, i) => {
            const c = RATING_STYLE[occ.rating];
            return (
              <tr key={occ.anzsco} style={{ borderBottom: '1px solid var(--parchment)', background: i % 2 === 0 ? 'transparent' : 'var(--cream)' }}>
                <td style={{ padding: '0.45rem 0.5rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{occ.anzsco}</td>
                <td style={{ padding: '0.45rem 0.5rem', color: 'var(--brown-dark)', fontWeight: 500 }}>{occ.title}</td>
                <td style={{ padding: '0.3rem 0.4rem', textAlign: 'center' }}>
                  <span style={{
                    display: 'inline-block', padding: '0.15rem 0.5rem', borderRadius: '99px',
                    background: c.bg, color: c.text, fontWeight: 600, fontSize: '0.65rem',
                    border: '1px solid currentColor',
                  }}>
                    {OSL_RATING_LABEL[occ.rating]}
                  </span>
                </td>
                <td style={{ padding: '0.45rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>{occ.confidence}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   Share of occupations in shortage, 2024–2026 (Key Findings Fig 1–2)
   ══════════════════════════════════════════════════════════════════════ */
function OSLTrend() {
  const max = 50;
  const series = [
    { key: 'professionals' as const, label: 'Professionals (incl. ICT)', color: 'var(--vermilion)' },
    { key: 'all' as const,           label: 'All occupations',          color: 'var(--text-muted)' },
  ];
  return (
    <div>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.6rem', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
        {series.map(s => (
          <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <span aria-hidden style={{ width: 10, height: 10, borderRadius: 2, background: s.color, display: 'inline-block' }} />
            {s.label}
          </span>
        ))}
      </div>
      <div role="table" aria-label="Share of occupations in shortage by OSL year" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {OSL_SHARE_IN_SHORTAGE.filter(row => row.year >= 2024).map(row => (
          <div role="row" key={row.year} style={{ display: 'grid', gridTemplateColumns: '3rem 1fr', gap: '0.6rem', alignItems: 'center' }}>
            <span role="rowheader" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{row.year}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {series.map(s => (
                <div role="cell" key={s.key} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{ height: 8, width: `${(row[s.key] / max) * 100}%`, background: s.color, borderRadius: 2 }} />
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{row[s.key].toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   Main export
   ══════════════════════════════════════════════════════════════════════ */
export default function JobMarketCharts() {
  const series = ICT_JOB_ADS;
  const peak = Math.max(...series.months.map(m => m.onlineAds));
  const previousYear = series.months[series.months.length - 13];
  const ads = TECH_JOB_ADS_2026;
  const work = TECH_WORKFORCE_2025;
  const hiring = JSA_REOS_2025;
  const grads = QILT_2025_GOS_INTERNATIONAL;
  const unused = QILT_2025_UNDERUTILISED;

  return (
    <div className="insights-sections">

      <section>
        <h3>Online ads for ICT professionals</h3>
        <p>
          Australia recorded an estimated {adCount(latestICTMonth.onlineAds)} ads in {adMonthLabel(latestICTMonth.observed)},
          compared with {adCount(previousYear.onlineAds)} in {adMonthLabel(previousYear.observed)}.
          Check employer sites as well as job boards when looking for graduate roles.
        </p>
        <div role="table" aria-label="Monthly Australian ICT job ads, seasonally adjusted">
          {series.months.slice(-6).map(month => (
            <div key={month.observed} role="row" className="insights-rate" style={{ gridTemplateColumns: '5rem 1fr' }}>
              <span role="rowheader">{adMonthLabel(month.observed)}</span>
              <span role="cell">
                <span aria-hidden style={{ flex: 1 }}>
                  <span className="insights-bar" style={{ display: 'block', background: 'var(--jade)', width: `${100 * month.onlineAds / peak}%` }} />
                </span>
                <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{adCount(month.onlineAds)}</strong>
              </span>
            </div>
          ))}
        </div>
        <p className="insights-limit">{series.limitation}</p>
        <Citation href={series.source}>{series.publisher}, {series.name} (XLSX), {longDate(series.published)}</Citation>
        <p className="insights-source">
          Checked {longDate(series.verifiedAt)} · <a href={series.releaseCalendar}>Review by {longDate(series.validUntil)}</a>
        </p>
        <details className="insights-details">
          <summary>All monthly estimates since {adMonthLabel(series.months[0].observed)}</summary>
          <table style={{ width: '100%', fontVariantNumeric: 'tabular-nums', textAlign: 'left' }}>
            <thead><tr><th scope="col">Month</th><th scope="col">Estimated ads</th></tr></thead>
            <tbody>{series.months.map(month => (
              <tr key={month.observed}><th scope="row">{adMonthLabel(month.observed)}</th><td>{adCount(month.onlineAds)}</td></tr>
            ))}</tbody>
          </table>
          <p>
            ACS originally reported {adCount(ads.onlineAds)} online tech job ads in {ads.observed}.
            JSA revises past estimates. The table uses one release throughout.
          </p>
          <Citation href={ads.sourceUrl}>{ads.sourceLabel}</Citation>
        </details>
        <p>
          The tech workforce shrank by {Math.abs(work.changePercent)}% in {work.observed}, to about {work.workers.toLocaleString('en-AU')} people.
          This counts people in work, not job ads.
        </p>
        <Citation href={work.sourceUrl}>{work.sourceLabel}</Citation>
      </section>

      <section>
        <h3>International graduates find full-time work less often</h3>
        <p>
          These are the shares of computing graduates in full-time work about 4–6 months after finishing.
          They count graduates who were available for full-time work, surveyed from {grads.observed.split(',')[0]}.
        </p>
        <GraduateRates />
        <p>
          Some graduates said their job did not fully use their study. Of the international coursework postgraduates in that group,{' '}
          {unused.courseworkPermanentResidencyReason}% named not having permanent residency as the main reason,
          and {unused.courseworkExperienceReason}% named a lack of work experience. Both figures cover all fields of study, not only computing.
        </p>
        <p className="insights-limit">{grads.limitation}</p>
        <Citation href={grads.sourceUrl}>{grads.sourceLabel}, figure 20</Citation>
        <Citation href={unused.sourceUrl}>{unused.sourceLabel}</Citation>
      </section>

      <section>
        <h3>Job ads fill the most roles, but people matter too</h3>
        <p>
          Among Australian employers who filled a vacancy, {hiring.filledViaOnlineAds}% did it through online job ads,{' '}
          {hiring.filledViaWordOfMouthOrPoaching}% through word of mouth or poaching, and {hiring.filledViaDirectApproach}% through
          someone approaching them directly. Keep applying to ads, and set aside some time to contact employers and people you know.
        </p>
        <p className="insights-limit">These figures cover all industries. Employers can use more than one channel, and none of them is your personal chance of success.</p>
        <Citation href={hiring.sourceUrl}>{hiring.sourceLabel}</Citation>
      </section>

      <section>
        <h3>Few IT jobs are in national shortage</h3>
        <p>
          Only {ICT_SHORTAGE.length} of {OSL_2026_ICT.length} ICT occupations are on the 2026 shortage list.
          Software Engineer (261313), Web Developer (261212) and every network, data and support role are rated No shortage.
          {ICT_SHORTAGE.every(o => o.confidence === 'On-balance') &&
            <> All {ICT_SHORTAGE.length} shortage ratings are marked &ldquo;On-balance&rdquo;, which means the evidence is close to the threshold, mixed or limited.</>}
        </p>
        <Label>ICT occupations in shortage, 2026</Label>
        <OSLTable rows={ICT_SHORTAGE} />
        <details className="insights-details">
          <summary>See the {ICT_NOT_IN_SHORTAGE.length} ICT occupations that are not in shortage</summary>
          <OSLTable rows={ICT_NOT_IN_SHORTAGE} />
        </details>
        <details className="insights-details">
          <summary>See how shortages changed from 2024 to 2026</summary>
          <OSLTrend />
          <p>
            From 2025 to 2026, {OSL_2025_TO_2026_CHANGES.movedOutOfShortage} occupations moved out of shortage and{' '}
            {OSL_2025_TO_2026_CHANGES.movedIntoShortage} moved in, of {OSL_2025_TO_2026_CHANGES.total.toLocaleString('en-AU')} assessed.
          </p>
        </details>
        <p className="insights-limit">
          This list measures the labour market. It is not a visa occupation list. Check your exact ANZSCO code on the Core Skills Occupation List before you rely on it for a visa.
        </p>
        <Citation href={OSL_2026_META.url}>{OSL_2026_META.publisher}, {OSL_2026_META.edition}</Citation>
      </section>

      <nav className="insights-next" aria-label="Next steps">
        <Link href="/jobs?entry=1">Find entry-level jobs</Link>
        <Link href="/au-insights?tab=visa">Check work rights</Link>
        <Link href="/network">Ask for career help</Link>
      </nav>
    </div>
  );
}
