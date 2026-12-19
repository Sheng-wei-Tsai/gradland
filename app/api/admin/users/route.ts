import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, createSupabaseService } from '@/lib/auth-server';

const PAGE_SIZE = 50;

// GET /api/admin/users?page=1 — every member, newest first
export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const raw  = Number(req.nextUrl.searchParams.get('page'));
  const page = Number.isInteger(raw) && raw > 0 ? Math.min(raw, 10_000) : 1;
  const from = (page - 1) * PAGE_SIZE;

  const { data, count, error } = await createSupabaseService()
    .from('profiles')
    .select('id, full_name, email, role, created_at, subscription_tier, onboarding_completed, deleted_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id')
    .range(from, from + PAGE_SIZE - 1);
  if (error) {
    console.error('[admin/users] query failed:', error.message);
    return NextResponse.json({ error: 'Failed to load users' }, { status: 500 });
  }
  return NextResponse.json({ users: data, total: count ?? 0, page, pageSize: PAGE_SIZE });
}
