/**
 * Channel attribution, shared by the tracking routes and the admin report.
 * Definitions are in supabase/045_campaign_attribution.sql. A "tag" is a
 * page_views.referrer value: "utm:reddit/launch", "https://www.google.com", or null for Direct.
 */

// ── Counts ──────────────────────────────────────────────────────────────────

/** Null means "not measured yet", which is never shown as zero. */
type Count = number | null;
export interface Counts {
  visits: Count; jobs: Count; applyVisits: Count; applyClicks: Count;
  signups: Count; savers: Count; saves: Count;
  applicants: Count; confirmed: Count; unconfirmed: Count;
}
export interface TagRow extends Counts { tag: string | null }
export interface Channel { name: string; total: Counts; sources: ({ name: string } & Counts)[] }

export interface AttributionReport {
  days: number;
  /** Migration numbers that production does not have yet. */
  pending: string[];
  truncated: boolean;
  signupsSince: string | null;
  clicksSince: string | null;
  rows: TagRow[];
  /** New accounts with no recorded source. */
  unlinked: Counts | null;
  /** Activity in the period by members who joined before it. */
  earlier: { savers: Count; saves: Count; applicants: Count; confirmed: Count } | null;
}

const NO_COUNTS: Counts = {
  visits: null, jobs: null, applyVisits: null, applyClicks: null, signups: null,
  savers: null, saves: null, applicants: null, confirmed: null, unconfirmed: null,
};
const KEYS = Object.keys(NO_COUNTS) as (keyof Counts)[];

export const emptyRow = (tag: string | null): TagRow => ({ tag, ...NO_COUNTS });

export function sumRows(rows: Counts[]): Counts {
  const total = { ...NO_COUNTS };
  for (const row of rows) for (const key of KEYS) {
    if (row[key] !== null) total[key] = (total[key] ?? 0) + row[key];
  }
  return total;
}

/** Below this, a percentage says more about chance than about the channel. */
export const MIN_SAMPLE = 30;

export function percent(part: Count, whole: Count): string | null {
  if (part === null || whole === null || whole < MIN_SAMPLE) return null;
  const value = (part / whole) * 100;
  return `${value < 10 ? Number(value.toFixed(1)) : Math.round(value)}%`;
}

// ── Channels ────────────────────────────────────────────────────────────────

const DIRECT = 'Direct or unknown';
const CHANNELS: { name: string; utm: RegExp; host: RegExp }[] = [
  { name: 'Reddit',               utm: /^reddit$/,                          host: /(^|\.)reddit\.com$|^redd\.it$|^com\.reddit\./ },
  { name: 'LinkedIn',             utm: /^linkedin$/,                        host: /(^|\.)linkedin\.com$|^lnkd\.in$|^com\.linkedin\./ },
  { name: 'Xiaohongshu (小紅書)', utm: /^(xiaohongshu|xhs|rednote)$/,       host: /(^|\.)(xiaohongshu|rednote|xhslink)\.com$|^com\.xingin\./ },
  { name: 'University clubs',     utm: /^club$/,                            host: /^$/ },
  { name: 'Facebook',             utm: /^(facebook|fb)$/,                   host: /(^|\.)(facebook|fb)\.com$|^com\.facebook\./ },
  { name: 'Instagram',            utm: /^(instagram|ig)$/,                  host: /(^|\.)instagram\.com$|^com\.instagram\./ },
  { name: 'X',                    utm: /^(x|twitter)$/,                     host: /(^|\.)(x|twitter)\.com$|^t\.co$|^com\.twitter\./ },
  // Not every google.com host is search: mail.google.com is a webmail link.
  { name: 'Organic search',       utm: /^$/, host: /^(www\.)?google\.(com?\.)?[a-z]{2,3}$|^([a-z]{2}\.)?search\.yahoo\.com?(\.[a-z]{2})?$|^(www\.|cn\.)?bing\.com$|^(www\.)?(duckduckgo|baidu)\.com$|^(www\.)?ecosia\.org$|^search\.brave\.com$|^com\.google\.android\.googlequicksearchbox$/ },
];

export function channelOf(tag: string | null): { channel: string; source: string } {
  if (tag === null) return { channel: DIRECT, source: DIRECT };
  if (tag === '(other)') return { channel: 'Other sources', source: 'Other sources' };
  if (tag.startsWith('utm:')) {
    const [utm, campaign] = tag.slice(4).split('/');
    return { channel: CHANNELS.find(c => c.utm.test(utm))?.name ?? utm, source: campaign || 'No campaign name' };
  }
  const host = tag.replace(/^[a-z-]+:\/\//, '');
  return { channel: CHANNELS.find(c => c.host.test(host))?.name ?? host, source: host };
}

export function groupChannels(rows: TagRow[]): Channel[] {
  const byChannel = new Map<string, Channel['sources']>();
  for (const { tag, ...counts } of rows) {
    const { channel, source } = channelOf(tag);
    byChannel.set(channel, [...(byChannel.get(channel) ?? []), { name: source, ...counts }]);
  }
  const size = (c: Counts) => (c.visits ?? 0) + (c.signups ?? 0);
  return [...byChannel]
    .map(([name, sources]) => ({ name, total: sumRows(sources), sources: sources.sort((a, b) => size(b) - size(a) || a.name.localeCompare(b.name)) }))
    .sort((a, b) => size(b.total) - size(a.total) || a.name.localeCompare(b.name));
}

// ── Before 045: visits by source from raw page views ────────────────────────

export interface PageView { session_id: string; path: string; referrer: string | null; created_at: string }

/** Each visit counts once, under the source on its first page view, as in 045. */
export function tallyVisits(views: PageView[]): TagRow[] {
  const sessions = new Map<string, { tag: string | null; jobs: boolean }>();
  for (const v of [...views].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))) {
    const session = sessions.get(v.session_id) ?? { tag: v.referrer, jobs: false };
    session.jobs ||= v.path === '/jobs' || v.path.startsWith('/jobs/');
    sessions.set(v.session_id, session);
  }
  const rows = new Map<string | null, TagRow>();
  for (const { tag, jobs } of sessions.values()) {
    const row = rows.get(tag) ?? emptyRow(tag);
    rows.set(tag, { ...row, visits: (row.visits ?? 0) + 1, jobs: (row.jobs ?? 0) + Number(jobs) });
  }
  return [...rows.values()];
}

/** PostgREST and Postgres codes for a function, table or column that does not exist. */
export function isMissingSchema(error: { code?: string } | null | undefined): boolean {
  return ['PGRST202', 'PGRST204', 'PGRST205', '42P01', '42703'].includes(error?.code ?? '');
}

// ── Source cookie ───────────────────────────────────────────────────────────

/**
 * Set by /api/track, only after consent, so the source survives GitHub sign-in and
 * an email link opened in a new tab. It holds no identifier. Scripts can read it so
 * that withdrawing consent can delete it.
 */
export const SOURCE_COOKIE = 'hd_src';
export const TOUCH_DAYS = 30;
const DAY_MS = 86_400_000;
const TAG_RE = /^(utm:[a-z0-9._-]+(\/[a-z0-9._-]+)?|(https?|android-app):\/\/[a-z0-9.:_-]+)$/;

export interface Touch { tag: string | null; at: number }

export const touchValue = (tag: string | null, at: number) => `${at}.${tag ?? ''}`;

export function parseTouch(value: string | undefined): Touch | null {
  const [, at, tag] = value?.match(/^(\d{13})\.(.{0,200})$/) ?? [];
  if (!at || (tag && !TAG_RE.test(tag))) return null;
  return { tag: tag || null, at: Number(at) };
}

/** True when the visit came before the account, by at most 30 days. Existing members never match. */
export function isAccountFromTouch(touch: Touch, accountCreatedAt: string | undefined): boolean {
  const gap = Date.parse(accountCreatedAt ?? '') - touch.at;
  return gap >= -5_000 && gap <= TOUCH_DAYS * DAY_MS; // 5s allows for clock differences between servers
}
