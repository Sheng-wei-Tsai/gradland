/**
 * Official skilled-migration data the Visa Pathway Planner relies on:
 * which visas each ICT occupation can be nominated for, the latest 189
 * invitation round cutoffs, and state nomination counts.
 *
 * Every table is a `DatedSource`: `__tests__/lib/skilled-migration-data.test.ts`
 * fails once a `validUntil` date has passed, so stale data blocks
 * `npm run check` instead of shipping silently. Before moving a date, look the
 * data up again at its source and update the table.
 *
 * Do not add an occupation or a cutoff from memory: copy it from the source.
 */

import type { DatedSource } from './au-facts';
import type { StateCode } from './visa-pathway';

export type ListedVisa = '189' | '190' | '491' | '482' | '186';

export interface Occupation {
  title: string;
  /** Visas the occupation can be nominated for (491 = state/territory nominated stream). */
  visas: readonly ListedVisa[];
}

// ── Skilled occupation list ──────────────────────────────────────────────

/** Home Affairs "Skilled occupation list", ICT codes only. */
export const OCCUPATION_LISTS: DatedSource = {
  name:       'Skilled occupation list (ICT occupations)',
  verifiedAt: '2026-12-09',
  validUntil: '2027-06-30',
  source:     'https://immi.homeaffairs.gov.au/visas/working-in-australia/skill-occupation-list',
};

const MLTSSL_CSOL: readonly ListedVisa[] = ['189', '190', '491', '482', '186'];
const STSOL_CSOL:  readonly ListedVisa[] = ['190', '491', '482', '186'];
const CSOL_ONLY:   readonly ListedVisa[] = ['482', '186'];

export const OCCUPATIONS: Readonly<Record<string, Occupation>> = {
  // MLTSSL + CSOL
  '261111': { title: 'ICT Business Analyst',                       visas: MLTSSL_CSOL },
  '261112': { title: 'Systems Analyst',                            visas: MLTSSL_CSOL },
  '261211': { title: 'Multimedia Specialist',                      visas: MLTSSL_CSOL },
  '261311': { title: 'Analyst Programmer',                         visas: MLTSSL_CSOL },
  '261312': { title: 'Developer Programmer',                       visas: MLTSSL_CSOL },
  '261313': { title: 'Software Engineer',                          visas: MLTSSL_CSOL },
  '261399': { title: 'Software and Applications Programmers nec',  visas: MLTSSL_CSOL },
  '263111': { title: 'Computer Network and Systems Engineer',      visas: MLTSSL_CSOL },
  '263311': { title: 'Telecommunications Engineer',                visas: MLTSSL_CSOL },
  '263312': { title: 'Telecommunications Network Engineer',        visas: MLTSSL_CSOL },
  // MLTSSL only: points-tested visas, not 482 / 186
  '262112': { title: 'ICT Security Specialist',                    visas: ['189', '190', '491'] },
  // MLTSSL + CSOL, but the list caveats limit it to employer sponsorship
  '135111': { title: 'Chief Information Officer',                  visas: CSOL_ONLY },
  // STSOL + CSOL: no 189
  '135112': { title: 'ICT Project Manager',                        visas: STSOL_CSOL },
  '135199': { title: 'ICT Managers nec',                           visas: STSOL_CSOL },
  '261212': { title: 'Web Developer',                              visas: STSOL_CSOL },
  '261314': { title: 'Software Tester',                            visas: STSOL_CSOL },
  '262111': { title: 'Database Administrator',                     visas: STSOL_CSOL },
  '262113': { title: 'Systems Administrator',                      visas: STSOL_CSOL },
  '263112': { title: 'Network Administrator',                      visas: STSOL_CSOL },
  '263113': { title: 'Network Analyst',                            visas: STSOL_CSOL },
  '263211': { title: 'ICT Quality Assurance Engineer',             visas: STSOL_CSOL },
  '263213': { title: 'ICT Systems Test Engineer',                  visas: STSOL_CSOL },
  '263299': { title: 'ICT Support and Test Engineers nec',         visas: STSOL_CSOL },
  // STSOL only
  '263212': { title: 'ICT Support Engineer',                       visas: ['190', '491'] },
  // CSOL only (ANZSCO 2022 codes): employer sponsorship only
  '261315': { title: 'Cyber Security Engineer',                    visas: CSOL_ONLY },
  '261316': { title: 'DevOps Engineer',                            visas: CSOL_ONLY },
  '261317': { title: 'Penetration Tester',                         visas: CSOL_ONLY },
  '262114': { title: 'Cyber Governance Risk and Compliance Specialist', visas: CSOL_ONLY },
  '262115': { title: 'Cyber Security Advice and Assessment Specialist', visas: CSOL_ONLY },
  '262116': { title: 'Cyber Security Analyst',                     visas: CSOL_ONLY },
  '262117': { title: 'Cyber Security Architect',                   visas: CSOL_ONLY },
  '262118': { title: 'Cyber Security Operations Coordinator',      visas: CSOL_ONLY },
};

export function listedFor(anzsco: string, visa: ListedVisa): boolean {
  return OCCUPATIONS[anzsco]?.visas.includes(visa) ?? false;
}

/** "Software Engineer (261313)", or "ANZSCO 999999" for a code we do not hold. */
export function occupationLabel(anzsco: string): string {
  const occ = OCCUPATIONS[anzsco];
  return occ ? `${occ.title} (${anzsco})` : `ANZSCO ${anzsco}`;
}

// ── SkillSelect ──────────────────────────────────────────────────────────

const INVITATION_ROUNDS_URL =
  'https://immi.homeaffairs.gov.au/visas/working-in-australia/skillselect/rounds/invitation-rounds';

export interface InvitationRound extends DatedSource {
  /** ISO date of the round. */
  date: string;
  /** Minimum points invited, by ANZSCO code. A code absent here got no invitations. */
  minPointsByCode: Readonly<Record<string, number>>;
}

/** Latest subclass 189 round (20,000 invitations across 160 occupations). */
export const LATEST_189_ROUND: InvitationRound = {
  name:       'SkillSelect subclass 189 invitation round',
  date:       '2026-10-15',
  minPointsByCode: {
    '262112': 100, // ICT Security Specialist
    '261211':  90, // Multimedia Specialist
    '263311':  85, // Telecommunications Engineer
    '263312':  85, // Telecommunications Network Engineer
  },
  verifiedAt: '2026-12-09',
  // Rounds run every few months; re-check for a newer round by this date.
  validUntil: '2027-03-31',
  source:     INVITATION_ROUNDS_URL,
};

export type NominationCount = number | '<5';

export interface StateNominations extends DatedSource {
  periodStart: string;
  periodEnd:   string;
  counts: Readonly<Record<'190' | '491', Readonly<Record<StateCode, NominationCount>>>>;
}

/** EOIs nominated by each state or territory so far in the 2026–27 program year. */
export const STATE_NOMINATIONS: StateNominations = {
  name:        'State and territory nominations, 2026–27 program year',
  periodStart: '2026-07-01',
  periodEnd:   '2026-09-30',
  counts: {
    '190': { ACT: '<5', NSW: 11, NT: 188, QLD: 7,    SA: 0, TAS: 271, VIC: 0, WA: 17  },
    '491': { ACT: '<5', NSW: 0,  NT: 208, QLD: '<5', SA: 0, TAS: 96,  VIC: 0, WA: 120 },
  },
  verifiedAt: '2026-12-09',
  validUntil: '2027-03-31',
  source:     INVITATION_ROUNDS_URL,
};

// ── Points table ─────────────────────────────────────────────────────────

/** Home Affairs points table for subclasses 189, 190 and 491. */
export const POINTS_TABLE: DatedSource = {
  name:       'Skilled visa points table',
  verifiedAt: '2026-12-09',
  validUntil: '2027-06-30',
  source:     'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table',
};

export const MIGRATION_SOURCES: readonly DatedSource[] = [
  OCCUPATION_LISTS, LATEST_189_ROUND, STATE_NOMINATIONS, POINTS_TABLE,
];
