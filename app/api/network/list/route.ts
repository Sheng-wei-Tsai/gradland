import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/auth-server';

const VALID_CITIES = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra', 'Other'] as const;
const VALID_VISAS  = ['485', '482', 'student', 'pr', 'citizen', 'other'] as const;

export const dynamic = 'force-dynamic';

// Escape PostgreSQL ILIKE wildcard characters in user-supplied input.
function escapeLikeNeedle(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const city = searchParams.get('city') ?? '';
  const visa = searchParams.get('visa') ?? '';
  const role = searchParams.get('role')?.trim().slice(0, 100) ?? '';

  const sb = await createSupabaseServer();

  let query = sb
    .from('anonymous_profiles')
    .select('id, role_title, visa_type:public_visa_type, skills, city, created_at, show_visa, help_intent, willing_answer, willing_review_work, willing_help_job')
    .order('updated_at', { ascending: false })
    .limit(200);

  if (city && (VALID_CITIES as readonly string[]).includes(city)) {
    query = query.eq('city', city);
  }
  if (visa && (VALID_VISAS as readonly string[]).includes(visa)) {
    query = query.eq('public_visa_type', visa);
  }
  if (role) {
    query = query.ilike('role_title', `%${escapeLikeNeedle(role)}%`);
  }

  const { data, error } = await query;

  if (error) {
    let fallback = sb
      .from('anonymous_profiles')
      .select('id, role_title, skills, city, created_at')
      .order('updated_at', { ascending: false })
      .limit(200);
    if (city && (VALID_CITIES as readonly string[]).includes(city)) {
      fallback = fallback.eq('city', city);
    }
    if (role) {
      fallback = fallback.ilike('role_title', `%${escapeLikeNeedle(role)}%`);
    }
    const retry = await fallback;
    if (retry.error) {
      return NextResponse.json({ error: 'Failed to load profiles' }, { status: 500 });
    }
    const hiddenVisa = (retry.data ?? []).map(row => ({
      ...row,
      visa_type: null,
      show_visa: false,
    }));
    return NextResponse.json(hiddenVisa);
  }

  return NextResponse.json(data ?? []);
}
