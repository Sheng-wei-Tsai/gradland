/** Shape returned by the admin_site_stats() SQL function (supabase/042). */
export interface Tally { label: string; count: number }
export interface DailyStat { date: string; sessions: number; views: number; signups: number }
export interface SiteStats {
  days: number;
  visits:  { sessions: number; views: number; previousSessions: number; trackingSince: string | null };
  members: { total: number; new: number; previousNew: number; active: number; onboarded: number; paid: number; deleted: number };
  daily: DailyStat[];
  topPages: Tally[];
  referrers: Tally[];
  countries: Tally[];
  devices: Tally[];
  usage: Tally[];
  health: { liveJobs: number; jobsUpdatedAt: string | null; errors: number; pendingReports: number };
}

export const STAT_RANGES = [7, 30, 90] as const;

export function parseStatRange(value: string | null): number {
  const n = Number(value);
  return (STAT_RANGES as readonly number[]).includes(n) ? n : 30;
}
