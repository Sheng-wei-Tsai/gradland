/**
 * SponsorBadge — visa sponsorship indicator on job cards.
 *
 * The job aggregator (`/api/jobs`) sets `sponsor_signal=true` when the
 * listing does not rule sponsorship out AND either:
 *  1. the employer is on the scraper's known-sponsor list
 *     (data/au-sponsors.json), OR
 *  2. the listing offers sponsorship ("visa sponsorship available", "482
 *     visa", "will sponsor"; see lib/sponsor-detect.ts).
 *
 * Both are heuristics: a company that has sponsored before may not sponsor
 * this role. The label says "Likely", and the tooltip says to confirm.
 */

interface Props {
  signal: boolean | undefined;
}

export default function SponsorBadge({ signal }: Props) {
  if (!signal) return null;
  return (
    <span
      title="Known visa sponsor, or the listing mentions sponsorship (482 / SID). Not a guarantee for this role: confirm with the employer before applying."
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25em',
        padding: '0.18rem 0.55rem',
        borderRadius: '99px',
        fontSize: '0.72rem',
        fontWeight: 700,
        color: 'var(--jade)',
        background: 'rgba(30,122,82,0.08)',
        border: '1px solid rgba(30,122,82,0.3)',
        lineHeight: 1.4,
      }}
    >
      <span aria-hidden="true">✓</span>
      Likely sponsor
    </span>
  );
}
