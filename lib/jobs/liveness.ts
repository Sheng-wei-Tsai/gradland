/**
 * Apply-link liveness — is a job ad still open?
 *
 * The scraper re-lists every source on each run, so a row the sources listed
 * again is open by definition. Rows the sources did NOT list again are either
 * closed or simply fell outside a source's search window (Adzuna/JSearch only
 * return the newest N results). For those, the apply link is the ground truth:
 * employer ATS boards return 404/410, redirect back to the board with the job
 * id gone, or render a "no longer available" page once a role closes.
 *
 * `classifyLiveness` is pure (unit-tested); `checkJobLink` does the fetch.
 * Only a clear signal counts as closed — blocks, rate limits, timeouts and
 * server errors are 'unknown' and the row keeps its normal grace period.
 */

export type Liveness = 'open' | 'closed' | 'unknown';

export interface LinkProbe {
  status:   number | null;   // null = network error / timeout
  url:      string;          // URL we requested
  finalUrl: string;          // URL after redirects
  body:     string;          // first chunk of the HTML body ('' if not read)
}

/** Phrases ATS boards and job sites show on a closed ad (matched on visible text only). */
const CLOSED_PHRASES: RegExp[] = [
  /\b(?:job|position|role|vacancy|posting|listing|advert(?:isement)?|opportunity) (?:is|has) (?:been (?:filled|closed|removed)|(?:now )?(?:closed|expired)(?! to\b))/,
  /\bno longer (?:available|accepting applications|open for applications|active|listed|being advertised)\b/,
  /\b(?:applications|this role|this job|this position) (?:have|has|is) (?:now )?closed\b(?! to\b)/,
  /\bjob (?:you(?:'|’)re|you are) (?:looking for|trying to (?:view|find)) (?:is no longer|has been|could not|can(?:'|’)?not)/,
  /\b(?:this )?(?:job|posting|position) (?:could not be|was not) found\b/,
  /\bthe (?:job|position|vacancy) (?:has )?expired\b/,
];

const ERROR_PARAM = /[?&](?:error|job_not_found|notfound|expired)=(?:true|1)\b/i;

/** Pull the long job identifiers (numeric ≥5 digits, UUIDs, ATS keys) out of a URL. */
export function jobTokens(url: string): string[] {
  let u: URL;
  try { u = new URL(url); } catch { return []; }
  const text = `${u.pathname} ${u.search}`;
  const tokens = new Set<string>();
  for (const m of text.matchAll(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi)) tokens.add(m[0].toLowerCase());
  for (const m of text.matchAll(/(?<![0-9a-z])\d{5,}(?![0-9])/gi)) tokens.add(m[0]);
  for (const m of text.matchAll(/(?<![a-z0-9])[a-z]{1,4}\d{5,}(?![0-9])/gi)) tokens.add(m[0].toLowerCase()); // e.g. JR123456, R0012345
  return [...tokens];
}

/** Visible text of an HTML document, lowercased, whitespace-collapsed. */
export function visibleText(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script\b[^>]*>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style\b[^>]*>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript\b[^>]*>/gi, ' ')
    .replace(/<template\b[\s\S]*?<\/template\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&#39;|&apos;|&rsquo;/gi, "'")
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function host(url: string): string | null {
  try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase(); } catch { return null; }
}

export function classifyLiveness(p: LinkProbe): Liveness {
  if (p.status === null) return 'unknown';
  if (p.status === 404 || p.status === 410) return 'closed';
  if (p.status < 200 || p.status >= 400) return 'unknown';   // 401/403/429/5xx — blocked or flaky, not evidence

  if (ERROR_PARAM.test(p.finalUrl) && !ERROR_PARAM.test(p.url)) return 'closed';

  // Same-site redirect that dropped the job's id (e.g. board root, search page) = ad removed.
  // Cross-site redirects (aggregator → employer site) are normal and say nothing.
  const from = host(p.url), to = host(p.finalUrl);
  if (from && to && from === to && p.finalUrl !== p.url) {
    const before = jobTokens(p.url);
    const after  = p.finalUrl.toLowerCase();
    if (before.length && before.every(t => !after.includes(t))) return 'closed';
  }

  const text = visibleText(p.body);
  if (text && CLOSED_PHRASES.some(re => re.test(text))) return 'closed';

  return 'open';
}

/**
 * Workday career pages are a client-side app that answers 200 even for removed
 * jobs, so the HTML proves nothing. Its JSON job endpoint does: 200 = live,
 * 404 = removed. Maps https://{tenant}.{wd}.myworkdayjobs.com/[locale/]{site}/job/…
 * to https://{tenant}.{wd}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/job/…
 */
export function workdayApiUrl(url: string): string | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  const m = u.hostname.toLowerCase().match(/^([a-z0-9-]+)\.(wd\d+)\.myworkdayjobs\.com$/);
  if (!m) return null;
  const parts = u.pathname.split('/').filter(Boolean);
  if (parts[0] && /^[a-z]{2}-[a-z]{2}$/i.test(parts[0])) parts.shift();
  const [site, ...rest] = parts;
  if (!site || rest[0] !== 'job' || rest.length < 2) return null;
  return `https://${u.hostname}/wday/cxs/${m[1]}/${site}/${rest.join('/')}`;
}

const UA = 'Mozilla/5.0 (compatible; GradlandJobsBot/1.0; +https://gradland.au)';
const MAX_BODY = 300_000;

/** Fetch an apply link and classify it. Never throws. */
export async function checkJobLink(url: string, timeoutMs = 12_000): Promise<Liveness> {
  if (!/^https?:\/\//i.test(url)) return 'unknown';

  const wdApi = workdayApiUrl(url);
  if (wdApi) {
    try {
      const res = await fetch(wdApi, { signal: AbortSignal.timeout(timeoutMs), headers: { 'User-Agent': UA, Accept: 'application/json' } });
      await res.body?.cancel().catch(() => {});
      return classifyLiveness({ status: res.status, url: wdApi, finalUrl: wdApi, body: '' });
    } catch {
      return 'unknown';
    }
  }

  let probe: LinkProbe = { status: null, url, finalUrl: url, body: '' };
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal:   AbortSignal.timeout(timeoutMs),
      headers:  { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5', 'Accept-Language': 'en-AU,en;q=0.8' },
    });
    let body = '';
    const type = res.headers.get('content-type') ?? '';
    if (res.ok && res.body && /html|text/i.test(type)) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (body.length < MAX_BODY) {
        const { done, value } = await reader.read();
        if (done) break;
        body += decoder.decode(value, { stream: true });
      }
      await reader.cancel().catch(() => {});
    } else {
      await res.body?.cancel().catch(() => {});
    }
    probe = { status: res.status, url, finalUrl: res.url || url, body };
  } catch {
    return 'unknown';
  }
  return classifyLiveness(probe);
}

/** Run `fn` over `items` with at most `limit` in flight. */
export async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/**
 * Guard against a site-wide block page or a classifier regression wiping the
 * board: if most of a large sample looks closed, trust none of it.
 */
export function closuresLookSane(checked: number, closed: number): boolean {
  if (checked < 20) return true;
  return closed / checked <= 0.5;
}

const SLOT_MS = 12 * 3_600_000;
const SLOT_OFFSET_MS = 8 * 3_600_000; // slots start 08:00 / 20:00 UTC, the scheduled run times

/** Stable 32-bit FNV-1a hash, so a row stays in the same group between runs. */
function hashId(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/**
 * Pick which rows to link-check this run. Everything, when it fits in `limit`;
 * otherwise rows are split by id into equal-ish groups and each scheduled run
 * (one per 12h slot) takes the next group, so every row is reached in turn
 * instead of the oldest rows being re-checked forever.
 */
export function pickLinkCheckBatch<T extends { id: string }>(rows: T[], limit: number, now: Date): { batch: T[]; group: number; groups: number } {
  if (limit <= 0 || rows.length === 0) return { batch: [], group: 0, groups: 1 };
  const groups = Math.ceil(rows.length / limit);
  const group = Math.floor((now.getTime() - SLOT_OFFSET_MS) / SLOT_MS) % groups;
  // Groups are hash-sized, so one can slightly exceed `limit`; never truncate it
  // or the cut rows would be missed on every rotation.
  return { batch: groups === 1 ? rows : rows.filter(r => hashId(r.id) % groups === group), group, groups };
}
