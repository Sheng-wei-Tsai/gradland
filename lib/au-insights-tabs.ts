/**
 * Tabs on /au-insights.
 *
 * A tab stays only if its claims trace to a source we can open, observed from
 * 2024 onwards. Tabs that did not pass the December 2026 audit are retired:
 * their old `?tab=` links resolve to the closest page that did
 * (docs/audits/2026-12-23-job-seeker-focus-plan.md).
 */

export const INSIGHTS_TABS = ['market', 'visa', 'salary', 'gradprograms'] as const;
export type InsightsTab = (typeof INSIGHTS_TABS)[number];

export const DEFAULT_INSIGHTS_TAB: InsightsTab = 'market';

export const RETIRED_INSIGHTS_TABS: Record<string, InsightsTab> = {
  tiers:         'market',
  ecosystem:     'market',
  guide:         'market',
  skillmap:      'market',
  compare:       'market',
  sponsorship:   'visa',
  'visa-news':   'visa',
};

export function resolveInsightsTab(param: string | null | undefined): InsightsTab {
  if (!param) return DEFAULT_INSIGHTS_TAB;
  if ((INSIGHTS_TABS as readonly string[]).includes(param)) return param as InsightsTab;
  return Object.hasOwn(RETIRED_INSIGHTS_TABS, param) ? RETIRED_INSIGHTS_TABS[param] : DEFAULT_INSIGHTS_TAB;
}
