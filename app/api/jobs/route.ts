/**
 * GET /api/jobs — Australian IT jobs, newest first.
 *
 * Reads only public.scraped_jobs, which the ingestion pipeline
 * (scripts/scrape-au-jobs.ts, GitHub Actions twice daily) fills from employer
 * ATS boards, ACS, Adzuna, JSearch and remote boards. No live third-party
 * calls happen per request: results are fast, consistent, sortable by
 * posting date, and paginate with an exact total.
 *
 * Query: q (every word must match; "a|b" matches either), location (all | remote | NSW…NT | city), remote=1, level=entry,
 * type, rights (visa | sponsor | unspecified), posted (days), salary_min, sort (newest |
 * salary), since (ISO time; jobs first seen after it), page.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/auth-server';
import { checkRateLimit } from '@/lib/rate-limit-db';
import { ENTRY_LEVEL, OPEN_TO_VISA_HOLDERS, WORK_RIGHTS_UNSPECIFIED, sanitizeSalaryDisplay } from '@/lib/jobs/classify';
import { parseJobsQuery, PAGE_SIZE, type JobListing, type JobsResponse } from '@/lib/jobs/query';

const COLUMNS = [
  'id', 'title', 'company', 'location', 'state', 'is_remote', 'description',
  'salary', 'salary_min', 'salary_max', 'url', 'posted_at', 'employment_type',
  'seniority', 'work_rights', 'sponsor_signal', 'sponsor_confirmed',
  'primary_source', 'source', 'sources', 'publisher',
].join(',');

/** List payloads carry a long excerpt, not the full ad. */
const DESCRIPTION_LIMIT = 4000;

/** Escape ILIKE wildcards; drop characters that would break PostgREST or() syntax. */
function likeTerm(s: string): string {
  return s.replace(/[\\%_]/g, m => `\\${m}`).replace(/[,()*:"']/g, '');
}

function getIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      ?? req.headers.get('x-real-ip')
      ?? 'unknown';
}

interface Row extends Omit<JobListing, 'sources' | 'primary_source'> {
  source: string;
  primary_source: string | null;
  sources: JobListing['sources'] | null;
}

export async function GET(req: NextRequest) {
  const query = parseJobsQuery(req.nextUrl.searchParams);
  // /jobs asks "how many are new?" beside every search. Its own bucket keeps
  // that from halving the searches a visitor gets.
  if (await checkRateLimit((query.since ? 'jobs-new:' : 'jobs:') + getIp(req), 3600, 240)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const sb = await createSupabaseServer();
  const nowIso = new Date().toISOString();

  let builder = sb
    .from('scraped_jobs')
    .select(COLUMNS, { count: 'exact' })
    .gt('expires_at', nowIso);

  for (const word of query.q) {
    const either = word.split('|').map(likeTerm).filter(Boolean);
    if (either.length) builder = builder.or(either.map(t => `title.ilike.%${t}%,company.ilike.%${t}%`).join(','));
  }

  if (query.location === 'remote') builder = builder.eq('is_remote', true);
  else if (query.location !== 'all') {
    builder = query.remote
      ? builder.or(`state.eq.${query.location},is_remote.eq.true`)
      : builder.eq('state', query.location);
  } else if (query.remote) builder = builder.eq('is_remote', true);

  if (query.level === 'entry') builder = builder.in('seniority', ENTRY_LEVEL);
  if (query.type !== 'any')    builder = builder.eq('employment_type', query.type);
  if (query.rights === 'visa')         builder = builder.in('work_rights', OPEN_TO_VISA_HOLDERS);
  if (query.rights === 'sponsor')      builder = builder.eq('work_rights', 'sponsorship');
  if (query.rights === 'unspecified')  builder = builder.in('work_rights', WORK_RIGHTS_UNSPECIFIED);
  if (query.postedDays) {
    builder = builder.gte('posted_at', new Date(Date.now() - query.postedDays * 86_400_000).toISOString());
  }
  if (query.since) builder = builder.gt('first_seen_at', query.since);
  if (query.salaryMin) builder = builder.or(`salary_min.gte.${query.salaryMin},salary_max.gte.${query.salaryMin}`);

  builder = query.sort === 'salary'
    ? builder.order('salary_max', { ascending: false, nullsFirst: false }).order('salary_min', { ascending: false, nullsFirst: false })
    : builder.order('posted_at', { ascending: false });
  builder = builder.order('id', { ascending: true });

  const from = (query.page - 1) * PAGE_SIZE;
  const [{ data, count, error }, latest] = await Promise.all([
    builder.range(from, from + PAGE_SIZE - 1),
    sb.from('scraped_jobs').select('last_seen_at').order('last_seen_at', { ascending: false }).limit(1).maybeSingle(),
  ]);

  if (error) {
    console.error('[jobs] query failed:', error.message);
    return NextResponse.json({ error: 'Job search is temporarily unavailable. Please try again shortly.' }, { status: 503 });
  }

  const jobs: JobListing[] = ((data ?? []) as unknown as Row[]).map(r => ({
    id:                r.id,
    title:             r.title,
    company:           r.company,
    location:          r.location,
    state:             r.state,
    is_remote:         r.is_remote,
    description:       (r.description ?? '').slice(0, DESCRIPTION_LIMIT),
    salary:            sanitizeSalaryDisplay(r.salary, r.salary_min, r.salary_max),
    salary_min:        r.salary_min && r.salary_min >= 20_000 ? r.salary_min : null,
    salary_max:        r.salary_max && r.salary_max >= 20_000 ? r.salary_max : null,
    url:               r.url,
    posted_at:         r.posted_at,
    employment_type:   r.employment_type,
    seniority:         r.seniority,
    work_rights:       r.work_rights,
    sponsor_signal:    r.sponsor_signal,
    sponsor_confirmed: r.sponsor_confirmed,
    primary_source:    r.primary_source ?? r.source,
    sources:           Array.isArray(r.sources) && r.sources.length ? r.sources : [{ name: r.source, label: r.source, apply_url: r.url }],
    publisher:         r.publisher,
  }));

  const total = count ?? jobs.length;
  const body: JobsResponse = {
    jobs,
    total,
    page:        query.page,
    pageSize:    PAGE_SIZE,
    hasMore:     from + jobs.length < total,
    lastUpdated: (latest.data as { last_seen_at?: string } | null)?.last_seen_at ?? null,
    since:       query.since,
  };

  return NextResponse.json(body, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' },
  });
}
