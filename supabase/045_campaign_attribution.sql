-- 045_campaign_attribution.sql
-- Which channel brought each visit, sign-up, saved job and application.
-- Do not apply this from an agent session — humans run migrations.
-- Additive and safe to re-run. Works before or after 043; confirmed
-- applications are counted once 043 is in place.
--
-- How things are counted:
--   * A visit is one consented browser-tab session (page_views.session_id). It
--     belongs to the source on its first page view. Null means Direct.
--   * An account belongs to the last non-direct source seen in the 30 days
--     before it was created. One row per account, written once, never replaced.
--   * Accounts are the ones created in the period. Their saves and applications
--     are everything they have done since, so each step is part of the last.
begin;

-- ── Source of each new account ─────────────────────────────────────────────
-- A separate table, so profiles needs no new client-writable columns (see 041).
-- Written only by /api/auth/attribution, after its consent and account-age checks.
create table if not exists public.signup_attribution (
  user_id    uuid        primary key references public.profiles(id) on delete cascade,
  tag        text        check (char_length(tag) between 1 and 200), -- same values as page_views.referrer
  touched_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- ── Apply links opened ─────────────────────────────────────────────────────
-- Opening a link is not an application: confirmed submissions stay in
-- job_applications (043). One row per job per visit. No user ID, and the job's
-- address is stored only as a SHA-256 hash.
create table if not exists public.apply_clicks (
  session_id text        not null check (char_length(session_id) between 32 and 64),
  job_key    text        not null check (job_key ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (session_id, job_key)
);

create index if not exists apply_clicks_created_at_idx on public.apply_clicks (created_at desc);

alter table public.signup_attribution enable row level security;
alter table public.apply_clicks       enable row level security;

revoke all on public.signup_attribution, public.apply_clicks from public, anon, authenticated;
grant select, insert on public.signup_attribution, public.apply_clicks to service_role;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'signup_attribution') then
    create policy "Service role only" on public.signup_attribution to service_role using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'apply_clicks') then
    create policy "Service role only" on public.apply_clicks to service_role using (true) with check (true);
  end if;
end $$;

-- ── Report ─────────────────────────────────────────────────────────────────
-- Returns totals per source, never identities. Same Brisbane days as admin_site_stats (042).
create or replace function public.admin_channel_stats(p_days integer default 30)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with cfg as (
    select greatest(1, least(coalesce(p_days, 30), 365)) as n
  ), win as (
    select n, ((now() at time zone 'Australia/Brisbane')::date - (n - 1))::timestamp
              at time zone 'Australia/Brisbane' as since
    from cfg
  ), visits as (
    select v.session_id, bool_or(v.path = '/jobs' or v.path like '/jobs/%') as jobs
    from public.page_views v, win where v.created_at >= win.since group by v.session_id
  ), entry as (
    select distinct on (v.session_id) v.session_id, v.referrer as tag
    from public.page_views v join visits using (session_id)
    order by v.session_id, v.created_at, v.id
  ), clicks as (
    select c.session_id, count(*) as n
    from public.apply_clicks c, win where c.created_at >= win.since group by c.session_id
  ), cohort as (
    select p.id, a.user_id is not null as linked, a.tag
    from public.profiles p cross join win left join public.signup_attribution a on a.user_id = p.id
    where p.created_at >= win.since
  ), saves as (
    select s.user_id, count(*) as n, count(*) filter (where s.created_at >= win.since) as recent
    from public.saved_jobs s, win group by s.user_id
  ), apps as (
    -- Read through jsonb so this also works before 043 adds "confirmed".
    select j.user_id,
           count(*) filter (where j.confirmed) as confirmed,
           count(*) filter (where not j.confirmed) as unconfirmed,
           count(*) filter (where j.confirmed and j.applied_at >= win.since) as recent
    from (select a.user_id, a.applied_at, coalesce((to_jsonb(a) ->> 'confirmed')::boolean, false) as confirmed
          from public.job_applications a) j, win
    group by j.user_id
  ), parts as (
    select true as linked, e.tag, 1 as visits, v.jobs::int as jobs,
           (c.n is not null)::int as apply_visits, coalesce(c.n, 0) as apply_clicks,
           0 as signups, 0 as savers, 0 as saves, 0 as applicants, 0 as confirmed, 0 as unconfirmed
    from entry e join visits v using (session_id) left join clicks c using (session_id)
    union all
    select m.linked, m.tag, 0, 0, 0, 0,
           1, (s.n is not null)::int, coalesce(s.n, 0),
           (coalesce(a.confirmed, 0) > 0)::int, coalesce(a.confirmed, 0), coalesce(a.unconfirmed, 0)
    from cohort m left join saves s on s.user_id = m.id left join apps a on a.user_id = m.id
  ), top_tags as (
    -- Anyone can invent utm values, so keep the 200 largest and fold the rest.
    select tag from parts where linked and tag is not null
    group by tag order by sum(signups) desc, sum(visits) desc, tag limit 199
  ), totals as (
    select linked,
           case when tag is null or tag in (select t.tag from top_tags t) then tag else '(other)' end as tag,
           jsonb_build_object(
             'visits', sum(visits), 'jobs', sum(jobs), 'applyVisits', sum(apply_visits), 'applyClicks', sum(apply_clicks),
             'signups', sum(signups), 'savers', sum(savers), 'saves', sum(saves),
             'applicants', sum(applicants), 'confirmed', sum(confirmed), 'unconfirmed', sum(unconfirmed)) as counts
    from parts group by 1, 2
  )
  select jsonb_build_object(
    'days', (select n from win),
    'confirmations', exists (
      select 1 from pg_catalog.pg_attribute
      where attrelid = 'public.job_applications'::regclass and attname = 'confirmed' and not attisdropped),
    'signupsSince', (select min(created_at) from public.signup_attribution),
    'clicksSince',  (select min(created_at) from public.apply_clicks),
    'rows',     (select coalesce(jsonb_agg(jsonb_build_object('tag', tag) || counts), '[]') from totals where linked),
    'unlinked', (select counts from totals where not linked),
    -- Activity in the period by people who joined before it, so totals still add up.
    'earlier',  (select jsonb_build_object(
                   'savers', count(*) filter (where s.recent > 0), 'saves', coalesce(sum(s.recent), 0),
                   'applicants', count(*) filter (where a.recent > 0), 'confirmed', coalesce(sum(a.recent), 0))
                 from public.profiles p cross join win
                 left join saves s on s.user_id = p.id left join apps a on a.user_id = p.id
                 where p.created_at < win.since)
  );
$$;

revoke all on function public.admin_channel_stats(integer) from public, anon, authenticated;
grant execute on function public.admin_channel_stats(integer) to service_role;

commit;

-- Let the API see the new objects straight away.
notify pgrst, 'reload schema';
