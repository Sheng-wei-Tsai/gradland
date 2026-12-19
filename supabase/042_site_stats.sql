-- 042_site_stats.sql — record visits again, and aggregate admin stats in SQL.
--
-- /api/track upserts with ON CONFLICT (session_id, path), but production has no
-- matching unique index, so every page view has failed to save. One row is one
-- page seen in one browser session.
delete from public.page_views a using public.page_views b
  where a.session_id = b.session_id and a.path = b.path and a.id > b.id;
create unique index if not exists page_views_session_path_key
  on public.page_views (session_id, path);

-- Only /api/track (service role, after its consent and rate checks) writes here.
drop policy if exists "Public insert" on public.page_views;
revoke insert, update, delete, truncate on public.page_views from public, anon, authenticated;

-- One call for the admin dashboard. Counting in SQL avoids the API's 1000-row
-- response cap. Days are Brisbane days. Returns aggregates only, no identities.
create or replace function public.admin_site_stats(p_days integer default 30)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with cfg as (
    select greatest(1, least(coalesce(p_days, 30), 365)) as n,
           (now() at time zone 'Australia/Brisbane')::date as today
  ), win as (
    select n, today, today - (n - 1) as first_day,
           (today - (n - 1))::timestamp at time zone 'Australia/Brisbane' as since,
           (today - (2 * n - 1))::timestamp at time zone 'Australia/Brisbane' as prev_since
    from cfg
  ), pv as (
    select v.*, (v.created_at at time zone 'Australia/Brisbane')::date as day
    from public.page_views v, win where v.created_at >= win.since
  ), activity as (
    select user_id, called_at as at from public.api_usage
    union all select user_id, applied_at from public.job_applications
    union all select user_id, created_at from public.saved_jobs
    union all select user_id, analysed_at from public.resume_analyses
    union all select user_id, last_practiced_at from public.interview_progress
    union all select user_id, updated_at from public.skill_progress
  )
  select jsonb_build_object(
    'days', (select n from win),
    'visits', jsonb_build_object(
      'sessions', (select count(distinct session_id) from pv),
      'views',    (select count(*) from pv),
      'previousSessions', (select count(distinct v.session_id) from public.page_views v, win
                           where v.created_at >= win.prev_since and v.created_at < win.since),
      'trackingSince', (select min(created_at) from public.page_views)
    ),
    'members', jsonb_build_object(
      'total',    (select count(*) from public.profiles where deleted_at is null),
      'new',      (select count(*) from public.profiles p, win where p.created_at >= win.since),
      'previousNew', (select count(*) from public.profiles p, win
                      where p.created_at >= win.prev_since and p.created_at < win.since),
      'active',   (select count(distinct a.user_id) from activity a, win where a.at >= win.since),
      'onboarded',(select count(*) from public.profiles where onboarding_completed and deleted_at is null),
      'paid',     (select count(*) from public.profiles where subscription_tier <> 'free' and deleted_at is null),
      'deleted',  (select count(*) from public.profiles where deleted_at is not null)
    ),
    'daily', (
      select jsonb_agg(jsonb_build_object(
        'date', d.day,
        'sessions', (select count(distinct session_id) from pv where pv.day = d.day),
        'views',    (select count(*) from pv where pv.day = d.day),
        'signups',  (select count(*) from public.profiles p
                     where (p.created_at at time zone 'Australia/Brisbane')::date = d.day)
      ) order by d.day)
      from (select win.first_day + i as day from win, generate_series(0, win.n - 1) i) d
    ),
    'topPages',  (select coalesce(jsonb_agg(jsonb_build_object('label', path, 'count', c) order by c desc, path), '[]')
                  from (select path, count(*) c from pv group by path order by c desc, path limit 15) t),
    'referrers', (select coalesce(jsonb_agg(jsonb_build_object('label', label, 'count', c) order by c desc, label), '[]')
                  from (select coalesce(referrer, 'Direct') label, count(distinct session_id) c from pv group by 1 order by c desc, 1 limit 10) t),
    'countries', (select coalesce(jsonb_agg(jsonb_build_object('label', label, 'count', c) order by c desc, label), '[]')
                  from (select coalesce(country, 'Unknown') label, count(distinct session_id) c from pv group by 1 order by c desc, 1 limit 10) t),
    'devices',   (select coalesce(jsonb_agg(jsonb_build_object('label', label, 'count', c) order by c desc, label), '[]')
                  from (select coalesce(device, 'unknown') label, count(distinct session_id) c from pv group by 1) t),
    'usage', jsonb_build_array(
      jsonb_build_object('label', 'Jobs saved',          'count', (select count(*) from public.saved_jobs x, win where x.created_at >= win.since)),
      jsonb_build_object('label', 'Applications tracked','count', (select count(*) from public.job_applications x, win where x.applied_at >= win.since)),
      jsonb_build_object('label', 'Resumes analysed',    'count', (select count(*) from public.resume_analyses x, win where x.analysed_at >= win.since)),
      jsonb_build_object('label', 'Interview questions', 'count', (select count(*) from public.interview_progress x, win where x.last_practiced_at >= win.since)),
      jsonb_build_object('label', 'AI requests',         'count', (select count(*) from public.api_usage x, win where x.called_at >= win.since)),
      jsonb_build_object('label', 'Comments',            'count', (select count(*) from public.post_comments x, win where x.created_at >= win.since))
    ),
    'health', jsonb_build_object(
      'liveJobs',       (select count(*) from public.scraped_jobs where expires_at > now()),
      'jobsUpdatedAt',  (select max(last_seen_at) from public.scraped_jobs),
      'errors',         (select count(*) from public.error_logs x, win where x.created_at >= win.since),
      'pendingReports', (select count(*) from public.scam_reports where status = 'pending')
    )
  );
$$;

revoke all on function public.admin_site_stats(integer) from public, anon, authenticated;
grant execute on function public.admin_site_stats(integer) to service_role;
