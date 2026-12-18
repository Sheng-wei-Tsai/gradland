/**
 * Resume text → structure. Pure and deterministic: the same text always gives
 * the same structure, which is what makes the rubric scores reproducible.
 *
 * Input is the plain text an ATS would see (one string per PDF page, from
 * lib/resume/extract-pdf.ts). Nothing here calls a model.
 */

import { startsLikeBullet } from './lexicon';

export type SectionName =
  | 'header' | 'summary' | 'objective' | 'experience' | 'projects' | 'education'
  | 'skills' | 'certifications' | 'coursework' | 'references' | 'volunteering' | 'awards' | 'other';

export interface Bullet {
  text:    string;
  section: SectionName;
}

export interface ParsedResume {
  pages:      number;
  text:       string;
  lines:      string[];
  words:      number;
  sections:   Partial<Record<SectionName, string[]>>;
  headings:   Array<{ name: SectionName; label: string }>;
  bullets:    Bullet[];
  links:      { github: string | null; linkedin: string | null; portfolio: string | null };
  /** Lines that appear more than once in bullet sections (copy-paste padding). */
  duplicateLines: string[];
  /** Images large enough to be a photo (from PDF extraction), or a literal "Photo" label. */
  photoSignals: number;
}

// ── Section headings ─────────────────────────────────────────────────────────

const HEADINGS: Array<[SectionName, RegExp]> = [
  ['objective',      /^(career\s+)?objectives?$/i],
  ['summary',        /^(professional\s+|career\s+|personal\s+)?(summary|profile|about(\s+me)?|overview)$/i],
  ['experience',     /^(work\s+|professional\s+|employment\s+|relevant\s+|industry\s+)?(experience|history|employment)(\s+history)?$/i],
  ['projects',       /^(personal\s+|selected\s+|academic\s+|key\s+|technical\s+|side\s+)?projects?(\s+\d+)?$/i],
  ['education',      /^(education|qualifications|academic\s+(background|history)|education\s+(and|&)\s+training)$/i],
  ['skills',         /^((technical|key|core|professional)\s+)?(skills|competencies|technologies|tech\s+stack|skills\s+(and|&)\s+tools)$/i],
  ['certifications', /^(certifications?|certificates|licen[cs]es(\s+(and|&)\s+certifications)?|professional\s+development)$/i],
  ['coursework',     /^(relevant\s+)?coursework$/i],
  ['references',     /^(referees?|references)$/i],
  ['volunteering',   /^(volunteering|volunteer\s+experience|leadership(\s+(and|&)\s+volunteering)?|extracurricular(\s+activities)?)$/i],
  ['awards',         /^(awards?|achievements|honou?rs(\s+(and|&)\s+awards)?)$/i],
  ['other',          /^(interests|hobbies|languages|publications|additional\s+information)$/i],
];

function headingFor(line: string): SectionName | null {
  const t = line.replace(/[:\s]+$/, '').trim();
  if (!t || t.length > 40 || /[|.,;@]/.test(t)) return null;
  // Headings are short and either ALL CAPS or Title Case; body sentences are neither.
  const isCaps = t === t.toUpperCase() && /[A-Z]/.test(t);
  const isTitle = t.split(/\s+/).length <= 4 && /^[A-Z]/.test(t);
  if (!isCaps && !isTitle) return null;
  for (const [name, re] of HEADINGS) if (re.test(t)) return name;
  return null;
}

// ── Bullets ──────────────────────────────────────────────────────────────────

const BULLET_SECTIONS: SectionName[] = ['experience', 'projects', 'volunteering'];
const BULLET_GLYPH = /^\s*([•▪●◦‣∙·*–—-]|•||o\s)\s*/;
const DATE_RANGE = /\b((19|20)\d{2}|present|current|now)\s*$|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(19|20)\d{2}/i;

/** "Title | Company, City   2023 – Present" and similar role / project headers. */
function isEntryHeader(line: string): boolean {
  if (line.includes('|')) return true;
  if (/\t/.test(line) && DATE_RANGE.test(line)) return true;
  // Short line that ends in a date range ("Software Engineer, Acme 2021 – 2023")
  return line.split(/\s+/).length <= 12 && /(19|20)\d{2}\s*[–—-]\s*((19|20)\d{2}|present|current|now)\s*$/i.test(line);
}

function startsLowercase(s: string): boolean {
  return /^[a-z(]/.test(s.trim());
}

function buildBullets(section: SectionName, lines: string[]): Bullet[] {
  const out: Bullet[] = [];
  let current: string | null = null;
  let lastRawLen = 0;
  // PDF text wraps long bullets at the column width; a line that reaches close
  // to the widest line in the section is probably wrapped onto the next line.
  const widest = Math.max(0, ...lines.map(l => l.trim().length));
  const flush = () => { if (current && current.trim()) out.push({ text: current.trim(), section }); current = null; };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (isEntryHeader(line)) { flush(); lastRawLen = 0; continue; }
    const hasGlyph = BULLET_GLYPH.test(line);
    const body = line.replace(BULLET_GLYPH, '').trim();
    if (!body) continue;

    if (current !== null && !hasGlyph) {
      const prevWasFull = lastRawLen >= 60 && lastRawLen >= widest * 0.8;
      const continuation = startsLowercase(body)
        || /[,;:–-]$/.test(current)
        || (prevWasFull && !startsLikeBullet(body));
      if (continuation) { current += ' ' + body; lastRawLen = line.length; continue; }
    }
    flush();
    current = body;
    lastRawLen = line.length;
  }
  flush();
  return out;
}

// ── Links ────────────────────────────────────────────────────────────────────

function findLink(text: string, re: RegExp): string | null {
  const m = text.match(re);
  return m ? m[0].replace(/[),.;]+$/, '') : null;
}

const PORTFOLIO_RE = /\b(?:https?:\/\/)?(?:www\.)?(?!github\.com|linkedin\.com|example\.com)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:dev|io|me|app|site|tech|com|com\.au|net|xyz|page)(?:\/[\w\-./]*)?\b/i;

// ── Main ─────────────────────────────────────────────────────────────────────

export function parseResumeText(pageTexts: string[], imageSignals = 0): ParsedResume {
  const text = pageTexts.join('\n').replace(/\r/g, '').replace(/\n-- \d+ of \d+ --\n?/g, '\n');
  const lines = text.split('\n').map(l => l.replace(/\s+$/, '')).filter(l => l.trim().length > 0);

  const sections: Partial<Record<SectionName, string[]>> = { header: [] };
  const headings: Array<{ name: SectionName; label: string }> = [];
  let current: SectionName = 'header';
  for (const line of lines) {
    const h = headingFor(line.trim());
    if (h) {
      current = h;
      headings.push({ name: h, label: line.trim() });
      sections[h] ??= [];
      continue;
    }
    (sections[current] ??= []).push(line);
  }

  const bullets = BULLET_SECTIONS.flatMap(s => buildBullets(s, sections[s] ?? []));

  const seen = new Map<string, number>();
  for (const b of bullets) seen.set(b.text.toLowerCase(), (seen.get(b.text.toLowerCase()) ?? 0) + 1);
  const duplicateLines = [...seen.entries()].filter(([, n]) => n > 1).map(([t]) => bullets.find(b => b.text.toLowerCase() === t)!.text);

  const emailDomains = new Set([...text.matchAll(/@([a-z0-9.-]+\.[a-z]{2,})/gi)].map(m => m[1].toLowerCase()));
  const EMAIL_RE = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
  const headerText = (sections.header ?? []).join(' ').replace(EMAIL_RE, ' ');
  let portfolio = findLink(headerText, PORTFOLIO_RE);
  if (portfolio && emailDomains.has(portfolio.replace(/^https?:\/\/(www\.)?/, '').split('/')[0].toLowerCase())) portfolio = null;

  const photoLabel = lines.some(l => /^\s*(photo|photograph|\[photo\])\s*$/i.test(l)) ? 1 : 0;

  return {
    pages: Math.max(1, pageTexts.length),
    text,
    lines,
    words: (text.match(/[A-Za-z0-9][A-Za-z0-9'’+#.-]*/g) ?? []).length,
    sections,
    headings,
    bullets,
    links: {
      github:   findLink(text, /\b(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9-]+/i),
      linkedin: findLink(text, /\b(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9-_%]+/i),
      portfolio,
    },
    duplicateLines,
    photoSignals: imageSignals + photoLabel,
  };
}
