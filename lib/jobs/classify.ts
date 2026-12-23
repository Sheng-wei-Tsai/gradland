/**
 * Job listing normalisation + classification — shared by the ingestion
 * pipeline (scripts/scrape-au-jobs.ts) and the jobs API.
 *
 * Every function here is pure and deterministic so it can be unit-tested and
 * applied identically at ingest time and query time.
 */

import { isSponsorshipDenial, mentionsSponsorship, sentences } from '../sponsor-detect';

// ── IT title filter ──────────────────────────────────────────────────────────
// Title-only. Bare "engineer" / "analyst" / "data" match too many non-IT roles
// (Civil Engineer, Finance Analyst, Data Entry), so they need an IT qualifier.

const IT_TITLE_RE = new RegExp(
  '\\b(' + [
    'developer', 'devops', 'devsecops', 'sre', 'architect', 'programmer',
    '(?:software|cloud|data|platform|infrastructure|network|systems?|security|' +
      'reliability|machine.?learning|ml|ai|llm|full.?stack|frontend|front.?end|backend|back.?end|mobile|' +
      'devops|automation|qa|test|embedded|firmware|solutions?|integration|analytics|mlops|site reliability)\\s+engineer(?:ing)?',
    '(?:data|systems?|business|technical|it|ict|software|security|network|bi|etl|crm|' +
      'intelligence|application|functional|cyber|soc|qa)\\s+analyst',
    'analyst\\s+(?:developer|programmer)',
    'data\\s+(?:scientist|engineer|architect|modeller?)',
    'machine\\s+learning', 'mlops', 'ai\\s+(?:engineer|specialist|researcher)',
    'python', 'java(?:script)?', 'typescript', 'react', 'angular', 'vue',
    'node(?:\\.js)?', 'php', 'ruby', 'golang', 'kotlin', 'swift', '\\.net', 'c#', 'c\\+\\+',
    'android', 'ios',
    'dba', 'database\\s+administrator',
    'qa', 'tester', 'test\\s+(?:analyst|lead|automation)',
    'cyber(?:\\s*security)?', 'infosec', 'penetration\\s+tester', 'pentester', 'soc',
    'it\\s+(?:support|manager|director|consultant|specialist|administrator|technician|officer|graduate|intern)',
    'ict\\s+(?:support|officer|graduate|technician|specialist)',
    'help\\s?desk', 'service\\s+desk', 'desktop\\s+support',
    'system(?:s)?\\s+administrator', 'sysadmin', 'network\\s+administrator',
    'cloud\\s+(?:engineer|architect|consultant|specialist)', 'aws', 'azure', 'gcp',
    'ui.?ux', 'ux\\s+(?:designer|researcher|engineer)', 'product\\s+designer',
    'tech(?:nical)?\\s+lead', 'engineering\\s+manager', 'cto', 'head\\s+of\\s+engineering',
    'software', 'full.?stack', 'front.?end', 'back.?end',
    'scrum\\s+master', 'technical\\s+product\\s+manager',
  ].join('|') + ')(?![\\w+#])',
  'i',
);

// Looks like IT but is not — reject even when IT_TITLE_RE matched.
const NON_IT_RE = /\b(finance|financial|investment|accounting|accountant|mortgage|insurance\s+(?:broker|agent)|trading|equity|banking|treasury|actuar|chef|cook|nurse|driver|warehouse|forklift|electrician|plumber|carpenter|mechanic|retail\s+(?:assistant|sales)|civil\s+engineer|structural\s+engineer|mechanical\s+engineer|chemical\s+engineer|electrical\s+engineer|mining\s+engineer|environmental\s+engineer|geotechnical|process\s+engineer|sales\s+(?:representative|executive)|data\s+entry)\b/i;

export function isITTitle(title: string): boolean {
  return IT_TITLE_RE.test(title) && !NON_IT_RE.test(title);
}

// ── Australian location + state ──────────────────────────────────────────────

export type AuState = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';
export const AU_STATES: AuState[] = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];

const STATE_PATTERNS: Array<[AuState, RegExp]> = [
  ['NSW', /\b(nsw|new south wales|sydney|parramatta|newcastle|wollongong|north sydney|macquarie park|chatswood|central coast)\b/i],
  ['VIC', /\b(vic|victoria|melbourne|geelong|ballarat|bendigo|docklands|richmond vic)\b/i],
  ['QLD', /\b(qld|queensland|brisbane|gold coast|sunshine coast|townsville|cairns|toowoomba|fortitude valley)\b/i],
  ['WA',  /\b(western australia|perth|fremantle|wa\s*,?\s*australia|wa\s+\d{4})\b/i],
  ['SA',  /\b(south australia|adelaide|sa\s*,?\s*australia|sa\s+\d{4})\b/i],
  ['TAS', /\b(tas|tasmania|hobart|launceston)\b/i],
  ['ACT', /\b(act|australian capital territory|canberra)\b/i],
  ['NT',  /\b(northern territory|darwin|nt\s*,?\s*australia|nt\s+\d{4})\b/i],
];

/**
 * Australian state for a free-text location, or null. Deliberately strict:
 * bare "WA" / "SA" / "NT" also mean Washington, South America etc., so they
 * only count next to "Australia" or a 4-digit postcode.
 */
export function detectState(location: string | null | undefined): AuState | null {
  if (!location) return null;
  for (const [state, re] of STATE_PATTERNS) if (re.test(location)) return state;
  return null;
}

const REMOTE_RE = /\b(remote|work from home|wfh|anywhere|distributed|telecommute)\b/i;

export function isRemoteText(...parts: Array<string | null | undefined>): boolean {
  return parts.some(p => !!p && REMOTE_RE.test(p));
}

const AUSTRALIA_RE = /\b(australia|aus|au)\b/i;
const NON_AU_COUNTRY_RE = /\b(united states|usa|u\.s\.|canada|united kingdom|uk|england|london|new york|san francisco|seattle|india|bangalore|bengaluru|singapore|philippines|manila|new zealand|auckland|wellington|germany|berlin|ireland|dublin|netherlands|amsterdam|poland|brazil|mexico|japan|tokyo|china|hong kong|vietnam|indonesia|malaysia|spain|france|paris|israel|tel aviv|south africa|emea|latam|americas|europe)\b/i;

/** True when a location is in Australia (or explicitly includes it). */
export function isAustralianLocation(location: string | null | undefined): boolean {
  if (!location) return false;
  if (detectState(location) || AUSTRALIA_RE.test(location)) return true;
  return false;
}

/**
 * True when a remote role is open to someone living in Australia:
 * explicitly AU/APAC/worldwide, and not restricted to another country.
 */
export function remoteOpenToAustralia(location: string | null | undefined): boolean {
  if (!location) return false;
  if (isAustralianLocation(location)) return true;
  if (/\b(apac|asia.?pacific|oceania|worldwide|anywhere|global)\b/i.test(location)) {
    return !NON_AU_COUNTRY_RE.test(location.replace(/\b(worldwide|anywhere|global)\b/gi, ''));
  }
  return false;
}

// ── Work rights ──────────────────────────────────────────────────────────────

/**
 * clearance   — needs an Australian security clearance (citizens only in practice)
 * citizen_pr  — restricted to Australian citizens / permanent residents
 * sponsorship — visa sponsorship offered
 * work_rights — needs existing full work rights, no sponsorship (485 holders qualify)
 * unspecified — the listing doesn't say
 */
export type WorkRights = 'clearance' | 'citizen_pr' | 'sponsorship' | 'work_rights' | 'unspecified';

const CLEARANCE_RE = /\b(nv1|nv2|negative vetting|baseline\s+(?:security\s+)?clearance|agsva|(?:hold|obtain|maintain)\w*\s+(?:an?\s+)?(?:australian\s+)?(?:government\s+)?security\s+clearance|security\s+clearance\s+(?:is\s+)?(?:required|essential)|positive vetting|\bpv\s+clearance)\b/i;
const CITIZEN_PR_RE = /\b(australian\s+citizens?(?:hip)?\s+(?:only|is\s+(?:required|essential|mandatory))|must\s+be\s+(?:an?\s+)?australian\s+(?:citizen|permanent\s+resident)|(?:australian\s+)?citizens?(?:,|\s+(?:and|or|\/))\s+permanent\s+residents?(?:\s+only)?|permanent\s+residents?\s+(?:or|and|\/)\s+citizens?|(?:pr|permanent\s+residency)\s+(?:or|\/)\s+citizenship|only\s+(?:open|available)\s+to\s+(?:australian\s+)?(?:citizens|permanent\s+residents))\b/i;
const RIGHTS = String.raw`(?:work(?:ing)?\s+rights|rights?\s+to\s+work)`;
const WORK_RIGHTS_RE = new RegExp([
  // "full working rights", "current and unrestricted working rights", "full-time Australian working rights"
  String.raw`\b(?:full(?:-?\s?time)?|unrestricted|unlimited|current|valid|existing|eligible|ongoing|appropriate|relevant|necessary|australian|au)\s+(?:[\w-]+\s+){0,3}?${RIGHTS}`,
  String.raw`\b${RIGHTS}\s+(?:in|within|for)\s+australia`,
  String.raw`\b(?:must|need\s+to|required\s+to)\s+have\s+(?:the\s+)?${RIGHTS}`,
  String.raw`\b(?:legally\s+)?(?:entitled|eligible|authori[sz]ed|permitted)\s+to\s+(?:legally\s+)?work\s+in\s+australia`,
].join('|'), 'i');

/** "Citizens, PR or anyone with a valid visa" — open to visa holders, not citizen/PR-only. */
const OR_VISA_HOLDER_RE = /\bor\s+(?:(?:those|people|candidates|applicants|anyone|someone|holders?|hold|have|holding|having|with|who|of|an?|the)\s+)*(?:(?:valid|appropriate|current|relevant|full|unrestricted|suitable|temporary|eligible|existing)\s+)*(?:work(?:ing)?\s+)?(?:visas?|rights)\b|\b(?:and|or)\s+(?:\w+\s+)?visa\s+holders\b/i;

const OPTIONAL_RE  = /\b(?:desired|desirable|advantage(?:ous)?|preferred|bonus|nice\s+to\s+have|a\s+plus|well\s+regarded|not\s+(?:required|essential|necessary))\b/i;
const MANDATORY_RE = /\b(?:must|required|requires|essential|mandatory)\b/i;

const VISA_CONTEXT_RE = /\b(?:visas?|482|186|494|tss|sid|skills\s+in\s+demand|work\s+permits?|relocation|relocate|migration)\b/i;
const OTHER_SPONSORSHIP_RE = /\b(?:events?|conferences?|stud(?:y|ies)|education|certifications?|training|courses?|sports?|communit(?:y|ies))\b/i;
const SPONSOR_OFFER_RE = new RegExp([
  String.raw`\b(?:offer|provide|consider|support|include|arrange)(?:s|ing)?\s+(?:[\w&,]+\s+){0,3}?sponsorship\b`,
  String.raw`\bsponsorship\s+(?:(?:is|are|may|can|will|be|also|and|relocation|support)\s+){0,4}(?:available|offered|provided|considered|possible|supported)\b`,
  String.raw`\b(?:we|do|can|will|may|able\s+to|happy\s+to|willing\s+to|open\s+to|prepared\s+to)\s+(?:also\s+)?sponsor(?:ing|ship)?\b`,
  String.raw`\b(?:482|tss|sid|skills\s+in\s+demand)\s+(?:visa\s+)?sponsor(?:ship)?\b`,
  // Benefit bullets: "Visa sponsorship and relocation assistance"
  String.raw`^\W*visa\s+sponsorship\s*(?:(?:and|&|\+|/|,)\s*relocation\b.*|(?:support|assistance|package)\W*)?$`,
  String.raw`\brelocation\s+(?:\w+\s+)?(?:and|&|/)\s+visa\s+sponsorship\b`,
].join('|'), 'i');

/** A sentence about another country's visas or work rights says nothing about this job in Australia. */
function aboutAnotherCountry(s: string): boolean {
  return (NON_AU_COUNTRY_RE.test(s) || /\bU\.?S\b/.test(s)) && !/\baustralian?\b/i.test(s) && !detectState(s);
}

function requiresClearance(s: string): boolean {
  if (OPTIONAL_RE.test(s) && !MANDATORY_RE.test(s)) return false;
  return CLEARANCE_RE.test(s) || /\b(?:active|current)\s+(?:[\w()]+\s+){0,3}?security\s+clearance\b/i.test(s);
}

function offersSponsorship(s: string): boolean {
  if (s.endsWith('?') || !mentionsSponsorship(s) || isSponsorshipDenial(s) || !SPONSOR_OFFER_RE.test(s)) return false;
  return VISA_CONTEXT_RE.test(s) || !OTHER_SPONSORSHIP_RE.test(s);
}

/**
 * Read an ad's work-rights rule sentence by sentence. When sentences disagree
 * the more restrictive one wins (clearance → citizen/PR → existing rights or
 * no sponsorship → sponsorship offered), so a card never promises sponsorship
 * that another line of the ad takes away.
 */
export function classifyWorkRights(...parts: Array<string | null | undefined>): WorkRights {
  const lines = parts.flatMap(p => (p ? sentences(p) : [])).filter(s => !aboutAnotherCountry(s));
  if (lines.some(requiresClearance)) return 'clearance';
  if (lines.some(s => CITIZEN_PR_RE.test(s) && !OR_VISA_HOLDER_RE.test(s))) return 'citizen_pr';
  if (lines.some(s => CITIZEN_PR_RE.test(s)
    || isSponsorshipDenial(s)
    || (WORK_RIGHTS_RE.test(s) && !offersSponsorship(s)))) return 'work_rights';
  if (lines.some(offersSponsorship)) return 'sponsorship';
  return 'unspecified';
}

/**
 * Ads that explicitly state a temporary visa holder can apply:
 * sponsorship offered, or existing work rights required (485 holders qualify).
 * Unspecified ads stay explorable in the default list — they are not treated
 * as open to visa holders.
 */
export const OPEN_TO_VISA_HOLDERS: WorkRights[] = ['sponsorship', 'work_rights'];

/** Ads that never stated work rights. Still searchable; confirm with the employer. */
export const WORK_RIGHTS_UNSPECIFIED: WorkRights[] = ['unspecified'];

// ── Seniority + employment type ──────────────────────────────────────────────

export type Seniority = 'intern' | 'graduate' | 'junior' | 'mid' | 'senior' | 'lead';

export function detectSeniority(title: string): Seniority {
  const t = title.toLowerCase();
  if (/\b(intern|internship|vacation\s+student|cadet)\b/.test(t))                    return 'intern';
  if (/\b(graduate|grad)\b/.test(t))                                                  return 'graduate';
  if (/\b(junior|jnr|jr\.?|entry.?level|associate)\b/.test(t))                        return 'junior';
  if (/\b(principal|staff|lead|head of|director|manager|architect|chief|vp)\b/.test(t)) return 'lead';
  if (/\b(senior|snr|sr\.?)\b/.test(t))                                                return 'senior';
  return 'mid';
}

/** Entry-level seniorities — the core Gradland audience. */
export const ENTRY_LEVEL: Seniority[] = ['intern', 'graduate', 'junior'];

export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'casual' | 'internship';

export function detectEmploymentType(...parts: Array<string | null | undefined>): EmploymentType | null {
  const text = parts.filter(Boolean).join(' ').toLowerCase();
  if (!text) return null;
  if (/\b(intern|internship)\b/.test(text))                          return 'internship';
  if (/\b(contract|contractor|fixed.?term|temp(?:orary)?|daily rate)\b/.test(text)) return 'contract';
  if (/\b(casual)\b/.test(text))                                      return 'casual';
  if (/\b(part.?time)\b/.test(text))                                  return 'part-time';
  if (/\b(full.?time|permanent)\b/.test(text))                        return 'full-time';
  return null;
}

// ── Dates ────────────────────────────────────────────────────────────────────

/**
 * Parse a source's posting date into ISO, or null when it can't be trusted.
 * Accepts ISO strings, epoch ms/seconds and relative text such as
 * "Posted 3 Days Ago", "Posted Today", "30+ Days Ago", "2 hours ago".
 * Never returns a date in the future.
 */
export function parsePostedDate(input: string | number | null | undefined, now = new Date()): string | null {
  if (input === null || input === undefined || input === '') return null;
  let d: Date | null = null;

  if (typeof input === 'number') {
    d = new Date(input < 1e12 ? input * 1000 : input);
  } else {
    const s = input.trim();
    const rel = s.match(/(\d+)\+?\s*(minute|min|hour|hr|day|week|month)s?\s+ago/i);
    if (/\b(today|just posted|just now)\b/i.test(s)) d = now;
    else if (/\byesterday\b/i.test(s)) d = new Date(now.getTime() - 86_400_000);
    else if (rel) {
      const n = parseInt(rel[1], 10);
      const unit = rel[2].toLowerCase();
      const ms = unit.startsWith('min') ? 60_000
        : unit.startsWith('h') ? 3_600_000
        : unit === 'day' ? 86_400_000
        : unit === 'week' ? 7 * 86_400_000
        : 30 * 86_400_000;
      d = new Date(now.getTime() - n * ms);
    } else if (/^\d{10,13}$/.test(s)) {
      const n = parseInt(s, 10);
      d = new Date(n < 1e12 ? n * 1000 : n);
    } else {
      const parsed = new Date(s);
      d = Number.isNaN(parsed.getTime()) ? null : parsed;
    }
  }

  if (!d || Number.isNaN(d.getTime())) return null;
  if (d.getTime() > now.getTime() + 60_000) return null;          // future → untrustworthy
  if (d.getTime() < now.getTime() - 365 * 86_400_000) return null; // > 1 year → stale / bogus
  return d.toISOString();
}

// ── Salary ───────────────────────────────────────────────────────────────────

export interface Salary { text: string | null; min: number | null; max: number | null }

const HOURS_PER_YEAR = 1976; // 38 h × 52 weeks
const DAYS_PER_YEAR  = 230;

/**
 * Parse a free-text salary into an annual AUD range. Hourly and daily rates
 * are annualised for min/max (filtering/sorting) but the text keeps the
 * original rate so users see what the ad said.
 */
export function parseSalary(raw: string | null | undefined): Salary {
  if (!raw?.trim()) return { text: null, min: null, max: null };
  const original = raw.replace(/\s+/g, ' ').trim();
  const cleaned  = original.replace(/,/g, '').replace(/(\d)\s*k\b/gi, (_, d) => `${d}000`);
  const nums = [...cleaned.matchAll(/\d+(?:\.\d+)?/g)].map(m => parseFloat(m[0])).filter(n => n > 0);
  if (!nums.length) return { text: original.slice(0, 80), min: null, max: null };

  let lo = Math.min(...nums), hi = Math.max(...nums);
  const hourly = /\b(per\s+hour|p\/h|\/hr|\/hour|hourly|ph)\b/i.test(original) || hi < 300;
  const daily  = !hourly && (/\b(per\s+day|p\/d|\/day|daily|day\s+rate)\b/i.test(original) || hi < 3000);
  if (hourly) { lo *= HOURS_PER_YEAR; hi *= HOURS_PER_YEAR; }
  else if (daily) { lo *= DAYS_PER_YEAR; hi *= DAYS_PER_YEAR; }

  // Anything outside a plausible annual band is noise (e.g. "Level 5", "2 days").
  if (hi < 20_000 || lo > 1_000_000) return { text: original.slice(0, 80), min: null, max: null };
  return { text: original.slice(0, 80), min: Math.round(lo), max: hi > lo ? Math.round(hi) : null };
}

const MIN_ANNUAL_SALARY = 20_000;
const MAX_ANNUAL_SALARY = 1_000_000;

function validAnnualSalary(n: number | null | undefined): number | null {
  if (typeof n !== 'number' || !Number.isFinite(n)) return null;
  return n >= MIN_ANNUAL_SALARY && n <= MAX_ANNUAL_SALARY ? n : null;
}

export function formatSalaryRange(min: number | null | undefined, max: number | null | undefined): string | null {
  const lo = validAnnualSalary(min);
  const hi = validAnnualSalary(max);
  const k = (n: number) => `$${Math.round(n / 1000)}k`;
  if (lo && hi && hi > lo) return `${k(lo)} – ${k(hi)}`;
  if (lo) return `From ${k(lo)}`;
  if (hi) return `Up to ${k(hi)}`;
  return null;
}

/**
 * Clean a salary label for UI/API display. Drops missing, zero-dollar, or
 * placeholder strings (e.g. "From $0k", "$0 – $0", "Up to $0k") so cards
 * simply omit the salary badge when no real figure is available.
 */
export function sanitizeSalaryDisplay(
  salary: string | null | undefined,
  min?: number | null,
  max?: number | null,
): string | null {
  const formatted = formatSalaryRange(min, max);
  if (formatted) return formatted;
  const trimmed = salary?.trim();
  if (!trimmed) return null;
  // Drop labels whose only numeric figures are zero (e.g. "From $0k", "$0", "$0k – $0k").
  const nums = [...trimmed.matchAll(/\d+(?:\.\d+)?/g)].map(m => parseFloat(m[0]));
  if (nums.length === 0 || nums.every(n => n <= 0)) return null;
  if (/\$\s*0+(?:\.0+)?\s*k?\b/i.test(trimmed) && nums.some(n => n <= 0)) return null;
  return trimmed;
}

// ── Text + dedup ─────────────────────────────────────────────────────────────

const ENTITIES: Record<string, string> = {
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·',
};

/** Decode numeric and common named HTML entities in one pass, so "&amp;lt;" becomes "&lt;", not "<". */
export function decodeEntities(s: string): string {
  return s.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]+));/gi, (m, hex, dec, name) => {
    if (name) return ENTITIES[name.toLowerCase()] ?? m;
    const code = hex ? parseInt(hex, 16) : parseInt(dec, 10);
    if (code === 0xa0) return ' ';
    return code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : m;
  });
}

/** Remove every tag, repeating until stable so nested input like "<scr<script>ipt>" can't survive. */
export function stripTags(s: string): string {
  let prev: string;
  let out = s;
  do {
    prev = out;
    out = out.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<[^<>]*>/g, ' ');
  } while (out !== prev);
  return out.replace(/[<>]/g, ' ');
}

/**
 * HTML → plain text for storage and display (rendered as text, never as HTML).
 * Tags are removed before entities are decoded, and any "<" / ">" left after
 * decoding is dropped, so the result never contains markup.
 */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return '';
  const withBreaks = html.replace(/<br\s*\/?>|<\/(p|li|div|h\d)\s*>/gi, '\n');
  return decodeEntities(stripTags(withBreaks))
    .replace(/[<>]/g, ' ')
    .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function normaliseCompany(name: string): string {
  return name.toLowerCase()
    .replace(/\bpty\.?\s*ltd\.?|\bpty\b|\blimited\b|\bltd\.?|\binc\.?|\bgroup\b|\baustralia\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Cross-source duplicate key: same title at the same company in the same state. */
export function clusterKey(title: string, company: string, state: AuState | null): string {
  const t = title.toLowerCase().replace(/\(.*?\)|\[.*?\]/g, '').replace(/[^a-z0-9+#]+/g, ' ').trim();
  return `${t}|${normaliseCompany(company)}|${state ?? 'au'}`;
}
