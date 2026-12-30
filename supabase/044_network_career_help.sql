begin;
-- 044: career-help fields, optional visa display, and voluntary success stories.
-- 043 is reserved for the jobs/alerts/work-rights/dashboard application work.
-- Cover-letter shared cache stays unused; this migration does not drop it.

alter table public.anonymous_profiles
  add column if not exists show_visa boolean not null default false,
  add column if not exists help_intent text not null default 'open',
  add column if not exists willing_answer boolean not null default true,
  add column if not exists willing_review_work boolean not null default false,
  add column if not exists willing_help_job boolean not null default false;

alter table public.anonymous_profiles
  drop constraint if exists anonymous_profiles_help_intent_check;
alter table public.anonymous_profiles
  add constraint anonymous_profiles_help_intent_check
  check (help_intent in ('open', 'ask_role', 'practice', 'portfolio', 'offer_help'));

create table if not exists public.network_success_stories (
  id               uuid        default gen_random_uuid() primary key,
  user_id          uuid        not null references public.profiles(id) on delete cascade,
  role_title       text        not null check (char_length(role_title) between 1 and 100),
  city             text        not null check (city in ('Sydney','Melbourne','Brisbane','Perth','Adelaide','Canberra','Other')),
  channel          text        not null check (channel in ('job_board','alumni','meetup','peer','direct_employer','other')),
  practical_steps  text        not null check (char_length(practical_steps) between 20 and 1200),
  consent_publish  boolean     not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists network_success_stories_published_idx
  on public.network_success_stories (updated_at desc)
  where consent_publish = true;

create index if not exists network_success_stories_user_idx
  on public.network_success_stories (user_id, updated_at desc);

alter table public.network_success_stories enable row level security;

revoke all on public.network_success_stories from public, anon, authenticated;
grant select (id, role_title, city, channel, practical_steps, consent_publish, created_at, updated_at)
  on public.network_success_stories to anon, authenticated;
grant select, insert, update, delete on public.network_success_stories to service_role;

drop policy if exists "Public read published success stories" on public.network_success_stories;
create policy "Public read published success stories"
  on public.network_success_stories for select
  using (consent_publish = true or auth.uid() = user_id);

drop policy if exists "Users insert own success stories" on public.network_success_stories;
create policy "Users insert own success stories"
  on public.network_success_stories for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own success stories" on public.network_success_stories;
create policy "Users update own success stories"
  on public.network_success_stories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own success stories" on public.network_success_stories;
create policy "Users delete own success stories"
  on public.network_success_stories for delete
  using (auth.uid() = user_id);

-- The directory must never return an owner ID or an undisclosed visa.
alter table public.anonymous_profiles add column if not exists public_visa_type text
  generated always as (case when show_visa then visa_type end) stored;
revoke select on public.anonymous_profiles from public, anon, authenticated;
revoke select (user_id, visa_type) on public.anonymous_profiles from public, anon, authenticated;
grant select (id, role_title, public_visa_type, skills, city, created_at, updated_at,
  is_hired, hired_company, hired_skills, hired_message, show_visa, help_intent,
  willing_answer, willing_review_work, willing_help_job)
  on public.anonymous_profiles to anon, authenticated;
commit;
