/**
 * Heuristic sponsorship detection from a job listing's title + description.
 *
 * Used as a fallback for sources that don't tag sponsor status (Adzuna,
 * Google Jobs, JSearch, Remotive, Jobicy etc). The scraped_jobs pipeline also
 * tags employers from a known-sponsor list; resolveSponsorSignal() merges that
 * flag with what the listing itself says.
 *
 * Conservative: the listing must offer sponsorship affirmatively, and any
 * denial anywhere in it wins. A sentence that mentions sponsorship next to a
 * negation ("is not available", "unable to offer", "need not apply") is a
 * denial whatever the word order, and so is a citizenship or security
 * clearance requirement, which a sponsored visa holder cannot meet.
 */

const POSITIVE = [
  /\bvisa\s+sponsor(?:ship)?\b/i,
  /\b(?:482|tss|sid)\s+(?:visa|sponsor)/i,
  /\bsponsor(?:ship)?\s+(?:is\s+)?(?:available|offered|provided)/i,
  /\bwill\s+sponsor\b/i,
  /\b(?:we|do|can)\s+sponsor\s+(?:\w+\s+)?visas?\b/i,
  /\baccredited\s+sponsor\b/i,
  /\b(?:482|tss)\s+visa\b/i,
];

/** Requirements a sponsored visa holder cannot meet, wherever they appear. */
const EXCLUDING_REQUIREMENTS = [
  /\bmust\s+have\s+(?:full\s+)?(?:australian|au)\s+(?:work(?:ing)?\s+)?rights?\b/i,
  /\bmust\s+have\s+(?:full\s+)?(?:work(?:ing)?\s+)?rights?\s+in\s+australia\b/i,
  /\baustralian\s+citizens?\s+only\b/i,
  /\bcitizens?\s+(?:and|or)\s+permanent\s+residents?\s+only\b/i,
  /\bmust\s+be\s+an?\s+australian\s+citizen\b/i,
  /\baustralian\s+citizenship\s+(?:is\s+)?(?:required|essential|mandatory)\b/i,
  /\b(?:baseline|nv1|nv2|negative\s+vetting)\b[^.]{0,40}\bclearance\b/i,
  /\bclearance\b[^.]{0,40}\b(?:baseline|nv1|nv2|negative\s+vetting)\b/i,
];

const MENTIONS_SPONSORSHIP = /\bsponsor(?:ship|ed|ing|s)?\b/i;

/** Sponsors that have nothing to do with visas: project sponsors, company-sponsored perks. */
const OTHER_SPONSORS =
  /\b(?:executive|project|business|programme?|senior|stakeholder|exec|client)[\s-]+sponsor(?:s|ship)?\b|\b(?:company|corporate|event)[\s-]sponsored\b/gi;

const NEGATION =
  /\b(?:not|no|unable|cannot|without|unavailable|never)\b|\b\w+n['’]t\b|\bneed\s+not\b/i;

/** "Not for every role" limits an offer; it does not withdraw it. */
const PARTIAL = /\b(?:every|all|each)\s+(?:\w+\s+)?(?:roles?|positions?|candidates?|applicants?|cases?)\b|\bguarantee/i;

/** Split on sentence ends and line breaks, keeping a question's "?" for the check below. */
export function sentences(text: string): string[] {
  return text.split(/(?<=[.?!])\s+|\n+/).map(s => s.trim()).filter(Boolean);
}

/** True when a sentence is about sponsoring a person (not a project sponsor or a perk). */
export function mentionsSponsorship(sentence: string): boolean {
  return MENTIONS_SPONSORSHIP.test(sentence.replace(OTHER_SPONSORS, ' '));
}

/** True when one sentence rules sponsorship out. */
export function isSponsorshipDenial(sentence: string): boolean {
  return mentionsSponsorship(sentence) && NEGATION.test(sentence) && !PARTIAL.test(sentence);
}

/** True when the listing says, in any form, that a visa holder needing sponsorship cannot get this job. */
export function deniesSponsorship(text: string | null | undefined): boolean {
  if (!text) return false;
  if (EXCLUDING_REQUIREMENTS.some(re => re.test(text))) return true;
  return sentences(text).some(isSponsorshipDenial);
}

/** True when the listing affirmatively offers sponsorship and never denies it. */
export function detectSponsorSignal(text: string | null | undefined): boolean {
  if (!text || deniesSponsorship(text)) return false;
  // An application-form question ("Do you require visa sponsorship?") is not an offer.
  const statements = sentences(text).filter(s => !s.endsWith('?'));
  return statements.some(s => POSITIVE.some(re => re.test(s)));
}

/**
 * Final signal for a job card. `listed` is a known-sponsor flag from the
 * scraper; a listing that denies sponsorship overrides it, because a company
 * that has sponsored before can still rule it out for this role.
 */
export function resolveSponsorSignal(listed: boolean | undefined, text: string | null | undefined): boolean {
  if (deniesSponsorship(text)) return false;
  return !!listed || detectSponsorSignal(text);
}
