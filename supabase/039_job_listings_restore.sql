-- 039_job_listings_restore.sql — restore the featured (paid) job listings schema.
--
-- 020_job_listings.sql and 028_job_listings_rls.sql were never applied to
-- production (nor were most of 021-030; why is not known), so the post-a-role
-- flow, /api/jobs/listings, the admin queue and the expiry cron all hit a
-- missing relation. This migration is idempotent: it creates whatever is
-- missing and is a no-op where 020/028 already ran.
--
-- Access model:
--   * Writes: service role only (Stripe webhook, admin API, expiry cron) —
--     bypasses RLS, no write policies needed.
--   * Public reads: only through public.public_job_listings, which shows
--     active, unexpired rows and never contact_email / stripe_session_id.
--     The view is security_invoker (no SECURITY DEFINER view), so anon /
--     authenticated get a column-level SELECT grant that omits private
--     columns, plus an RLS policy limited to live rows.

create table if not exists public.job_listings (
  id                uuid        default gen_random_uuid() primary key,
  company           text        not null,
  logo_url          text,
  title             text        not null,
  location          text        not null check (location in ('Sydney','Melbourne','Brisbane','Remote','Hybrid')),
  job_type          text        not null check (job_type in ('Full-time','Contract','Graduate')),
  description       text        not null,
  apply_url         text        not null,
  salary            text,
  contact_email     text        not null,
  status            text        not null default 'active' check (status in ('pending','active','expired')),
  stripe_session_id text,
  posted_at         timestamptz not null default now(),
  expires_at        timestamptz not null,
  created_at        timestamptz not null default now()
);

create index if not exists job_listings_status_expires_idx
  on public.job_listings (status, expires_at);
create index if not exists job_listings_posted_idx
  on public.job_listings (posted_at desc);
-- Stripe can redeliver checkout.session.completed; one listing per session.
create unique index if not exists job_listings_stripe_session_uidx
  on public.job_listings (stripe_session_id) where stripe_session_id is not null;

alter table public.job_listings enable row level security;

-- 028 created a deny-all policy; replace it with a live-rows-only read policy.
drop policy if exists "No direct access to job_listings" on public.job_listings;
drop policy if exists "Public can read live job listings" on public.job_listings;
create policy "Public can read live job listings"
  on public.job_listings
  for select
  to anon, authenticated
  using (status = 'active' and expires_at > now());

-- Column-level privileges: private columns are never readable by clients.
revoke all on public.job_listings from anon, authenticated;
grant select (
  id, company, logo_url, title, location, job_type, description,
  apply_url, salary, status, expires_at, posted_at, created_at
) on public.job_listings to anon, authenticated;

-- Recreate the view as security_invoker (028 defined it security_invoker=false).
drop view if exists public.public_job_listings;
create view public.public_job_listings
  with (security_invoker = true)
as
  select
    id, company, logo_url, title, location, job_type, description,
    apply_url, salary, status, expires_at, posted_at, created_at
  from public.job_listings
  where status = 'active'
    and expires_at > now();

grant select on public.public_job_listings to anon, authenticated, service_role;
