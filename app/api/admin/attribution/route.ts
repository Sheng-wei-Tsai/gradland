import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseService, requireAdmin } from '@/lib/auth-server';
import { emptyRow, isMissingSchema, tallyVisits, type AttributionReport, type Counts, type PageView } from '@/lib/attribution';
import { parseStatRange } from '@/lib/site-stats';

const PAGE = 1000; // the API returns at most 1000 rows per request
const MAX_PAGES = 10;
const DAY_MS = 86_400_000;
const BRISBANE_MS = 10 * 3_600_000; // no daylight saving

type Service = ReturnType<typeof createSupabaseService>;
interface RpcReport extends Omit<AttributionReport, 'pending' | 'truncated'> { confirmations: boolean }

const withoutConfirmed = <T extends Pick<Counts, 'applicants' | 'confirmed'>>(row: T): T => ({ ...row, applicants: null, confirmed: null });

/** Visits by source, straight from page_views. Used until 045 is applied. */
async function visitsOnly(sb: Service, days: number): Promise<Omit<AttributionReport, 'pending'>> {
  const today = Math.floor((Date.now() + BRISBANE_MS) / DAY_MS) * DAY_MS - BRISBANE_MS;
  const since = new Date(today - (days - 1) * DAY_MS).toISOString();
  const signups = await sb.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', since);
  if (signups.error) throw signups.error;

  const views: PageView[] = [];
  let truncated = true;
  for (let page = 0; page < MAX_PAGES && truncated; page++) {
    const { data, error } = await sb.from('page_views')
      .select('session_id, path, referrer, created_at')
      .gte('created_at', since)
      .order('id', { ascending: false })
      .range(page * PAGE, (page + 1) * PAGE - 1);
    if (error) throw error;
    views.push(...(data as PageView[]));
    truncated = data.length === PAGE;
  }
  const { tag: _tag, ...counts } = emptyRow(null);
  return {
    days, truncated, signupsSince: null, clicksSince: null, rows: tallyVisits(views),
    unlinked: { ...counts, signups: signups.count ?? 0 }, earlier: null,
  };
}

// GET /api/admin/attribution?days=30 — totals per channel, no identities
export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const days = parseStatRange(req.nextUrl.searchParams.get('days'));
  const sb = createSupabaseService();
  try {
    const [stats, has043, has044] = await Promise.all([
      sb.rpc('admin_channel_stats', { p_days: days }),
      sb.from('job_applications').select('confirmed').limit(1),
      sb.from('network_success_stories').select('id').limit(1),
    ]);
    const lacks045 = stats.error?.code === 'PGRST202'; // any other error is a real failure
    if (stats.error && !lacks045) throw stats.error;

    const pending = [
      isMissingSchema(has043.error) && '043',
      isMissingSchema(has044.error) && '044',
      lacks045 && '045',
    ].filter(n => n !== false);
    if (lacks045) return NextResponse.json({ ...await visitsOnly(sb, days), pending } satisfies AttributionReport);

    const { confirmations, ...report } = stats.data as RpcReport;
    const { rows, unlinked, earlier } = report;
    return NextResponse.json({
      ...report, pending, truncated: false,
      ...(!confirmations && {
        rows: rows.map(withoutConfirmed), unlinked: unlinked && withoutConfirmed(unlinked), earlier: earlier && withoutConfirmed(earlier),
      }),
    } satisfies AttributionReport);
  } catch (error) {
    // Zeros would look like real numbers, so a failed query is an error.
    console.error('[admin/attribution] query failed:', (error as { message?: string }).message);
    return NextResponse.json({ error: 'Failed to load channels' }, { status: 500 });
  }
}
