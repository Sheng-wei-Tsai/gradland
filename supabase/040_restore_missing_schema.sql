-- Restore missing 021-030 objects. 039 already handles job listings.
begin;

alter table public.profiles add column if not exists deleted_at timestamptz;
alter table public.profiles enable row level security;
-- 030 ORs its permissive policy with the existing owner checks.
drop policy if exists "Hide deleted profiles from normal reads" on public.profiles;

-- A table-wide UPDATE grant also covers new columns. Only the account
-- deletion service may set the marker (after billing/comment handling).
-- Restrictive policies intersect with, and never expand, existing access.
drop policy if exists profiles_active_insert on public.profiles;
create policy profiles_active_insert on public.profiles as restrictive
  for insert to anon, authenticated with check (deleted_at is null);
drop policy if exists profiles_active_update on public.profiles;
create policy profiles_active_update on public.profiles as restrictive
  for update to anon, authenticated using (deleted_at is null) with check (deleted_at is null);

-- Unique cache keys already provide the indexes for lookups and upserts.
create table if not exists public.interview_questions_cache (
  id         bigserial primary key,
  role_id    text unique not null,
  questions  jsonb       not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cover_letter_fragments_cache (
  id                 bigserial primary key,
  cache_key          text unique not null,
  cover_letter_text  text        not null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

CREATE TABLE IF NOT EXISTS public.stripe_events (
  event_id       text        PRIMARY KEY,
  event_type     text        NOT NULL,
  processed_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS stripe_events_processed_at_idx
  ON public.stripe_events (processed_at);

CREATE TABLE IF NOT EXISTS public.rate_limits (
  key    text        NOT NULL,
  bucket timestamptz NOT NULL,
  count  int         NOT NULL DEFAULT 1,
  PRIMARY KEY (key, bucket)
);

CREATE INDEX IF NOT EXISTS rate_limits_bucket_idx
  ON public.rate_limits (bucket);

CREATE TABLE IF NOT EXISTS public.anonymous_profiles (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_title  text        NOT NULL CHECK (char_length(role_title) BETWEEN 1 AND 100),
  visa_type   text        NOT NULL CHECK (visa_type IN ('485','482','student','pr','citizen','other')),
  skills      text[]      NOT NULL DEFAULT '{}',
  city        text        NOT NULL CHECK (city IN ('Sydney','Melbourne','Brisbane','Perth','Adelaide','Canberra','Other')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

alter table public.anonymous_profiles
  add column if not exists is_hired      boolean not null default false,
  add column if not exists hired_company text    check (char_length(hired_company) <= 100),
  add column if not exists hired_skills  text[]  not null default '{}',
  add column if not exists hired_message text    check (char_length(hired_message) <= 280);

-- Partial index: only index the rows that appear on the referral board
create index if not exists anonymous_profiles_is_hired_idx
  on public.anonymous_profiles (updated_at desc)
  where is_hired = true;

CREATE INDEX IF NOT EXISTS anonymous_profiles_city_idx
  ON public.anonymous_profiles (city);
CREATE INDEX IF NOT EXISTS anonymous_profiles_visa_type_idx
  ON public.anonymous_profiles (visa_type);

create index if not exists anonymous_profiles_updated_idx on public.anonymous_profiles (updated_at desc);

CREATE TABLE IF NOT EXISTS public.network_messages (
  id                uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id         uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id      uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_profile_id uuid        REFERENCES public.anonymous_profiles(id) ON DELETE SET NULL,
  content           text        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  read_at           timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (sender_id <> recipient_id)
);

CREATE INDEX IF NOT EXISTS network_messages_recipient_idx
  ON public.network_messages (recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS network_messages_sender_idx
  ON public.network_messages (sender_id, created_at DESC);

create index if not exists network_messages_sender_profile_idx on public.network_messages (sender_profile_id);

CREATE TABLE IF NOT EXISTS public.dm_messages (
  id                   uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_profile_id    uuid        NOT NULL REFERENCES public.anonymous_profiles(id) ON DELETE CASCADE,
  recipient_profile_id uuid        NOT NULL REFERENCES public.anonymous_profiles(id) ON DELETE CASCADE,
  content              text        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  created_at           timestamptz NOT NULL DEFAULT now(),
  read_at              timestamptz,
  deleted_by_sender    boolean     NOT NULL DEFAULT false,
  deleted_by_recipient boolean     NOT NULL DEFAULT false,
  CONSTRAINT dm_no_self_message CHECK (sender_profile_id <> recipient_profile_id)
);

CREATE INDEX IF NOT EXISTS dm_messages_sender_idx
  ON public.dm_messages (sender_profile_id, created_at DESC);
CREATE INDEX IF NOT EXISTS dm_messages_recipient_idx
  ON public.dm_messages (recipient_profile_id, created_at DESC);
CREATE INDEX IF NOT EXISTS dm_messages_thread_idx
  ON public.dm_messages (sender_profile_id, recipient_profile_id, created_at DESC);

-- Supabase defaults include table, sequence and function grants. BYPASSRLS
-- alone does not give service_role object privileges.
alter table public.interview_questions_cache enable row level security;
alter table public.cover_letter_fragments_cache enable row level security;
alter table public.stripe_events enable row level security;
alter table public.rate_limits enable row level security;
alter table public.anonymous_profiles enable row level security;
alter table public.network_messages enable row level security;
alter table public.dm_messages enable row level security;

revoke all on
  public.interview_questions_cache,
  public.cover_letter_fragments_cache,
  public.stripe_events,
  public.rate_limits,
  public.anonymous_profiles,
  public.network_messages,
  public.dm_messages
from public, anon, authenticated;
grant select, insert, update, delete on
  public.interview_questions_cache,
  public.cover_letter_fragments_cache,
  public.stripe_events,
  public.rate_limits,
  public.anonymous_profiles,
  public.network_messages,
  public.dm_messages
to service_role;
revoke all on sequence public.interview_questions_cache_id_seq,
  public.cover_letter_fragments_cache_id_seq from public, anon, authenticated;
grant usage on sequence public.interview_questions_cache_id_seq,
  public.cover_letter_fragments_cache_id_seq to service_role;

drop policy if exists "No direct access to interview_questions_cache" on public.interview_questions_cache;
create policy "No direct access to interview_questions_cache" on public.interview_questions_cache for all using (false);
drop policy if exists "No direct access to cover_letter_fragments_cache" on public.cover_letter_fragments_cache;
create policy "No direct access to cover_letter_fragments_cache" on public.cover_letter_fragments_cache for all using (false);
drop policy if exists "No direct access to stripe_events" on public.stripe_events;
create policy "No direct access to stripe_events" on public.stripe_events for all using (false);
drop policy if exists "No direct access to rate_limits" on public.rate_limits;
create policy "No direct access to rate_limits" on public.rate_limits for all using (false);

-- The caller already has the required rights. No elevated execution needed.
create or replace function public.increment_rate_limit(p_key text, p_bucket timestamptz)
returns integer language sql security invoker set search_path = '' as $$
  insert into public.rate_limits as r (key, bucket) values (p_key, p_bucket)
  on conflict (key, bucket) do update set count = r.count + 1
  returning count;
$$;

create or replace function public.cleanup_rate_limits()
returns void language sql security invoker set search_path = '' as $$
  delete from public.rate_limits where bucket < now() - interval '2 hours';
$$;

revoke all on function public.increment_rate_limit(text, timestamptz), public.cleanup_rate_limits()
  from public, anon, authenticated;
grant execute on function public.increment_rate_limit(text, timestamptz), public.cleanup_rate_limits()
  to service_role;

-- Remove legacy write policies as well as table grants.
drop policy if exists "Public read on anonymous_profiles" on public.anonymous_profiles;
drop policy if exists "Users insert own anonymous_profile" on public.anonymous_profiles;
drop policy if exists "Users update own anonymous_profile" on public.anonymous_profiles;
drop policy if exists "Users delete own anonymous_profile" on public.anonymous_profiles;
drop policy if exists "Sender can insert message" on public.network_messages;
drop policy if exists "Parties can read messages" on public.network_messages;
drop policy if exists "Recipient can mark read" on public.network_messages;
drop policy if exists "dm_users_read_own_messages" on public.dm_messages;
drop policy if exists "dm_users_send_messages" on public.dm_messages;
drop policy if exists "dm_users_update_own_messages" on public.dm_messages;

-- Directory, partner and referral reads. Even filtering by user_id needs
-- SELECT on it, so owner lookups and mutations use verified server identity.
create policy "Public read on anonymous_profiles" on public.anonymous_profiles
  for select to anon, authenticated using (true);
grant select (id, role_title, visa_type, skills, city, created_at, updated_at,
  is_hired, hired_company, hired_skills, hired_message)
  on public.anonymous_profiles to anon, authenticated;

-- /network only counts unread legacy messages received by the current user.
drop policy if exists "Unread inbox count" on public.network_messages;
create policy "Unread inbox count" on public.network_messages
  for select to authenticated using (recipient_id = (select auth.uid()) and read_at is null);
grant select (id, recipient_id, read_at) on public.network_messages to authenticated;

-- DM policies need the private mapping. No caller-supplied identity, no
-- reverse lookup, and no owner UUID in the result.
create or replace function public.current_anonymous_profile_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select id from public.anonymous_profiles where user_id = auth.uid();
$$;
revoke all on function public.current_anonymous_profile_id() from public, anon, authenticated;
grant execute on function public.current_anonymous_profile_id() to authenticated, service_role;

create policy "dm_users_read_own_messages" on public.dm_messages
  for select to authenticated using (
    (select public.current_anonymous_profile_id()) in (sender_profile_id, recipient_profile_id)
  );
create policy "dm_users_update_own_messages" on public.dm_messages
  for update to authenticated
  using (recipient_profile_id = (select public.current_anonymous_profile_id()) and read_at is null)
  with check (recipient_profile_id = (select public.current_anonymous_profile_id()) and read_at is not null);
grant select (id, sender_profile_id, recipient_profile_id, content, created_at,
  read_at, deleted_by_sender, deleted_by_recipient), update (read_at)
  on public.dm_messages to authenticated;

commit;
