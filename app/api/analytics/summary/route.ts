import { NextResponse } from 'next/server';
import { requireAdmin, createSupabaseService } from '@/lib/auth-server';
import type { SiteStats, Tally } from '@/lib/site-stats';

// Last 30 days for /admin/analytics and its AI suggestions.
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const sb = createSupabaseService();
  const { data, error } = await sb.rpc('admin_site_stats', { p_days: 30 });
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
    topPages:  s.topPages.map(t => ({ path: t.label, count: t.count })),
    referrers: s.referrers.map(t => ({ source: t.label, count: t.count })),
    countries: s.countries.map(t => ({ country: t.label, count: t.count })),
    devices:   { mobile: device('mobile'), tablet: device('tablet'), desktop: device('desktop') },
  });
}
