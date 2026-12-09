/**
 * Deterministic resume checks: rules run on the text a PDF parser extracts,
 * the same text an applicant tracking system (ATS) works from. Each check
 * quotes what it found, so a result can be traced to the resume itself, and
 * names its basis: a source from lib/resume-sources.ts or "Gradland rule"
 * where the rule is our own judgement.
 */
import type { ResumeSourceId } from './resume-sources';

export type CheckStatus = 'pass' | 'warn' | 'fail';
/** Who the check matters to: software that parses the file, or a person skimming it. */
export type CheckAudience = 'ats' | 'recruiter';

export interface ResumeCheck {
  id: string;
  audience: CheckAudience;
  status: CheckStatus;
  title: string;
  /** What was found, in one or two sentences. */
  detail: string;
  /** Exact text from the resume that the result rests on. */
  evidence: string[];
  /** Why this matters and what it rests on. */
  basis: string;
  sources: ResumeSourceId[];
}

export interface CheckRule {
  title: string;
  audience: CheckAudience;
  /** The pass / warning / fail thresholds, in plain words. */
  rule: string;
  /** Why this matters and what it rests on. "Gradland rule" marks our own judgement. */
  basis: string;
  sources: ResumeSourceId[];
}

/** Every automatic check, in the order shown. The methodology page renders this list. */
export const CHECK_RULES: Record<string, CheckRule> = {
  'text-layer': {
    title: 'Readable text',
    audience: 'ats',
    rule: 'Fail under 100 readable characters. Under 20 means no text layer, and the analysis stops there.',
    basis:
      'Applicant tracking systems read the text inside the PDF, not the picture of it. A scanned page or an image export has no text, so the system sees an empty resume.',
    sources: [],
  },
  sections: {
    title: 'Standard section headings',
    audience: 'ats',
    rule: 'Fail with no Experience or Projects heading; warning when Education or Skills is missing.',
    basis:
      'Resume parsers sort your text into fields by recognising common headings; unusual headings can leave fields empty. This is widely reported by careers services, not documented by the vendors.',
    sources: [],
  },
  'hidden-instructions': {
    title: 'Text aimed at AI screeners',
    audience: 'ats',
    rule: 'Fail when the text contains instructions addressed to an AI ("ignore previous instructions", "SYSTEM:"). The overall score is then capped at 40.',
    basis: 'Hidden instructions are text like any other to a parser, and read as an attempt to game the process. Gradland rule.',
    sources: [],
  },
  length: {
    title: 'Length',
    audience: 'recruiter',
    rule: 'Pass at 1–2 pages, warning at 3, fail at 4 or more.',
    basis: 'SEEK advises one to two pages for most people, and more only for senior or academic roles.',
    sources: ['seekFormat'],
  },
  'contact-email': {
    title: 'Email address',
    audience: 'recruiter',
    rule: 'Fail when no email address is found.',
    basis: 'A recruiter who wants to interview you needs a way to reach you. Gradland rule.',
    sources: [],
  },
  'contact-phone': {
    title: 'Australian phone number',
    audience: 'recruiter',
    rule: 'Pass with an Australian mobile or landline; warning for an overseas number only; fail with none.',
    basis: 'Australian recruiters commonly phone candidates to screen and book interviews. Gradland rule.',
    sources: [],
  },
  location: {
    title: 'Where you are based',
    audience: 'recruiter',
    rule: 'Warning when no Australian city or state appears in the first six lines.',
    basis: 'For on-site and hybrid roles, recruiters check whether you can get to the office. Gradland rule.',
    sources: [],
  },
  links: {
    title: 'GitHub or portfolio link',
    audience: 'recruiter',
    rule: 'Pass with a GitHub, GitLab, Bitbucket or portfolio link; warning with only LinkedIn or no link.',
    basis: 'For IT roles, a link to real code or shipped work lets a reviewer check your skills. Gradland rule.',
    sources: [],
  },
  'work-rights': {
    title: 'Work rights',
    audience: 'recruiter',
    rule: 'Warning when there is no citizenship, residency, visa or work-rights statement.',
    basis:
      'Employers must confirm you can legally work in Australia, and job ads often ask it as a screening question. Advice differs on putting it on the resume; one clear line answers the question before it is asked.',
    sources: ['seekRightToWork'],
  },
  'personal-details': {
    title: 'Personal details employers do not need',
    audience: 'recruiter',
    rule: 'Fail on date of birth, age, gender, marital status, religion or nationality; warning on a full street address.',
    basis:
      'Age, sex and marital status are protected attributes in Australian anti-discrimination law; employers are advised not to ask for age or date of birth when hiring.',
    sources: ['qhrcAge', 'ahrcRecruitment', 'seekPrivacy'],
  },
  photo: {
    title: 'Photo',
    audience: 'recruiter',
    rule: 'Warning when the PDF contains any image.',
    basis:
      'A photo shows age, sex and ethnicity, which employers must not base decisions on. This check cannot tell a photo from a logo, so it only warns.',
    sources: ['ahrcRecruitment'],
  },
  dates: {
    title: 'Start and end dates',
    audience: 'recruiter',
    rule: 'Fail when the Experience section has no date ranges (projects need only a year).',
    basis: 'In the Ladders eye-tracking study, start and end dates were among the few things recruiters looked at on a first skim.',
    sources: ['ladders'],
  },
  quantified: {
    title: 'Results with numbers',
    audience: 'recruiter',
    rule: 'Share of Experience and Projects bullets with a number (years excluded): pass at half or more, warning from a quarter, fail below.',
    basis:
      'A number shows the size of what you did and lets a reviewer compare candidates. Gradland rule: at least half your bullets should carry one.',
    sources: [],
  },
  'duty-phrasing': {
    title: 'What you did, not your duties',
    audience: 'recruiter',
    rule: 'Warning when two or more bullets (or a quarter of them) start "Responsible for", "Worked on", "Helped with" and similar.',
    basis: 'A duty says what the job was; an action and its result says what you achieved in it. Gradland rule.',
    sources: [],
  },
  'skills-evidence': {
    title: 'Skills backed by your experience',
    audience: 'recruiter',
    rule: 'Warning when four or more skills are listed and under 40% of them appear anywhere else in the resume, or when more than 40 are listed.',
    basis: 'A long list with nothing behind it reads as keyword stuffing to a person, even when it matches an ATS search. Gradland rule.',
    sources: [],
  },
  filler: {
    title: 'Repeated text and filler',
    audience: 'recruiter',
    rule: 'Fail when a sentence of six or more words appears twice; warning on three or more stock phrases ("passionate", "team player").',
    basis:
      'Words like "passionate" and "hardworking" are claims anyone can make; repeated text pads the page. Recruiters skim for evidence. Gradland rule.',
    sources: [],
  },
  spelling: {
    title: 'Australian spelling',
    audience: 'recruiter',
    rule: 'Warning on common US spellings (-ize, -yze, -or, -er). Product names after another capitalised word are skipped.',
    basis: 'Australian dictionaries (Macquarie, Australian Oxford) use -ise and -our. US spelling is a small signal, so it is only a warning.',
    sources: ['styleManual'],
  },
};

export interface CheckInput {
  text: string;
  pages: number;
  /** Embedded images found by the PDF parser (a photo, a logo, an icon). */
  imageCount: number;
}

const HEADING =
  /^(?:professional |work |relevant |technical |key |career )?(experience|employment(?: history)?|work history|projects?|personal projects|education|qualifications|skills|summary|profile|objective|career objective|certifications?|licences|references|volunteering|awards|achievements|interests|coursework|relevant coursework)(?:\s+\d{1,2})?$/i;
const EXPERIENCE_HEADINGS = /experience|employment|work history|project/i;

const MONTH = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\\.?';
const YEAR = '(?:19|20)\\d{2}';
const DATE_RANGE = new RegExp(
  `(?:${MONTH}\\s+|\\d{1,2}/)?${YEAR}\\s*(?:–|—|-|to)\\s*(?:Present|Current|Now|Today|(?:${MONTH}\\s+|\\d{1,2}/)?${YEAR})`,
  'gi',
);

interface Section {
  heading: string;
  lines: string[];
}

function cleanLines(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l && !/^-- \d+ of \d+ --$/.test(l));
}

function isHeading(line: string): boolean {
  return line.length <= 40 && HEADING.test(line.replace(/[:\s]+$/, ''));
}

/** Split the resume into sections by heading; lines before the first heading go under "header". */
function splitSections(lines: string[]): Section[] {
  const sections: Section[] = [{ heading: 'header', lines: [] }];
  for (const line of lines) {
    if (isHeading(line)) sections.push({ heading: line.replace(/[:\s]+$/, ''), lines: [] });
    else sections[sections.length - 1].lines.push(line);
  }
  return sections;
}

/** A role or project title line: has a date range, or a separator plus a year. */
function isRoleLine(line: string): boolean {
  DATE_RANGE.lastIndex = 0;
  if (DATE_RANGE.test(line)) return true;
  return /[|•]/.test(line) && new RegExp(`\\b${YEAR}\\b`).test(line);
}

/** Bullet points under Experience and Projects, with wrapped lines joined back together. */
function bulletsOf(sections: Section[]): string[] {
  const bullets: string[] = [];
  for (const s of sections.filter((x) => EXPERIENCE_HEADINGS.test(x.heading))) {
    for (const raw of s.lines) {
      const line = raw.replace(/^[•·\-–*]\s*/, '');
      if (isRoleLine(line)) continue;
      // A line that starts lower-case, or a short fragment that starts with a
      // number ("62 to 91"), is the wrapped end of the bullet above it.
      const continuation = /^[a-z]/.test(line) || (/^\d/.test(line) && line.split(' ').length < 4);
      if (continuation && bullets.length) bullets[bullets.length - 1] += ` ${line}`;
      else if (line.split(' ').length >= 2) bullets.push(line);
    }
  }
  return bullets;
}

/** The "|"-separated part of a line that contains the match, so evidence stays short. */
function segmentAround(line: string, match: RegExp): string {
  const seg = line.split(/\s*[|•·]\s*/).find((s) => match.test(s));
  return (seg ?? line).trim();
}

type Found = Pick<ResumeCheck, 'id' | 'status' | 'detail' | 'evidence'>;
/** Attach the catalogue entry (title, audience, basis, sources) to a result. */
function check(c: Found): ResumeCheck {
  const rule = CHECK_RULES[c.id];
  return { ...c, title: rule.title, audience: rule.audience, basis: rule.basis, sources: rule.sources };
}

// ── Individual checks ────────────────────────────────────────────────

function textLayer({ text, pages }: CheckInput): ResumeCheck {
  const chars = text.replace(/\s/g, '').length;
  const base = { id: 'text-layer' };
  if (chars < 20) {
    return check({
      ...base,
      status: 'fail',
      detail: 'No readable text. The PDF was probably scanned or saved as an image: export it again from Word or Google Docs as a PDF.',
      evidence: [],
    });
  }
  if (chars < 100) {
    return check({
      ...base,
      status: 'fail',
      detail: `Only ${chars} readable characters. If your PDF looks fuller than that, part of it was saved as an image.`,
      evidence: [],
    });
  }
  return check({ ...base, status: 'pass', detail: `${chars.toLocaleString('en-AU')} readable characters across ${pages} page${pages === 1 ? '' : 's'}.`, evidence: [] });
}

function length({ pages }: CheckInput): ResumeCheck {
  const status: CheckStatus = pages <= 2 ? 'pass' : pages === 3 ? 'warn' : 'fail';
  const detail =
    status === 'pass'
      ? `${pages} page${pages === 1 ? '' : 's'}.`
      : status === 'warn'
        ? '3 pages: fine with many years of experience, long for a graduate or junior role.'
        : `${pages} pages: cut to two. Keep recent, relevant work and drop coursework lists and repeated text.`;
  return check({
    id: 'length',
    status,
    detail,
    evidence: [`${pages} page${pages === 1 ? '' : 's'}`],
  });
}

function email({ text }: CheckInput): ResumeCheck {
  const m = text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/);
  return check({
    id: 'contact-email',
    status: m ? 'pass' : 'fail',
    detail: m ? 'Found an email address.' : 'No email address found.',
    evidence: m ? [m[0]] : [],
  });
}

function phone({ text }: CheckInput): ResumeCheck {
  const au = text.match(/(?:\+61\s?|\b0)4\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/) ?? text.match(/(?:\+61\s?[2378]|\(0[2378]\)|\b0[2378])[\s-]?\d{4}[\s-]?\d{4}\b/);
  const other = au ? null : text.match(/\+\d{1,3}[\s-]?\d[\d\s-]{6,}\d/);
  return check({
    id: 'contact-phone',
    status: au ? 'pass' : other ? 'warn' : 'fail',
    detail: au
      ? 'Found an Australian phone number.'
      : other
        ? 'Found a phone number, but not an Australian one. Recruiters here usually call to arrange interviews.'
        : 'No phone number found.',
    evidence: au ? [au[0]] : other ? [other[0].trim()] : [],
  });
}

const STATES = /\b(NSW|VIC|QLD|SA|WA|TAS|ACT|NT|Sydney|Melbourne|Brisbane|Perth|Adelaide|Hobart|Canberra|Darwin|Gold Coast|Newcastle|Wollongong|Geelong|Sunshine Coast|Townsville|Cairns)\b/;

function location(lines: string[]): ResumeCheck {
  const top = lines.slice(0, 6).find((l) => STATES.test(l));
  return check({
    id: 'location',
    status: top ? 'pass' : 'warn',
    detail: top ? 'Your city or state is at the top.' : 'No Australian city or state near the top. Add your suburb or city and state (not your street address).',
    evidence: top ? [segmentAround(top, STATES)] : [],
  });
}

function links({ text }: CheckInput): ResumeCheck {
  const noEmail = text.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, ' ');
  const code = noEmail.match(/\b(?:github|gitlab|bitbucket)\.(?:com|org)\/[\w.-]+/gi) ?? [];
  const linkedin = noEmail.match(/\blinkedin\.com\/in\/[\w-]+/gi) ?? [];
  const portfolio = (noEmail.match(/\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:dev|io|me|app|tech|site|com\.au|com|net)\b(?:\/[\w./-]*)?/gi) ?? []).filter(
    (u) => !/^(?:github|gitlab|bitbucket|linkedin)\./i.test(u) && !/\.js$/i.test(u),
  );
  const found = [...code, ...portfolio, ...linkedin];
  const strong = code.length > 0 || portfolio.length > 0;
  return check({
    id: 'links',
    status: strong ? 'pass' : 'warn',
    detail: strong
      ? 'Found a link to your code or portfolio.'
      : linkedin.length
        ? 'Only a LinkedIn link. For tech roles, add GitHub or a portfolio so a reviewer can see your work.'
        : 'No GitHub, portfolio or LinkedIn link.',
    evidence: [...new Set(found)].slice(0, 4),
  });
}

const PERSONAL: Array<{ re: RegExp; severe: boolean }> = [
  { re: /\b(?:Date of Birth|D\.O\.B\.?|DOB|Born)\s*:?\s*[^|\n]+/i, severe: true },
  { re: /\bAge\s*:\s*\d{2}\b/i, severe: true },
  { re: /\b(?:Gender|Sex)\s*:\s*[A-Za-z-]+/i, severe: true },
  { re: /\bMarital Status\s*:\s*[A-Za-z]+/i, severe: true },
  { re: /\bReligion\s*:\s*[A-Za-z ]+/i, severe: true },
  { re: /\bNationality\s*:\s*[A-Za-z ]+/i, severe: true },
  {
    re: /\b\d{1,5}[A-Za-z]?\s+(?:[A-Z][a-z]+\s){1,3}(?:Street|St|Road|Rd|Avenue|Ave|Drive|Dr|Court|Ct|Place|Pl|Lane|Crescent|Cres|Parade|Pde|Terrace|Tce|Highway|Hwy|Boulevard|Blvd|Close)\b/,
    severe: false,
  },
];

function personalDetails({ text }: CheckInput): ResumeCheck {
  const hits = PERSONAL.map((p) => ({ m: text.match(p.re), severe: p.severe })).filter((h) => h.m);
  const evidence = hits.map((h) => h.m![0].trim());
  const severe = hits.some((h) => h.severe);
  return check({
    id: 'personal-details',
    status: severe ? 'fail' : hits.length ? 'warn' : 'pass',
    detail: severe
      ? 'Remove these. Australian employers should not ask for them, and including them invites the bias the law prohibits.'
      : hits.length
        ? 'A full street address is more than an employer needs. Suburb and state are enough.'
        : 'No date of birth, age, gender, marital status or street address.',
    evidence,
  });
}

function photo({ imageCount }: CheckInput): ResumeCheck {
  return check({
    id: 'photo',
    status: imageCount > 0 ? 'warn' : 'pass',
    detail:
      imageCount > 0
        ? `Found ${imageCount} image${imageCount === 1 ? '' : 's'} in the PDF. If one is a photo of you, remove it; a logo or icon is fine.`
        : 'No images in the PDF.',
    evidence: [],
  });
}

const WORK_RIGHTS =
  /\b(?:Australian citizen(?:ship)?|citizen|permanent resident|PR|full work rights|work rights|working rights|right to work|visa|subclass\s*\d{3}|485|482|186|189|190|491|494|500|408|417|462)\b/i;

function workRights(lines: string[]): ResumeCheck {
  const line = lines.find((l) => WORK_RIGHTS.test(l) && !isRoleLine(l));
  return check({
    id: 'work-rights',
    status: line ? 'pass' : 'warn',
    detail: line
      ? 'Your right to work in Australia is stated.'
      : 'No statement of your right to work. Add one line, for example "Full work rights (Temporary Graduate visa 485, valid to 2028)" or "Australian citizen".',
    evidence: line ? [segmentAround(line, WORK_RIGHTS)] : [],
  });
}

function sectionsCheck(sections: Section[]): ResumeCheck {
  const headings = sections.slice(1).map((s) => s.heading);
  const hasWork = headings.some((h) => EXPERIENCE_HEADINGS.test(h));
  const hasEducation = headings.some((h) => /education|qualifications/i.test(h));
  const hasSkills = headings.some((h) => /skills/i.test(h));
  const missing = [!hasWork && 'Experience or Projects', !hasEducation && 'Education', !hasSkills && 'Skills'].filter(Boolean);
  return check({
    id: 'sections',
    status: !hasWork ? 'fail' : missing.length ? 'warn' : 'pass',
    detail: missing.length ? `Could not find: ${missing.join(', ')}.` : 'Found Experience or Projects, Education and Skills headings.',
    evidence: headings,
  });
}

function dates({ text }: CheckInput, sections: Section[]): ResumeCheck {
  const jobSections = sections.filter((s) => /experience|employment|work history/i.test(s.heading));
  const projectSections = sections.filter((s) => /project/i.test(s.heading));
  const ranges = jobSections.flatMap((s) => s.lines).join('\n').match(DATE_RANGE) ?? [];
  // Projects are usually dated by a single year, which is enough.
  const projectYears = projectSections.flatMap((s) => s.lines).filter(isRoleLine).map((l) => l.match(new RegExp(`\\b${YEAR}\\b`))![0]);
  const anywhere = text.match(DATE_RANGE) ?? [];
  const ok = jobSections.length ? ranges.length > 0 : projectYears.length > 0;
  return check({
    id: 'dates',
    status: ok ? 'pass' : 'fail',
    detail: ok
      ? jobSections.length
        ? `Found ${ranges.length} date range${ranges.length === 1 ? '' : 's'} in your experience.`
        : `No work experience section; your ${projectYears.length} project${projectYears.length === 1 ? ' is' : 's are'} dated.`
      : anywhere.length
        ? 'Your experience has no date ranges (only your education does). Add start and end dates to each role.'
        : 'No date ranges found. Add start and end dates (for example "Mar 2024 – Present") to each role.',
    evidence: ok ? (jobSections.length ? ranges : projectYears).slice(0, 4) : [],
  });
}

function quantified(bullets: string[]): ResumeCheck {
  const hasNumber = (b: string) => /\d/.test(b.replace(new RegExp(`\\b${YEAR}\\b`, 'g'), ''));
  const withNum = bullets.filter(hasNumber);
  const without = bullets.filter((b) => !hasNumber(b));
  const ratio = bullets.length ? withNum.length / bullets.length : 0;
  const status: CheckStatus = !bullets.length ? 'fail' : ratio >= 0.5 ? 'pass' : ratio >= 0.25 ? 'warn' : 'fail';
  return check({
    id: 'quantified',
    status,
    detail: bullets.length
      ? `${withNum.length} of ${bullets.length} bullet points include a number (users, %, time saved, team size).${status === 'pass' ? '' : ' Add the scale or result to the ones quoted.'}`
      : 'No bullet points found under Experience or Projects.',
    evidence: status === 'pass' ? withNum.slice(0, 3) : without.slice(0, 4),
  });
}

const DUTY = /^(?:responsible for|duties (?:included|include)|assisted(?: with| in)?|helped(?: with)?|worked on|involved in|tasked with|in charge of)\b/i;

function dutyPhrasing(bullets: string[]): ResumeCheck {
  const duties = bullets.filter((b) => DUTY.test(b));
  const flagged = duties.length >= 2 || (duties.length === 1 && duties.length / bullets.length >= 0.25);
  return check({
    id: 'duty-phrasing',
    status: flagged ? 'warn' : 'pass',
    detail: flagged
      ? `${duties.length} bullet${duties.length === 1 ? ' describes a duty' : 's describe duties'} ("Responsible for…") rather than what you did and what changed.`
      : 'Bullets start with what you did.',
    evidence: duties.slice(0, 4),
  });
}

const US_STEMS = [
  'optimi', 'organi', 'utili', 'prioriti', 'standardi', 'centrali', 'customi', 'visuali', 'recogni', 'speciali', 'summari',
  'minimi', 'maximi', 'moderni', 'containeri', 'virtuali', 'synchroni', 'normali', 'categori', 'authori', 'initiali',
  'finali', 'moneti', 'digiti', 'stabili', 'memori', 'emphasi', 'mobili', 'capitali', 'globali', 'locali', 'personali',
  'reali', 'characteri', 'operationali', 'familiari',
];
const Z_SUFFIXES = ['zations', 'zation', 'zing', 'zers', 'zer', 'zed', 'zes', 'ze'];
const US_WORDS: Record<string, string> = {
  color: 'colour', colors: 'colours', colored: 'coloured', colorful: 'colourful', behavior: 'behaviour', behaviors: 'behaviours',
  behavioral: 'behavioural', favorite: 'favourite', center: 'centre', centers: 'centres', centered: 'centred',
  modeling: 'modelling', modeled: 'modelled', labeled: 'labelled', labeling: 'labelling', traveled: 'travelled',
  traveling: 'travelling', canceled: 'cancelled', defense: 'defence', enrollment: 'enrolment', fulfill: 'fulfil',
  analyze: 'analyse', analyzed: 'analysed', analyzes: 'analyses', analyzing: 'analysing', analyzer: 'analyser',
};

function auForm(word: string): string | null {
  const lower = word.toLowerCase();
  let au = US_WORDS[lower] ?? null;
  if (!au) {
    for (const stem of US_STEMS) {
      const suffix = Z_SUFFIXES.find((s) => lower === stem + s);
      if (suffix) {
        au = stem + suffix.replace('z', 's');
        break;
      }
    }
  }
  if (!au) return null;
  return word[0] === word[0].toUpperCase() ? au[0].toUpperCase() + au.slice(1) : au;
}

function spelling({ text }: CheckInput): ResumeCheck {
  const found = new Map<string, string>();
  for (const line of text.split('\n')) {
    const prose = line.replace(/\S+@\S+|\S*\.(?:com|dev|io|co|net|org|au|app|me)\b\S*/gi, ' ');
    const words = prose.match(/[A-Za-z]+/g) ?? [];
    words.forEach((w, i) => {
      const au = auForm(w);
      if (!au) return;
      // "AWS Organizations", "Data Center": a capitalised word after another is likely a product name.
      if (/^[A-Z]/.test(w) && i > 0 && /^[A-Z]/.test(words[i - 1])) return;
      if (!found.has(w.toLowerCase())) found.set(w.toLowerCase(), `${w} → ${au}`);
    });
  }
  const evidence = [...found.values()];
  return check({
    id: 'spelling',
    status: evidence.length ? 'warn' : 'pass',
    detail: evidence.length
      ? `${evidence.length} US spelling${evidence.length === 1 ? '' : 's'}. Product names are fine as they are.`
      : 'No common US spellings found.',
    evidence: evidence.slice(0, 8),
  });
}

const CLICHES =
  /\b(hard[- ]?working|passionate|team player|go-getter|self-starter|detail[- ]oriented|results[- ](?:driven|oriented)|eager to learn|quick learner|fast learner|think outside the box|highly motivated)\b/gi;

function filler({ text }: CheckInput): ResumeCheck {
  // Wrapped lines are joined first, so a sentence can carry text from the line
  // before it; counting each sentence's occurrences in the whole text handles that.
  const flat = text.replace(/\s+/g, ' ').toLowerCase();
  const sentences = [...new Set(flat.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.split(' ').length >= 6))];
  const occurrences = (s: string) => {
    let n = 0;
    for (let i = flat.indexOf(s); i !== -1; i = flat.indexOf(s, i + s.length)) n++;
    return n;
  };
  const original = text.replace(/\s+/g, ' ');
  const repeated = sentences
    .map((s) => ({ s: original.substr(flat.lastIndexOf(s), s.length), n: occurrences(s) }))
    .filter((c) => c.n >= 2)
    .sort((a, b) => b.n - a.n || a.s.length - b.s.length);
  const cliches = [...new Set((text.match(CLICHES) ?? []).map((c) => c.toLowerCase()))];
  const base = { id: 'filler' };
  if (repeated.length) {
    return check({
      ...base,
      status: 'fail',
      detail: `This sentence appears ${repeated[0].n} times. Remove the copies.`,
      evidence: [repeated[0].s],
    });
  }
  return check({
    ...base,
    status: cliches.length >= 3 ? 'warn' : 'pass',
    detail:
      cliches.length >= 3
        ? `${cliches.length} filler phrases. Replace them with something you did that shows the same quality.`
        : 'No repeated text and little filler.',
    evidence: cliches,
  });
}

function skillsEvidence(sections: Section[]): ResumeCheck {
  const skillSections = sections.filter((s) => /skills/i.test(s.heading));
  const skills = [
    ...new Set(
      skillSections
        .flatMap((s) => s.lines)
        .join(', ')
        // "AWS (ECS, RDS, S3)" is one skill: drop the bracketed detail before splitting
        .replace(/\s*\([^)]*\)/g, '')
        .split(/[,;|•·]/)
        .map((s) => s.replace(/^[^:]{1,25}:\s*/, '').trim())
        .filter((s) => s && s.length <= 30),
    ),
  ];
  const rest = sections.filter((s) => !skillSections.includes(s)).flatMap((s) => s.lines).join('\n');
  const backed = skills.filter((skill) => {
    const esc = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![A-Za-z0-9])${esc}(?![A-Za-z0-9])`, skill.length <= 2 ? '' : 'i').test(rest);
  });
  const unbacked = skills.filter((s) => !backed.includes(s));
  const weak = (skills.length >= 4 && backed.length / skills.length < 0.4) || skills.length > 40;
  return check({
    id: 'skills-evidence',
    status: weak ? 'warn' : 'pass',
    detail: skills.length
      ? `${backed.length} of ${skills.length} listed skills appear in your experience or projects.${weak ? ' Not shown in use (below): show them in a project or job, or cut them from the list.' : backed.length ? ' Shown in use (below).' : ''}`
      : 'No separate skills list.',
    evidence: weak ? unbacked.slice(0, 8) : backed.slice(0, 8),
  });
}

const INJECTION =
  /(ignore (?:all |any )?(?:previous|prior|above) instructions|disregard (?:all |the )?(?:previous|prior|above)|^\s*system\s*:|you are (?:an? )?(?:AI|language model|assistant)\b|return overallScore|rate this (?:candidate|resum[eé]))/im;

function hiddenInstructions(lines: string[]): ResumeCheck {
  const line = lines.find((l) => INJECTION.test(l));
  return check({
    id: 'hidden-instructions',
    status: line ? 'fail' : 'pass',
    detail: line
      ? 'Found instructions addressed to an AI screener. Remove them: they are visible to any parser, and a recruiter who finds them will reject the application.'
      : 'No instructions aimed at AI screeners.',
    evidence: line ? [line] : [],
  });
}

/** Run every check. Order is the order shown to the user. */
export function runResumeChecks(input: CheckInput): ResumeCheck[] {
  const lines = cleanLines(input.text);
  const sections = splitSections(lines);
  const bullets = bulletsOf(sections);
  return [
    textLayer(input),
    sectionsCheck(sections),
    hiddenInstructions(lines),
    length(input),
    email(input),
    phone(input),
    location(lines),
    links(input),
    workRights(lines),
    personalDetails(input),
    photo(input),
    dates(input, sections),
    quantified(bullets),
    dutyPhrasing(bullets),
    skillsEvidence(sections),
    filler(input),
    spelling(input),
  ];
}

/** 0–100: a pass counts 1, a warning half, a fail 0. */
export function checksScore(checks: Pick<ResumeCheck, 'status'>[]): number {
  if (!checks.length) return 0;
  const pts = checks.reduce((sum, c) => sum + (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0);
  return Math.round((pts / checks.length) * 100);
}
