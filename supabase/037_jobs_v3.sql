-- 037_jobs_v3.sql — one jobs table, newest first.
--
-- All job sources (employer ATS boards, ACS, Adzuna, JSearch, remote boards)
-- are now ingested into scraped_jobs by scripts/scrape-au-jobs.ts, and
-- /api/jobs reads only this table. These columns let the API filter and sort
-- without re-parsing text on every request.
--
-- Additive except one relaxation: `created` becomes nullable, because some
-- sources give no trustworthy posting date. Those rows sort by first_seen_at
-- instead (see posted_at) rather than pretending they were posted "now" on
-- every scrape.

alter table public.scraped_jobs
  alter column created drop not null;

alter table public.scraped_jobs
  add column if not exists first_seen_at   timestamptz not null default now(),
  add column if not exists last_seen_at    timestamptz not null default now(),
  add column if not exists state           text,
  add column if not exists is_remote       boolean not null default false,
  add column if not exists work_rights     text not null default 'unspecified',
  add column if not exists employment_type text,
  add column if not exists publisher       text;

-- Effective posting date: the source's date when it has one, else when we first saw it.
alter table public.scraped_jobs
  add column if not exists posted_at timestamptz
    generated always as (coalesce(created, first_seen_at)) stored;

alter table public.scraped_jobs
  drop constraint if exists scraped_jobs_state_check,
  add constraint scraped_jobs_state_check
    check (state is null or state in ('NSW','VIC','QLD','WA','SA','TAS','ACT','NT'));

alter table public.scraped_jobs
  drop constraint if exists scraped_jobs_work_rights_check,
  add constraint scraped_jobs_work_rights_check
    check (work_rights in ('clearance','citizen_pr','sponsorship','work_rights','unspecified'));

alter table public.scraped_jobs
  drop constraint if exists scraped_jobs_seniority_check,
  add constraint scraped_jobs_seniority_check
    check (seniority is null or seniority in ('intern','graduate','junior','mid','senior','lead'));

-- Newest-first listing is the default query.
create index if not exists idx_scraped_jobs_posted      on public.scraped_jobs (posted_at desc, id);
create index if not exists idx_scraped_jobs_state       on public.scraped_jobs (state);
create index if not exists idx_scraped_jobs_work_rights on public.scraped_jobs (work_rights);
create index if not exists idx_scraped_jobs_seniority   on public.scraped_jobs (seniority);
create index if not exists idx_scraped_jobs_salary_min  on public.scraped_jobs (salary_min) where salary_min is not null;

-- Keyword search uses ILIKE on title / company.
create extension if not exists pg_trgm with schema extensions;
create index if not exists idx_scraped_jobs_title_trgm
  on public.scraped_jobs using gin (title extensions.gin_trgm_ops);
create index if not exists idx_scraped_jobs_company_trgm
  on public.scraped_jobs using gin (company extensions.gin_trgm_ops);

-- RLS unchanged: public read ("Anyone can read scraped jobs"); writes only via
-- the service role, which bypasses RLS (see 036_scraped_jobs_rls_fix.sql).
