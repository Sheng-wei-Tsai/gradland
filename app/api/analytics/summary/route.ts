import { NextResponse } from 'next/server';
import { requireAdmin, createSupabaseService } from '@/lib/auth-server';
import type { SiteStats, Tally } from '@/lib/site-stats';
import { tallyCampaigns, type CampaignRow, type CampaignStat } from '@/app/api/track/campaign';

const PAGE = 1000; // the API returns at most 1000 rows per request
const MAX_PAGES = 10;

/** Campaign visits from the last 30 days, or null if the query failed. */
async function loadCampaigns(sb: ReturnType<typeof createSupabaseService>): Promise<{ rows: CampaignStat[]; truncated: boolean } | null> {
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const views: CampaignRow[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await sb.from('page_views')
      .select('referrer, path, session_id')
      .like('referrer', 'utm:%')
      .gte('created_at', since)
      .order('id', { ascending: false })
      .range(page * PAGE, (page + 1) * PAGE - 1);
    if (error) {
      console.error('[analytics/summary] campaign query failed:', error.message);
      return null;
    }
    views.push(...(data as CampaignRow[]));
    if (data.length < PAGE) return { rows: tallyCampaigns(views), truncated: false };
  }
  return { rows: tallyCampaigns(views), truncated: true };
}

// Last 30 days for /admin/analytics and its AI suggestions.
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const sb = createSupabaseService();
  const [{ data, error }, campaigns] = await Promise.all([
    sb.rpc('admin_site_stats', { p_days: 30 }),
    loadCampaigns(sb),
  ]);
  if (error || !data) {
    console.error('[analytics/summary] query failed:', error?.message);
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 });
  }
  const s = data as SiteStats;
  const daily = s.daily.map(d => ({ date: d.date, views: d.views }));
  const device = (name: string) => s.devices.find((d: Tally) => d.label === name)?.count ?? 0;

  return NextResponse.json({
    overview: {
      totalViews:     s.visits.views,
      uniqueSessions: s.visits.sessions,
      topDay: daily.reduce((best, d) => d.views > best.views ? d : best, { date: '', views: 0 }),
    },
    daily,
    campaigns,
    topPages:  s.topPages.map(t => ({ path: t.label, count: t.count })),
    referrers: s.referrers.map(t => ({ source: t.label, count: t.count })),
    countries: s.countries.map(t => ({ country: t.label, count: t.count })),
    devices:   { mobile: device('mobile'), tablet: device('tablet'), desktop: device('desktop') },
  });
}
