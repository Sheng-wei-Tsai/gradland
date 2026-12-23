-- 043_job_outcomes.sql
-- Confirmed applications, stage history, and full saved-search filters.
-- Backward compatible: existing columns stay; new columns are nullable or
-- defaulted. Legacy application rows stay unconfirmed until the owner confirms.
-- Do not apply this from an agent session — humans run migrations.

begin;

-- ── Applications: confirmation + stage dates ────────────────────────────────

alter table public.job_applications add column if not exists confirmed boolean not null default false;
alter table public.job_applications add column if not exists source text;
alter table public.job_applications add column if not exists networking_result text
  check (networking_result in ('none','waiting','clarified','feedback','introduced','referred','unhelpful'));
alter table public.job_applications add column if not exists role_fit text not null default 'unknown';
alter table public.job_applications add column if not exists interview_at timestamptz;
alter table public.job_applications add column if not exists offer_at timestamptz;
alter table public.job_applications add column if not exists accepted_at timestamptz;
alter table public.job_applications add column if not exists started_at timestamptz;
alter table public.job_applications add column if not exists rejected_at timestamptz;
alter table public.job_applications add column if not exists withdrawn_at timestamptz;
alter table public.job_applications add column if not exists ever_interviewed boolean not null default false;
alter table public.job_applications add column if not exists ever_offered boolean not null default false;
alter table public.job_applications add column if not exists ever_accepted boolean not null default false;
alter table public.job_applications add column if not exists ever_started boolean not null default false;

-- Existing rows were written on apply-link click. Keep them, mark unconfirmed.
update public.job_applications
   set confirmed = false
 where confirmed is distinct from true;

-- Current interview rows have an interview record; do not infer interview from offer.
update public.job_applications
   set ever_interviewed = true,
       interview_at = coalesce(interview_at, updated_at, applied_at)
 where status = 'interview'
   and ever_interviewed = false;

update public.job_applications
   set ever_offered = true,
       offer_at = coalesce(offer_at, updated_at, applied_at)
 where status in ('offer', 'accepted', 'started')
   and ever_offered = false;

-- Retain every legacy record, including notes. Only confirmed submissions
-- participate in deduplication. A second confirmation cannot replace the first.
create unique index if not exists job_applications_user_job_key
  on public.job_applications (user_id, job_id) where confirmed;

create index if not exists job_applications_user_status_idx
  on public.job_applications (user_id, status);

create index if not exists job_applications_user_confirmed_idx
  on public.job_applications (user_id, confirmed);

-- ── Stage history ──────────────────────────────────────────────────────────

create table if not exists public.job_application_events (
  id              uuid default gen_random_uuid() primary key,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  application_id  uuid references public.job_applications(id) on delete cascade not null,
  job_id          text not null,
  stage           text not null,
  occurred_at     timestamptz not null default now(),
  created_at      timestamptz not null default now()
);

alter table public.job_application_events enable row level security;

drop policy if exists "Users can view own application events" on public.job_application_events;
create policy "Users can view own application events"
  on public.job_application_events for select using (auth.uid() = user_id);

revoke all on public.job_application_events from public, anon, authenticated;
grant select on public.job_application_events to authenticated;
grant all on public.job_application_events to service_role;

-- Keep stage and event in the same transaction, including concurrent changes.
create or replace function public.track_application_event()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.job_application_events(user_id,application_id,job_id,stage)
      values(new.user_id,new.id,new.job_id,new.status);
  elsif new.confirmed and not old.confirmed then
    insert into public.job_application_events(user_id,application_id,job_id,stage)
      values(new.user_id,new.id,new.job_id,'confirmed');
  end if;
  return new;
end;
$$;
revoke all on function public.track_application_event() from public,anon,authenticated;
drop trigger if exists track_application_event on public.job_applications;
create trigger track_application_event after insert or update of status, confirmed
  on public.job_applications for each row execute function public.track_application_event();

create index if not exists job_application_events_application_idx
  on public.job_application_events (application_id, occurred_at);

create index if not exists job_application_events_user_idx
  on public.job_application_events (user_id, occurred_at desc);

-- Seed one event per existing application from its current status. Interview
-- is not inferred for offer/accepted/started rows.
insert into public.job_application_events (user_id, application_id, job_id, stage, occurred_at)
select a.user_id, a.id, a.job_id, a.status, coalesce(a.updated_at, a.applied_at, now())
  from public.job_applications a
 where not exists (
   select 1 from public.job_application_events e where e.application_id = a.id
 );

-- ── Saved searches: full filter snapshot ───────────────────────────────────

alter table public.job_alerts add column if not exists filters jsonb;
alter table public.job_alerts add column if not exists entry boolean default false;
alter table public.job_alerts add column if not exists rights text;
alter table public.job_alerts add column if not exists employment_type text;
alter table public.job_alerts add column if not exists remote boolean default false;
alter table public.job_alerts add column if not exists posted_days integer;
alter table public.job_alerts add column if not exists salary_min integer;
alter table public.job_alerts add column if not exists sort text;

commit;
