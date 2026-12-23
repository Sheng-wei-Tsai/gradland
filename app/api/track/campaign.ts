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

export interface CampaignRow { referrer: string; path: string; session_id: string }
export interface CampaignStat { label: string; visits: number; jobs: number; signIn: number; dashboard: number }

const under = (path: string, root: string) => path === root || path.startsWith(`${root}/`);

/** Visits per campaign link, and how many of those visits reached each later page. */
export function tallyCampaigns(rows: CampaignRow[]): CampaignStat[] {
  const byTag = new Map<string, Map<string, string[]>>();
  for (const { referrer, session_id, path } of rows) {
    const sessions = byTag.get(referrer) ?? new Map<string, string[]>();
    sessions.set(session_id, [...(sessions.get(session_id) ?? []), path]);
    byTag.set(referrer, sessions);
  }
  return [...byTag].map(([tag, sessions]) => {
    const reached = (root: string) => [...sessions.values()].filter(paths => paths.some(p => under(p, root))).length;
    return { label: campaignLabel(tag), visits: sessions.size, jobs: reached('/jobs'), signIn: reached('/login'), dashboard: reached('/dashboard') };
  }).sort((a, b) => b.visits - a.visits || a.label.localeCompare(b.label));
}
