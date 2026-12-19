import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, createSupabaseService } from '@/lib/auth-server';
import { parseStatRange } from '@/lib/site-stats';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const sb = createSupabaseService();
  const [stats, comments, users] = await Promise.all([
    sb.rpc('admin_site_stats', { p_days: parseStatRange(req.nextUrl.searchParams.get('days')) }),
    sb.from('post_comments')
      .select('id, content, post_slug, created_at, profiles ( full_name )')
      .order('created_at', { ascending: false })
      .limit(5),
    sb.from('profiles')
      .select('id, full_name, email, role, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  // Zeros would look like real numbers, so a failed query is an error.
  const error = stats.error ?? comments.error ?? users.error;
  if (error) {
    console.error('[admin/stats] query failed:', error.message);
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 });
  }
  return NextResponse.json({ stats: stats.data, recentComments: comments.data, recentUsers: users.data });
}
