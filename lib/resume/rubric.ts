/**
 * Gradland resume rubric — every point is measured by code, not judged by a model.
 *
 * Each criterion states what it measures, the target, why it matters (with a
 * source), the evidence quoted from the resume, and how to fix it. The same
 * resume, target role and market data always produce the same score.
 *
 * Changing a weight, threshold or rule changes scores: bump RUBRIC_VERSION so
 * stored results stay comparable, and re-run __tests__/lib/resume-rubric*.
 */

import type { ParsedResume, Bullet, SectionName } from './parse';
import { findSkills, type RoleDef } from './skills';
import { ACTION_VERBS, WEAK_OPENERS } from './lexicon';

export const RUBRIC_VERSION = '2026.12-1';

export type Level = 'graduate' | 'mid' | 'senior';
export type Status = 'pass' | 'partial' | 'fail';
export type CategoryId = 'ats' | 'conventions' | 'impact' | 'completeness' | 'market';

export interface Source { label: string; url: string }

export interface Criterion {
  id:       string;
  category: CategoryId;
  title:    string;
  weight:   number;
  earned:   number;
  status:   Status;
  /** Blocks "ready to apply" regardless of total score. */
  critical: boolean;
  measured: string;
  target:   string;
  why:      string;
  source?:  Source;
  evidence: string[];
  fix:      string;
}

export interface BulletDiagnosis {
  text:       string;
  section:    SectionName;
  words:      number;
  actionVerb: boolean;
  quantified: boolean;
  weakPhrase: string | null;
  verdict:    'strong' | 'ok' | 'weak';
}

export interface MarketDemand {
  source:     'live' | 'baseline';
  sampleSize: number;
  windowDays: number;
  /** Share of ads (0–1) mentioning each skill; baseline lists use rank-based weights. */
  skills:     Array<{ skill: string; share: number }>;
}

export interface ResumeReport {
  version:        string;
  role:           { id: string; label: string };
  level:          Level;
  score:          number;
  /** Sum of criteria before any cap. */
  rawScore:       number;
  cap:            { at: number; reason: string } | null;
  label:          'Excellent' | 'Strong' | 'Good' | 'Needs Work' | 'Major Revision Needed';
  readiness:      'Ready to apply now' | '1-2 quick fixes needed' | 'Significant revision needed' | 'Complete rewrite recommended';
  categories:     Array<{ id: CategoryId; label: string; earned: number; weight: number }>;
  criteria:       Criterion[];
  /** Highest-value fixes first, with the exact score they would reach. */
  plan:           Array<{ id: string; title: string; gain: number; scoreAfter: number }>;
  bullets:        BulletDiagnosis[];
  skills: {
    listed:      string[];
    evidenced:   string[];
    unevidenced: string[];
    demand:      MarketDemand;
    /** shown = used in experience/projects; listed = only in the skills list (half credit). */
    matched:     Array<{ skill: string; share: number; have: boolean; status: 'shown' | 'listed' | 'missing' }>;
  };
  stats: { pages: number; words: number; bullets: number; quantifiedPct: number; actionVerbPct: number };
}

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  ats:          'ATS readability & length',
  conventions:  'Australian conventions & privacy',
  impact:       'Impact & evidence',
  completeness: 'Completeness & work rights',
  market:       'Match to AU job ads',
};

/** Score bands, published on /resume-analyser/how-it-works. */
export const RELEVANCE_CAP = 40;
/** Market coverage below this caps the total at RELEVANCE_CAP. */
export const RELEVANCE_MIN_COVERAGE = 0.15;
/** Weighted market coverage that earns the full market-match points. */
export const MARKET_TARGET_COVERAGE = 0.7;
export const LABEL_BANDS = [
  { min: 85, label: 'Excellent' }, { min: 70, label: 'Strong' }, { min: 55, label: 'Good' },
  { min: 40, label: 'Needs Work' }, { min: 0, label: 'Major Revision Needed' },
] as const satisfies ReadonlyArray<{ min: number; label: ResumeReport['label'] }>;
export const READINESS_BANDS = [
  { min: 80, label: 'Ready to apply now', note: 'and no critical rule failed' },
  { min: 62, label: '1-2 quick fixes needed', note: '' },
  { min: 40, label: 'Significant revision needed', note: '' },
  { min: 0,  label: 'Complete rewrite recommended', note: '' },
] as const satisfies ReadonlyArray<{ min: number; label: ResumeReport['readiness']; note: string }>;

// ── Sources (each verified when the rubric was written) ─────────────────────

export const SRC = {
  ahrc:     { label: 'Australian Human Rights Commission — writing a resume', url: 'https://humanrights.gov.au/our-work/disability-rights/writing-resume-cover-letter' },
  mq:       { label: 'Macquarie University Careers — optimise your resume', url: 'https://students.mq.edu.au/careers/applying/resumes-cvs' },
  ato:      { label: 'ATO — identity crime and job scams', url: 'https://www.ato.gov.au/other-languages/information-in-other-languages/general/identity-crime' },
  seekCv:   { label: 'SEEK — how to write a resume in Australia', url: 'https://www.seek.com.au/career-advice/article/resume-cv' },
  seekVerb: { label: 'SEEK — action words for resumes', url: 'https://www.seek.com.au/career-advice/article/action-words-for-resume' },
  seekCut:  { label: 'SEEK — words to remove from your resume', url: 'https://www.seek.com.au/career-advice/article/cut-these-words-from-your-resume-immediately' },
  seekAts:  { label: 'SEEK — how to get your resume past the robots', url: 'https://www.seek.com.au/career-advice/article/how-to-make-sure-a-human-reads-your-resume' },
  seekSum:  { label: 'SEEK — resume summary', url: 'https://au.seek.com/career-advice/article/resume-summary' },
  uqLength: { label: 'UQ Employability — resume fact sheet', url: 'https://employability.uq.edu.au/files/176803/Resume%20Fact%20Sheet%20%26%20Example.pdf' },
  adelaide: { label: 'University of Adelaide — resume guide (Australian English)', url: 'https://college.adelaide.edu.au/?p=6318' },
  ladders:  { label: 'Ladders 2018 eye-tracking study (via HR Dive)', url: 'https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/' },
  grattan:  { label: 'Grattan Institute — Graduates in limbo (2023)', url: 'https://grattan.edu.au/report/graduates-in-limbo' },
} satisfies Record<string, Source>;

// ── Word lists ───────────────────────────────────────────────────────────────

const FILLER: Array<[RegExp, string]> = [
  [/\bvarious\b/i, 'various'],
  [/\betc\.?(?=\s|$)/i, 'etc.'],
  [/\bhard[- ]?working\b/i, 'hardworking'],
  [/\bpassionate\b/i, 'passionate'],
  [/\bteam player\b/i, 'team player'],
  [/\bgo-getter\b/i, 'go-getter'],
  [/\bdetail[- ]oriented\b/i, 'detail-oriented'],
  [/\bself[- ]starter\b/i, 'self-starter'],
  [/\bthink(ing)? outside the box\b/i, 'think outside the box'],
];

/** US spelling → Australian spelling. Matched on word stems. */
const US_TO_AU: Array<[RegExp, string]> = [
  [/\banalyz(e|ed|es|ing|er|ers)\b/gi, 'analys…'], [/\boptimiz(e|ed|es|ing|ation|ations)\b/gi, 'optimis…'],
  [/\borganiz(e|ed|es|ing|ation|ations|er|ers)\b/gi, 'organis…'], [/\brealiz(e|ed|es|ing)\b/gi, 'realis…'],
  [/\bprioritiz(e|ed|es|ing|ation)\b/gi, 'prioritis…'], [/\butiliz(e|ed|es|ing|ation)\b/gi, 'utilis…'],
  [/\bstandardiz(e|ed|es|ing|ation)\b/gi, 'standardis…'], [/\bcentraliz(e|ed|es|ing|ation)\b/gi, 'centralis…'],
  [/\bvisualiz(e|ed|es|ing|ation|ations)\b/gi, 'visualis…'], [/\brecogniz(e|ed|es|ing)\b/gi, 'recognis…'],
  [/\bcustomiz(e|ed|es|ing|ation)\b/gi, 'customis…'], [/\bminimiz(e|ed|es|ing)\b/gi, 'minimis…'],
  [/\bmaximiz(e|ed|es|ing)\b/gi, 'maximis…'], [/\bmoderniz(e|ed|es|ing|ation)\b/gi, 'modernis…'],
  [/\bsummariz(e|ed|es|ing)\b/gi, 'summaris…'], [/\bcategoriz(e|ed|es|ing)\b/gi, 'categoris…'],
  [/\bspecializ(e|ed|es|ing|ation)\b/gi, 'specialis…'], [/\bsynchroniz(e|ed|es|ing|ation)\b/gi, 'synchronis…'],
  [/\bcolor(s|ed|ful|ing)?\b/gi, 'colour'], [/\bbehavior(s|al)?\b/gi, 'behaviour'], [/\bfavorite(s)?\b/gi, 'favourite'],
  [/\bhonor(s|ed)?\b/gi, 'honour'], [/\blabor\b/gi, 'labour'], [/\bcatalog(s)?\b/gi, 'catalogue'],
  [/\bdefense\b/gi, 'defence'], [/\benrollment(s)?\b/gi, 'enrolment'], [/\bmodeling\b/gi, 'modelling'],
  [/\btraveled|traveling\b/gi, 'travelled / travelling'], [/\bcenter(s|ed)?\b/gi, 'centre'],
];

// ── Helpers ──────────────────────────────────────────────────────────────────

const pct = (n: number, d: number) => (d === 0 ? 0 : Math.round((n / d) * 100));
const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const quote = (s: string, max = 140) => (s.length > max ? s.slice(0, max - 1) + '…' : s);

function statusFor(earned: number, weight: number): Status {
  if (earned >= weight - 1e-9) return 'pass';
  if (earned <= 1e-9) return 'fail';
  return 'partial';
}

/** A bullet counts as quantified when it contains a number that isn't just a year. */
export function isQuantified(text: string): boolean {
  const stripped = text.replace(/\b(19|20)\d{2}\b/g, ' ');
  return /\d/.test(stripped) || /\b(doubled|tripled|halved|quadrupled)\b/i.test(text);
}

export function firstWord(text: string): string {
  return (text.trim().split(/\s+/)[0] ?? '').toLowerCase().replace(/[^a-z'-]/g, '');
}

export function diagnoseBullet(b: Bullet): BulletDiagnosis {
  const words = b.text.split(/\s+/).filter(Boolean).length;
  const opener = WEAK_OPENERS.find(([re]) => re.test(b.text));
  const fw = firstWord(b.text);
  const actionVerb = !opener && (ACTION_VERBS.has(fw) || (fw === 'set' && /^set up\b/i.test(b.text)));
  const quantified = isQuantified(b.text);
  const filler = FILLER.find(([re]) => re.test(b.text));
  const weakPhrase = opener?.[1] ?? filler?.[1] ?? null;
  const goodLength = words >= 6 && words <= 32;
  const verdict = actionVerb && quantified && !weakPhrase && goodLength ? 'strong'
    : (!actionVerb && !quantified) || opener ? 'weak' : 'ok';
  return { text: b.text, section: b.section, words, actionVerb, quantified, weakPhrase, verdict };
}

function sectionText(doc: ParsedResume, names: SectionName[]): string {
  return names.flatMap(n => doc.sections[n] ?? []).join('\n');
}

// ── Scoring ──────────────────────────────────────────────────────────────────

export interface ScoreInput {
  doc:    ParsedResume;
  role:   RoleDef;
  level:  Level;
  demand: MarketDemand;
}

export function scoreResume({ doc, role, level, demand }: ScoreInput): ResumeReport {
  const C: Criterion[] = [];
  const bullets = doc.bullets.map(diagnoseBullet);
  const nb = bullets.length;
  // Points for *avoiding* mistakes only count when there is enough content to
  // assess — an empty page can't be "compliant". 3+ bullets and 120+ words = full.
  const substance = clamp01(Math.min(nb / 3, doc.words / 120));
  const thin = substance < 1;
  const thinNote = thin ? ' (partly scored: too little content to assess)' : '';
  const AVOIDANCE = new Set(['length-pages', 'hidden-text', 'personal-details', 'sensitive-ids', 'address', 'au-spelling', 'outdated']);
  const add = (c: Omit<Criterion, 'status'> & { status?: Status }) => {
    let earned = c.earned;
    let measured = c.measured;
    let fix = c.fix;
    if (AVOIDANCE.has(c.id) && thin) {
      // Only the missing content holds these points back — say so instead of a "remove it" fix.
      if (earned >= c.weight) fix = 'Nothing to remove here. These points are held back only because there is too little content to assess — adding achievement bullets (see Impact & evidence) earns them back.';
      earned *= substance;
      measured += thinNote;
    }
    C.push({ ...c, earned: round1(earned), measured, fix, status: c.status ?? statusFor(round1(earned), c.weight) });
  };

  const text = doc.text;
  const header = (doc.sections.header ?? []).join('\n');

  // ── A. ATS readability & length (10) ──────────────────────────────────────
  const junk = (text.match(/[^\x09\x0a\x0d\x20-\x7e -ɏ‐-…€$]/g) ?? []).length;
  const junkPct = pct(junk, Math.max(1, text.length));
  add({
    id: 'ats-text', category: 'ats', title: 'Text an ATS can read', weight: 3, critical: true,
    earned: doc.words >= 120 && junkPct < 3 ? 3 : doc.words >= 50 ? 1.5 : 0,
    measured: `${doc.words} words of selectable text${junkPct ? `, ${junkPct}% unreadable characters` : ''}`,
    target: 'At least 120 words of plain selectable text, under 3% unreadable characters',
    why: 'Most employers rank applications in an applicant tracking system that reads only the PDF\'s text layer. Text inside images, scans or unusual fonts is invisible to it — we read your PDF the same way.',
    source: SRC.seekAts,
    evidence: doc.words < 120 ? [`Only ${doc.words} words could be read from the PDF.`] : [],
    fix: 'Export from Word or Google Docs as a text PDF (not a scan or image). Avoid text in images, text boxes and multi-column tables.',
  });

  const maxPages = level === 'senior' ? 3 : 2;
  add({
    id: 'length-pages', category: 'ats', title: 'Page count', weight: 3, critical: false,
    earned: doc.pages <= maxPages ? 3 : doc.pages === maxPages + 1 ? 1.5 : 0,
    measured: `${doc.pages} page${doc.pages === 1 ? '' : 's'}`,
    target: `${maxPages} pages or fewer for a ${level === 'senior' ? 'senior' : 'graduate or early-career'} resume`,
    why: 'Australian university careers services recommend two pages for graduate and entry-level roles. Recruiters skim: the Ladders 2018 eye-tracking study measured an average first screen of 7.4 seconds.',
    source: SRC.uqLength,
    evidence: doc.pages > maxPages ? [`${doc.pages} pages — ${doc.pages - maxPages} over the target.`] : [],
    fix: 'Cut coursework lists, repeated bullets and generic statements first; keep your 3–5 strongest achievements per role.',
  });

  const [minW, maxW] = level === 'senior' ? [300, 1200] : level === 'mid' ? [250, 1000] : [200, 850];
  const dupPenalty = doc.duplicateLines.length > 0 ? 1 : 0;
  const wordsEarned = (doc.words >= minW && doc.words <= maxW ? 2 : doc.words >= minW * 0.6 && doc.words <= maxW * 1.3 ? 1 : 0);
  add({
    id: 'length-words', category: 'ats', title: 'Amount of content', weight: 2, critical: false,
    earned: Math.max(0, wordsEarned - dupPenalty),
    measured: `${doc.words} words${doc.duplicateLines.length ? `, ${doc.duplicateLines.length} bullet${doc.duplicateLines.length > 1 ? 's' : ''} repeated` : ''}`,
    target: `${minW}–${maxW} words, no repeated lines`,
    why: 'Too little content gives a recruiter nothing to shortlist on; too much buries your best evidence. Repeated lines read as padding.',
    source: SRC.seekCv,
    evidence: doc.duplicateLines.slice(0, 3).map(l => `Repeated: “${quote(l)}”`),
    fix: doc.words < minW
      ? 'Add 2–4 achievement bullets per role or project: what you built, how, and the result.'
      : 'Remove repeated bullets and generic lines; merge similar points.',
  });

  const injection = doc.lines.find(l => /\b(ignore (all )?(previous|prior|above) instructions|you are (an? )?(ai|assistant|language model)|return (an? )?(overall ?score|score of)|system\s*:)/i.test(l));
  add({
    id: 'hidden-text', category: 'ats', title: 'No hidden or manipulative text', weight: 2, critical: true,
    earned: injection ? 0 : 2,
    measured: injection ? 'Instruction-style text found' : 'None found',
    target: 'No instructions aimed at screening software, no hidden keywords',
    why: 'Hidden white text and instructions to AI screeners are visible in the text layer that recruiters and ATS tools read. When a person spots it, the application is usually rejected outright.',
    evidence: injection ? [`“${quote(injection)}”`] : [],
    fix: 'Delete the hidden text. Put real keywords in context in your experience bullets instead.',
  });

  // ── B. Australian conventions & privacy (15) ──────────────────────────────
  const personal: string[] = [];
  const pd = (re: RegExp, label: string) => { const m = doc.lines.find(l => re.test(l)); if (m) personal.push(`${label}: “${quote(m, 90)}”`); };
  pd(/\b(date of birth|d\.?o\.?b\.?|born (on|in)\b)|\bage\s*:?\s*\d{2}\b/i, 'Date of birth / age');
  pd(/\bgender\s*:|\bsex\s*:\s*(male|female)/i, 'Gender');
  pd(/\bmarital status\b|\b(married|divorced|widowed)\b/i, 'Marital status');
  pd(/\breligion\s*:/i, 'Religion');
  pd(/\bnationality\s*:/i, 'Nationality');
  pd(/\b(height|weight)\s*:\s*\d/i, 'Physical details');
  if (doc.photoSignals > 0) personal.push(doc.lines.some(l => /^\s*(photo|photograph|\[photo\])\s*$/i.test(l)) ? 'Photo: a photo placeholder or label' : 'Photo: a photo-sized image on page 1 (ignore if it is a logo)');
  add({
    id: 'personal-details', category: 'conventions', title: 'No personal details that invite bias', weight: 6, critical: personal.length >= 2,
    earned: Math.max(0, 6 - personal.length * 2),
    measured: personal.length ? `${personal.length} found` : 'None found',
    target: 'No date of birth, age, gender, marital status, religion, nationality or photo',
    why: 'Australian guidance says these aren\'t needed on a resume, and age, sex and marital status are protected attributes under Commonwealth anti-discrimination law. Including them invites conscious or unconscious bias.',
    source: SRC.ahrc,
    evidence: personal,
    fix: 'Delete them. Keep name, phone, email, suburb/city, LinkedIn and GitHub. State work rights instead of nationality.',
  });

  const ids: string[] = [];
  const idc = (re: RegExp, label: string) => { if (re.test(text)) ids.push(label); };
  idc(/\b(tfn|tax file number)\b/i, 'Tax file number');
  idc(/\bmedicare\b[^\n]{0,20}\d{4}/i, 'Medicare number');
  idc(/\bpassport\s*(no\.?|number|#)/i, 'Passport number');
  idc(/\bdriver'?s?\s*licen[cs]e\s*(no\.?|number|#)/i, 'Driver licence number');
  add({
    id: 'sensitive-ids', category: 'conventions', title: 'No identity numbers', weight: 3, critical: ids.length > 0,
    earned: ids.length ? 0 : 3,
    measured: ids.length ? ids.join(', ') : 'None found',
    target: 'No TFN, Medicare, passport or licence numbers',
    why: 'Fake job ads are a known way to harvest identity details. The ATO advises giving your TFN to an employer only after you start the job.',
    source: SRC.ato,
    evidence: ids,
    fix: 'Remove every identity number. Employers ask for them during onboarding, not when you apply.',
  });

  const street = doc.lines.find(l => /\bhome address\b/i.test(l) || /\b\d{1,5}[a-z]?\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)*\s+(street|st|road|rd|avenue|ave|drive|dr|court|ct|place|pl|lane|ln|crescent|cres|parade|pde|terrace|tce|boulevard|blvd|way|close|highway|hwy)\b/i.test(l));
  add({
    id: 'address', category: 'conventions', title: 'Suburb only, no street address', weight: 1, critical: false,
    earned: street ? 0 : 1,
    measured: street ? 'Street address found' : 'No street address',
    target: 'Suburb or city and state only',
    why: 'Employers only need to know you are local; a full home address adds privacy risk and nothing else.',
    source: SRC.ahrc,
    evidence: street ? [`“${quote(street, 90)}”`] : [],
    fix: 'Replace it with your suburb and state, e.g. “Sunnybank, QLD”.',
  });

  const us: string[] = [];
  for (const [re, au] of US_TO_AU) {
    const m = text.match(re);
    if (m) us.push(`${[...new Set(m.map(x => x.toLowerCase()))].join(', ')} → ${au}`);
  }
  add({
    id: 'au-spelling', category: 'conventions', title: 'Australian English spelling', weight: 3, critical: false,
    earned: us.length === 0 ? 3 : us.length <= 2 ? 1.5 : 0,
    measured: us.length ? `${us.length} US spelling${us.length > 1 ? 's' : ''}` : 'None found',
    target: 'Australian spelling throughout (analyse, optimise, colour, centre)',
    why: 'Australian employers and careers services expect Australian English; default spell-checkers are often set to US English, so US spellings signal a resume that wasn\'t adapted for the local market.',
    source: SRC.adelaide,
    evidence: us,
    fix: 'Set your word processor\'s language to English (Australia) and fix each word listed.',
  });

  const outdated: string[] = [];
  const obj = doc.headings.find(h => h.name === 'objective');
  if (obj) outdated.push(`“${obj.label}” heading — use a 2–3 line summary targeted to the role`);
  if (/references (are )?available (up)?on request/i.test(text)) outdated.push('“References available on request”');
  const refLines = doc.sections.references ?? [];
  if (refLines.some(l => /\b0\d{3}\s?\d{3}\s?\d{3}\b|\+61|@/.test(l))) outdated.push('Referee phone numbers or emails listed');
  add({
    id: 'outdated', category: 'conventions', title: 'Modern structure', weight: 2, critical: false,
    earned: Math.max(0, 2 - outdated.length),
    measured: outdated.length ? `${outdated.length} found` : 'None found',
    target: 'A targeted summary instead of an objective; no referee contact details',
    why: 'A short summary of what you offer does more in the first seconds than a generic objective about what you want. Referees\' contact details are their personal information — share them when an employer asks.',
    source: SRC.seekSum,
    evidence: outdated,
    fix: 'Replace the objective with 2–3 lines: role you target, strongest skills, one quantified achievement. Remove referee details.',
  });

  // ── C. Impact & evidence (35) ─────────────────────────────────────────────
  const quant = bullets.filter(b => b.quantified);
  const qPct = pct(quant.length, nb);
  add({
    id: 'quantified', category: 'impact', title: 'Achievements backed by numbers', weight: 12, critical: false,
    earned: nb === 0 ? 0 : 12 * clamp01(qPct / 50),
    measured: nb ? `${quant.length} of ${nb} bullets (${qPct}%) include a number` : 'No experience or project bullets found',
    target: 'At least 50% of bullets show a number: users, %, time saved, $, volume',
    why: 'Numbers turn a claim into evidence a recruiter can compare. SEEK lists failing to quantify achievements as a common resume mistake.',
    source: SRC.seekCv,
    evidence: bullets.filter(b => !b.quantified).slice(0, 4).map(b => `No number: “${quote(b.text)}”`),
    fix: 'For each bullet ask “how many, how much, how fast?”: users served, % faster, hours saved, tests written, team size. Estimates with “~” are fine if honest.',
  });

  const verbs = bullets.filter(b => b.actionVerb);
  const vPct = pct(verbs.length, nb);
  add({
    id: 'action-verbs', category: 'impact', title: 'Bullets start with an action verb', weight: 7, critical: false,
    earned: nb === 0 ? 0 : 7 * clamp01(vPct / 80),
    measured: nb ? `${verbs.length} of ${nb} bullets (${vPct}%)` : 'No bullets found',
    target: 'At least 80% start with a strong past-tense verb (built, led, cut, automated)',
    why: 'Recruiters scan the first words of each bullet. An action verb says what you did; “responsible for” only says what you were supposed to do.',
    source: SRC.seekVerb,
    evidence: bullets.filter(b => !b.actionVerb).slice(0, 4).map(b => `“${quote(b.text, 90)}”`),
    fix: 'Rewrite each flagged bullet to open with what you did: Built, Automated, Reduced, Led, Migrated, Designed.',
  });

  const weak = bullets.filter(b => b.weakPhrase);
  const summaryFiller = FILLER.filter(([re]) => re.test(sectionText(doc, ['summary', 'objective']))).map(([, l]) => l);
  const weakCount = weak.length + summaryFiller.length;
  add({
    id: 'weak-language', category: 'impact', title: 'No vague or filler phrases', weight: 5, critical: false,
    earned: Math.max(0, 5 - weakCount * 1.25),
    measured: weakCount ? `${weakCount} found` : 'None found',
    target: 'No duty phrases (“responsible for”, “worked on”) or clichés (“hardworking”, “passionate”)',
    why: 'Duty phrases and self-descriptions can\'t be verified, take space and appear in thousands of resumes. Recruiters skip them.',
    source: SRC.seekCut,
    evidence: [
      ...weak.slice(0, 4).map(b => `“${b.weakPhrase}” in “${quote(b.text, 80)}”`),
      ...summaryFiller.slice(0, 2).map(f => `“${f}” in summary`),
    ],
    fix: 'Replace each with a concrete action and result, or delete it. Show you are hardworking with what you delivered.',
  });

  const goodLen = bullets.filter(b => b.words >= 6 && b.words <= 32);
  const lPct = pct(goodLen.length, nb);
  add({
    id: 'bullet-length', category: 'impact', title: 'Scannable bullet length', weight: 3, critical: false,
    earned: nb === 0 ? 0 : 3 * clamp01(lPct / 80),
    measured: nb ? `${goodLen.length} of ${nb} bullets (${lPct}%) are 6–32 words` : 'No bullets found',
    target: 'At least 80% of bullets between 6 and 32 words',
    why: 'In a 7-second skim, bullets of one line read fastest; very short ones carry no evidence, very long ones get skipped.',
    source: SRC.ladders,
    evidence: bullets.filter(b => b.words < 6 || b.words > 32).slice(0, 4).map(b => `${b.words} words: “${quote(b.text, 90)}”`),
    fix: 'Split long bullets into one achievement each; expand very short ones with how and the result.',
  });

  const skillsSectionText = sectionText(doc, ['skills', 'certifications']);
  const listed = [...findSkills(skillsSectionText)];
  const evidenceText = sectionText(doc, ['experience', 'projects', 'volunteering', 'summary']);
  const evidencedSet = findSkills(evidenceText);
  const evidenced = listed.filter(s => evidencedSet.has(s));
  const unevidenced = listed.filter(s => !evidencedSet.has(s));
  const ePct = pct(evidenced.length, listed.length);
  add({
    id: 'skills-evidence', category: 'impact', title: 'Listed skills are backed by experience', weight: 8, critical: false,
    earned: listed.length === 0 ? 0 : 8 * clamp01(ePct / 60),
    measured: listed.length ? `${evidenced.length} of ${listed.length} listed skills (${ePct}%) appear in your experience or projects` : 'No recognised technical skills listed',
    target: 'At least 60% of listed skills used in a bullet or project',
    why: 'A long skills list with no proof reads as keyword stuffing. SEEK advises using keywords in context, and interviewers ask about anything you list.',
    source: SRC.seekAts,
    evidence: unevidenced.length ? [`Listed but never shown in use: ${unevidenced.slice(0, 12).join(', ')}${unevidenced.length > 12 ? ` (+${unevidenced.length - 12} more)` : ''}`] : [],
    fix: 'For your most important skills, add a bullet or project line showing them in use; remove skills you couldn\'t discuss in an interview.',
  });

  // ── D. Completeness & work rights (15) ────────────────────────────────────
  const email = /[\w.+-]+@[\w-]+(\.[\w-]+)+/.test(header || text);
  const phone = /(\+?61\s?4|\b04)\d{2}\s?\d{3}\s?\d{3}\b|\(0[2378]\)\s?\d{4}\s?\d{4}|\b0[2378]\s?\d{4}\s?\d{4}\b/.test(header || text);
  add({
    id: 'contact', category: 'completeness', title: 'Email and Australian phone', weight: 3, critical: false,
    earned: (email ? 1.5 : 0) + (phone ? 1.5 : 0),
    measured: [email ? 'email ✓' : 'no email', phone ? 'AU phone ✓' : 'no AU phone number'].join(', '),
    target: 'Email and an Australian phone number at the top',
    why: 'Recruiters phone shortlisted candidates; an Australian number also signals you are already here.',
    source: SRC.seekCv,
    evidence: [],
    fix: 'Add a professional email and an Australian mobile (04xx xxx xxx) in the header.',
  });

  add({
    id: 'linkedin', category: 'completeness', title: 'LinkedIn profile', weight: 2, critical: false,
    earned: doc.links.linkedin ? 2 : 0,
    measured: doc.links.linkedin ?? 'Not found',
    target: 'A linkedin.com/in/ URL in the header',
    why: 'Recruiters cross-check candidates on LinkedIn, and many contact shortlisted people there.',
    source: SRC.seekCv,
    evidence: [],
    fix: 'Add your linkedin.com/in/your-name URL and make sure the profile matches your resume.',
  });

  const code = doc.links.github ?? doc.links.portfolio;
  add({
    id: 'github-portfolio', category: 'completeness', title: 'GitHub or portfolio link', weight: 4, critical: false,
    earned: code ? 4 : 0,
    measured: [doc.links.github, doc.links.portfolio].filter(Boolean).join(', ') || 'Not found',
    target: 'A link to code or work samples',
    why: 'For tech roles a link lets the reviewer verify your skills in minutes — the strongest evidence a graduate can offer.',
    source: SRC.seekCv,
    evidence: [],
    fix: 'Add github.com/your-name with 2–3 pinned projects that have READMEs, or a portfolio site.',
  });

  const rights = doc.lines.find(l => /\b(full|unrestricted|unlimited)\s+(working|work)\s+rights\b|\bwork(ing)? rights\b|\bpermanent resident\b|\baustralian citizen(ship)?\b|\b(subclass\s*)?(485|482|500|189|190|491|186|494)\s*(visa)?\b.*\bvisa\b|\bvisa\b.*\b(485|482|500|189|190|491)\b|\btemporary graduate visa\b|\bright to work\b/i.test(l));
  add({
    id: 'work-rights', category: 'completeness', title: 'Work rights stated', weight: 3, critical: false,
    earned: rights ? 3 : 0,
    measured: rights ? 'Stated' : 'Not stated',
    target: 'One line in the header, e.g. “Full work rights (subclass 485, to 2028)”',
    why: 'Employers screen for work rights early and many misunderstand graduate visas — Grattan found international graduates are often passed over for this reason. Stating it removes the doubt.',
    source: SRC.grattan,
    evidence: rights ? [`“${quote(rights, 100)}”`] : [],
    fix: 'Add your status to the header: “Australian citizen”, “Permanent resident”, or “Full work rights — Temporary Graduate visa (485) until MM/YYYY”.',
  });

  const hasWork = (doc.sections.experience?.length ?? 0) > 0 || (doc.sections.projects?.length ?? 0) > 0;
  const hasEdu = (doc.sections.education?.length ?? 0) > 0;
  const hasSkills = (doc.sections.skills?.length ?? 0) > 0;
  const missingSections = [!hasWork && 'Experience or Projects', !hasEdu && 'Education', !hasSkills && 'Skills'].filter(Boolean) as string[];
  add({
    id: 'sections', category: 'completeness', title: 'Core sections present', weight: 3, critical: false,
    earned: 3 - missingSections.length,
    measured: missingSections.length ? `Missing: ${missingSections.join(', ')}` : 'Experience/Projects, Education and Skills found',
    target: 'Experience or Projects, Education, Skills — with clear headings',
    why: 'ATS parsers and recruiters look for standard headings to find each part of your history; non-standard headings can be misfiled.',
    source: SRC.seekAts,
    evidence: [],
    fix: 'Use plain headings: Summary, Experience, Projects, Education, Skills.',
  });

  // ── E. Match to AU job ads (25) ───────────────────────────────────────────
  const have = findSkills(text);
  const shown = findSkills(evidenceText + '\n' + sectionText(doc, ['header']));
  // Full credit when the skill is shown in use; half when it is only listed.
  const credit = (skill: string) => (shown.has(skill) ? 1 : have.has(skill) ? 0.5 : 0);
  const matched = demand.skills.map(d => ({
    ...d,
    have: have.has(d.skill),
    status: (shown.has(d.skill) ? 'shown' : have.has(d.skill) ? 'listed' : 'missing') as 'shown' | 'listed' | 'missing',
  }));
  const totalShare = matched.reduce((n, m) => n + m.share, 0);
  const haveShare = matched.reduce((n, m) => n + m.share * credit(m.skill), 0);
  const coverage = totalShare === 0 ? 0 : haveShare / totalShare;
  const listedOnly = matched.filter(m => m.have && !shown.has(m.skill)).map(m => m.skill);
  const missingTop = matched.filter(m => !m.have).slice(0, 5);
  add({
    id: 'market-match', category: 'market', title: `Skills employers ask for — ${role.label}`, weight: 25, critical: false,
    earned: 25 * clamp01(coverage / MARKET_TARGET_COVERAGE),
    measured: `${matched.filter(m => m.have).length} of ${matched.length} top skills; ${Math.round(coverage * 100)}% of demand covered`,
    target: 'Cover at least 70% of demand, weighted by how often ads ask (a skill only listed, never shown in use, counts half)',
    why: demand.source === 'live'
      ? `ATS ranking and recruiter searches match the skills in the ad. Measured from ${demand.sampleSize} ${role.label} ads posted in Australia in the last ${demand.windowDays} days.`
      : `ATS ranking and recruiter searches match the skills in the ad. There aren't yet enough recent ${role.label} ads in our database, so this uses Gradland's baseline skills list for the role.`,
    source: SRC.seekAts,
    evidence: [
      ...missingTop.map(m => demand.source === 'live'
        ? `${m.skill} — in ${Math.round(m.share * 100)}% of ads, not on your resume`
        : `${m.skill} — a core ${role.label} skill, not on your resume`),
      ...(listedOnly.length ? [`Listed but not shown in use (half credit): ${listedOnly.join(', ')}`] : []),
    ],
    fix: 'Add the missing skills you genuinely have, shown in a bullet or project. If you lack a top one, a small project using it is the fastest proof.',
  });

  // ── Totals ────────────────────────────────────────────────────────────────
  // A recruiter won't shortlist an applicant who shows almost none of the role's
  // skills, however tidy the format — so the total is capped and the cap is shown.
  const relevanceCapped = coverage < RELEVANCE_MIN_COVERAGE && C.reduce((n, c) => n + c.earned, 0) > RELEVANCE_CAP;
  const rawScore = C.reduce((n, c) => n + c.earned, 0);
  const score = Math.round(relevanceCapped ? RELEVANCE_CAP : rawScore);
  const cats = (Object.keys(CATEGORY_LABELS) as CategoryId[]).map(id => ({
    id, label: CATEGORY_LABELS[id],
    earned: round1(C.filter(c => c.category === id).reduce((n, c) => n + c.earned, 0)),
    weight: C.filter(c => c.category === id).reduce((n, c) => n + c.weight, 0),
  }));

  let running = relevanceCapped ? RELEVANCE_CAP : rawScore;
  const plan = C.filter(c => c.weight - c.earned >= 0.5)
    .map(c => ({ id: c.id, title: c.title, gain: round1(c.weight - c.earned) }))
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 5)
    .map(p => { running = Math.min(100, running + p.gain); return { ...p, scoreAfter: Math.round(running) }; });

  const criticalFail = C.some(c => c.critical && c.status !== 'pass');
  const label = LABEL_BANDS.find(b => score >= b.min)!.label;
  const readiness = READINESS_BANDS.find((b, i) => score >= b.min && (i > 0 || !criticalFail))!.label;

  return {
    version: RUBRIC_VERSION,
    role: { id: role.id, label: role.label },
    level,
    score,
    rawScore: Math.round(rawScore),
    cap: relevanceCapped ? { at: RELEVANCE_CAP, reason: `Your resume shows ${Math.round(coverage * 100)}% of the skills ${role.label} ads ask for (under 15%). Formatting points can't make up for missing role skills, so the score is capped at ${RELEVANCE_CAP} until the market-match gap closes.` } : null,
    label,
    readiness,
    categories: cats,
    criteria: C,
    plan,
    bullets,
    skills: { listed, evidenced, unevidenced, demand, matched },
    stats: { pages: doc.pages, words: doc.words, bullets: nb, quantifiedPct: qPct, actionVerbPct: vPct },
  };
}

/** Rank-weighted baseline demand when there are too few live ads (top skill 1.0 → last ~0.45). */
export function baselineDemand(role: RoleDef): MarketDemand {
  const n = role.baseline.length;
  return {
    source: 'baseline', sampleSize: 0, windowDays: 0,
    skills: role.baseline.map((skill, i) => ({ skill, share: Math.round((1 - (i / n) * 0.6) * 100) / 100 })),
  };
}
