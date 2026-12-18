/**
 * Live skill demand for a target role, measured from Australian job ads in
 * public.scraped_jobs (filled twice daily by scripts/scrape-au-jobs.ts).
 *
 * "Share" = fraction of matching ads that mention the skill. Falls back to the
 * role's baseline list when there are fewer than MIN_ADS recent ads, and says so.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import { findSkills, type RoleDef } from './skills';
import { baselineDemand, type MarketDemand } from './rubric';

export const MIN_ADS = 20;
export const WINDOW_DAYS = 60;
const TOP_N = 12;
const CACHE_MS = 6 * 3_600_000;

const cache = new Map<string, { at: number; value: MarketDemand }>();

interface AdRow { title: string; description: string | null }

/** Pure: compute demand from ad rows (exported for tests). */
export function demandFromAds(role: RoleDef, ads: AdRow[]): MarketDemand {
  const relevant = ads.filter(a => role.titleRe.test(a.title));
  if (relevant.length < MIN_ADS) return baselineDemand(role);
  const counts = new Map<string, number>();
  for (const ad of relevant) {
    for (const skill of findSkills(`${ad.title}\n${ad.description ?? ''}`)) {
      counts.set(skill, (counts.get(skill) ?? 0) + 1);
    }
  }
  const skills = [...counts.entries()]
    .map(([skill, n]) => ({ skill, share: Math.round((n / relevant.length) * 100) / 100 }))
    .filter(s => s.share >= 0.05)
    .sort((a, b) => b.share - a.share || a.skill.localeCompare(b.skill))
    .slice(0, TOP_N);
  if (skills.length < 5) return baselineDemand(role);
  return { source: 'live', sampleSize: relevant.length, windowDays: WINDOW_DAYS, skills };
}

export async function getRoleDemand(sb: SupabaseClient, role: RoleDef): Promise<MarketDemand> {
  const hit = cache.get(role.id);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;

  const since = new Date(Date.now() - WINDOW_DAYS * 86_400_000).toISOString();
  const { data, error } = await sb
    .from('scraped_jobs')
    .select('title, description')
    .gt('expires_at', new Date().toISOString())
    .gte('posted_at', since)
    .or(role.titleLike.map(p => `title.ilike.${p}`).join(','))
    .order('posted_at', { ascending: false })
    .limit(800);

  const value = error || !data ? baselineDemand(role) : demandFromAds(role, data as AdRow[]);
  cache.set(role.id, { at: Date.now(), value });
  return value;
}
