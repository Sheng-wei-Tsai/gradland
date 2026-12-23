/**
 * Verified employer boards, layered over the data/au-*-slugs.json lists.
 *
 * VERIFIED_BOARDS — each board was requested over HTTP on 2026-12-24, answered
 *   200 and listed at least one live Australian IT role with its full ad text.
 *   (On some, every such role was over MAX_POSTING_AGE_DAYS that day.)
 * RETIRED_BOARDS  — slugs still in the data files that must not be requested:
 *   Greenhouse / Lever / Ashby entries answered 404 on two separate checks that
 *   day (the employer left that ATS or never used it).
 *
 * The monthly discover-employers workflow maintains the data files; a retired
 * slug can be dropped here once it is gone from them. To re-check a board, use
 * probe() in ./discovery.ts.
 */

import { existsSync, readFileSync } from 'fs';

export type BoardAts = 'greenhouse' | 'lever' | 'ashby' | 'smartrecruiters' | 'workable';
export interface Board { slug: string; company: string | null }

export const VERIFIED_BOARDS: Record<BoardAts, Array<{ slug: string; company: string }>> = {
  greenhouse: [
    { slug: 'airtrunk', company: 'AirTrunk' },
    { slug: 'akunacapital', company: 'Akuna Capital' },
    { slug: 'andurilindustries', company: 'Anduril Industries' },
    { slug: 'anthropic', company: 'Anthropic' },
    { slug: 'binance', company: 'Binance' },
    { slug: 'block', company: 'Block' },
    { slug: 'bugcrowd', company: 'Bugcrowd' },
    { slug: 'databricks', company: 'Databricks' },
    { slug: 'droneshield', company: 'DroneShield' },
    { slug: 'easygo', company: 'Easygo' },
    { slug: 'ebury', company: 'Ebury' },
    { slug: 'eclipsetrading', company: 'Eclipse Trading' },
    { slug: 'elastic', company: 'Elastic' },
    { slug: 'equalexperts', company: 'Equal Experts' },
    { slug: 'eucalyptus', company: 'Eucalyptus' },
    { slug: 'firmus', company: 'Firmus' },
    { slug: 'gitlab', company: 'GitLab' },
    { slug: 'imc', company: 'IMC Trading' },
    { slug: 'impact', company: 'impact.com' },
    { slug: 'intercom', company: 'Intercom' },
    { slug: 'jumptrading', company: 'Jump Trading' },
    { slug: 'mongodb', company: 'MongoDB' },
    { slug: 'nearmap', company: 'Nearmap' },
    { slug: 'prospa', company: 'Prospa' },
    { slug: 'purestorage', company: 'Pure Storage' },
    { slug: 'ripple', company: 'Ripple' },
    { slug: 'stripe', company: 'Stripe' },
    { slug: 'sumologic', company: 'Sumo Logic' },
    { slug: 'theiconic', company: 'THE ICONIC' },
    { slug: 'thetradedesk', company: 'The Trade Desk' },
    { slug: 'vivcourt', company: 'VivCourt' },
    { slug: 'zuora', company: 'Zuora' },
  ],
  lever: [
    { slug: 'kasada', company: 'Kasada' },
    { slug: 'kogan', company: 'Kogan.com' },
    { slug: 'mable', company: 'Mable' },
    { slug: 'macquarietechnologygroup', company: 'Macquarie Technology Group' },
    { slug: 'megaport', company: 'Megaport' },
    { slug: 'palantir', company: 'Palantir' },
    { slug: 'procreate', company: 'Procreate' },
    { slug: 'q-ctrl', company: 'Q-CTRL' },
  ],
  ashby: [
    { slug: 'airwallex', company: 'Airwallex' },
    { slug: 'clickhouse', company: 'ClickHouse' },
    { slug: 'decagon', company: 'Decagon' },
    { slug: 'elevenlabs', company: 'ElevenLabs' },
    { slug: 'linear', company: 'Linear' },
    { slug: 'lorikeet', company: 'Lorikeet' },
    { slug: 'maincode', company: 'Maincode' },
    { slug: 'morse-micro', company: 'Morse Micro' },
    { slug: 'neara', company: 'Neara' },
    { slug: 'netwealth', company: 'Netwealth' },
    { slug: 'notion', company: 'Notion' },
    { slug: 'openai', company: 'OpenAI' },
    { slug: 'relevanceai', company: 'Relevance AI' },
    { slug: 'sierra', company: 'Sierra' },
    { slug: 'snowflake', company: 'Snowflake' },
    { slug: 'supabase', company: 'Supabase' },
    { slug: 'upguard', company: 'UpGuard' },
    { slug: 'xero', company: 'Xero' },
  ],
  // Not added: sapiaai, flarehr, vervoe and pexa answer 200 but list their own
  // test ads ("DO NOT APPLY", "Rod's Test Job"); burstsms, coinjar, mable,
  // propertyme, sonderaustralia and vivcourt only list ads that are long out of date.
  smartrecruiters: [
    { slug: 'judobank', company: 'Judo Bank' },
  ],
  workable: [],
};

export const RETIRED_BOARDS: Record<BoardAts, readonly string[]> = {
  greenhouse: [
    'canva', 'immutable', 'safetyculture', 'envato', 'mable', 'go1', 'aconex', 'healthengine', 'aruma',
    'ansarada', 'airwallex', 'brighte', 'creditorwatch', 'fluentretail', 'up-education', 'whispir', 'shippit',
    'simpro', 'swoop', 'rezdy', 'employmenthero', '99designs', 'koalafurniture', 'hireup', 'judo', 'ofx', 'pexa',
    'redbubble', 'siteminder', 'sonder', 'swyftx', 'practiceignition', 'iress', 'clipchamp', 'arq-group',
    'gathercontent', 'propeller', 'tradesy', 'jora', 'tigerlily', 'assignar', 'mongoausi', 'myob', 'vinomofo',
    'wisetechglobal',
  ],
  lever: [
    'atlassian', 'realestate', 'carsales', 'afterpay', 'wisetech', 'airtasker', 'linktree', 'rokt', 'liven',
    'zooplus-au', 'shippit', 'tyro', 'montu', 'goeasy', 'pin-payments', 'culture-amp', 'loanstreet', 'mable-au',
    'coviu-global', 'assignar', 'swyftx-au', 'vinomofo', 'whispir-au', 'practice-ignition', 'weploy', 'joval-au',
    'myob',
  ],
  ashby: [
    'buildkite', 'linktree', 'liven', 'rokt', 'culture-amp', 'mable', 'octopusdeploy', 'practiceignition',
    'swyftx', 'tigerlily', 'assignar', 'nylon',
  ],
  smartrecruiters: [],
  workable: [],
};

/** Board slugs are plain identifiers — reject anything that could change the request URL. */
export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(slug);
}

/** Verified boards first, then the data-file list; retired, invalid and repeated slugs dropped. */
export function mergeBoards(ats: BoardAts, listed: unknown): Board[] {
  const retired = new Set(RETIRED_BOARDS[ats].map(s => s.toLowerCase()));
  const out = new Map<string, Board>();
  for (const e of [...VERIFIED_BOARDS[ats], ...(Array.isArray(listed) ? listed : [])] as unknown[]) {
    const entry = typeof e === 'string' ? { slug: e, company: null } : e as { slug?: unknown; company?: unknown } | null;
    const slug = entry?.slug;
    if (!isValidSlug(slug)) continue;
    const key = slug.toLowerCase();
    if (retired.has(key) || out.has(key)) continue;
    out.set(key, { slug, company: typeof entry?.company === 'string' && entry.company ? entry.company : null });
  }
  return [...out.values()];
}

export function loadBoards(ats: BoardAts): Board[] {
  const file = `data/au-${ats}-slugs.json`;
  let listed: unknown = [];
  if (existsSync(file)) {
    try { listed = JSON.parse(readFileSync(file, 'utf8')); }
    catch (e) { console.warn(`  ${file}: ${(e as Error).message}`); }
  }
  return mergeBoards(ats, listed);
}
