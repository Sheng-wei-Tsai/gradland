/**
 * Campaign links (?utm_source=reddit&utm_campaign=launch) are kept in the existing
 * page_views.referrer column as "utm:reddit/launch", so no schema change is needed.
 */
const PREFIX = 'utm:';

const clean = (value: unknown, max: number) =>
  typeof value === 'string'
    ? value.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').slice(0, max).replace(/^-+|-+$/g, '')
    : '';

/** Value for page_views.referrer, or null when there is no usable utm_source. */
export function campaignTag(source: unknown, campaign: unknown): string | null {
  const s = clean(source, 40);
  const c = clean(campaign, 60);
  return s ? `${PREFIX}${s}${c ? `/${c}` : ''}` : null;
}

/** "utm:reddit/launch" → "reddit · launch". Ordinary referrers are returned as they are. */
export function campaignLabel(referrer: string): string {
  return referrer.startsWith(PREFIX) ? referrer.slice(PREFIX.length).replace('/', ' · ') : referrer;
}
