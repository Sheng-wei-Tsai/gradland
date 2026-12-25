-- 047_githot_videos.sql
-- Metadata registry for private Cloudflare R2 GitHot walkthrough videos.
-- Do not apply this from an agent session -- humans run migrations.
-- Additive and safe to re-run (idempotent).
--
-- Access model (least privilege):
--   * Writes: service_role only (local ingest CLI via SUPABASE_SERVICE_ROLE_KEY).
--     No DELETE grant is issued; retire videos by setting status = 'archived'.
--   * Public reads: anon and authenticated may read only safe public columns
--     on verified, ready rows (and via public.public_githot_videos).
--     Private storage coordinates (r2_bucket, r2_object_key, etag) and non-ready
--     rows (uploading, failed, archived) are never exposed to clients.
--   * Integrity guard: status = 'ready' requires verified_at IS NOT NULL.

begin;

create table if not exists public.githot_videos (
  slug             text        primary key
                               check (slug ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+$' and char_length(slug) <= 120),
  issue_slug       text        not null
                               check (issue_slug ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  repo_full_name   text        check (repo_full_name is null or char_length(repo_full_name) between 3 and 200),
  title            text        not null
                               check (char_length(title) between 1 and 200),
  status           text        not null default 'uploading'
                               check (status in ('uploading', 'ready', 'failed', 'archived')),
  storage_backend  text        not null default 'r2'
                               check (storage_backend in ('r2', 'local')),
  r2_bucket        text        not null
                               check (char_length(r2_bucket) between 1 and 120),
  r2_object_key    text        not null unique
                               check (r2_object_key ~ '^githot/[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+\.mp4$' and char_length(r2_object_key) <= 160),
  content_type     text        not null default 'video/mp4'
                               check (content_type = 'video/mp4'),
  size_bytes       bigint      not null check (size_bytes > 0),
  sha256           text        not null check (sha256 ~ '^[0-9a-f]{64}$'),
  etag             text        check (etag is null or char_length(etag) <= 128),
  duration_seconds integer     check (duration_seconds is null or duration_seconds > 0),
  verified_at      timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint githot_videos_ready_requires_verification
    check (status <> 'ready' or verified_at is not null),
  constraint githot_videos_issue_matches_slug
    check (left(slug, 10) = issue_slug),
  constraint githot_key_matches_slug check (r2_object_key = 'githot/' || slug || '.mp4')
);

create index if not exists githot_videos_issue_status_idx
  on public.githot_videos (issue_slug, status);

create index if not exists githot_videos_status_updated_idx
  on public.githot_videos (status, updated_at desc);

alter table public.githot_videos enable row level security;

revoke all on public.githot_videos from public, anon, authenticated;
grant select (
  slug, issue_slug, repo_full_name, title, status, storage_backend, content_type,
  size_bytes, sha256, duration_seconds, verified_at, created_at, updated_at
) on public.githot_videos to anon, authenticated;
revoke all on public.githot_videos from service_role;
grant select, insert, update on public.githot_videos to service_role;

drop policy if exists "Public can read ready GitHot videos" on public.githot_videos;
create policy "Public can read ready GitHot videos"
  on public.githot_videos
  for select
  to anon, authenticated
  using (status = 'ready' and verified_at is not null);

drop policy if exists "Service role manages GitHot videos" on public.githot_videos;
create policy "Service role manages GitHot videos"
  on public.githot_videos
  for all
  to service_role
  using (true)
  with check (true);

drop view if exists public.public_githot_videos;
create view public.public_githot_videos
  with (security_invoker = true)
as
  select
    slug, issue_slug, repo_full_name, title, status, storage_backend, content_type,
    size_bytes, sha256, duration_seconds, verified_at, created_at, updated_at
  from public.githot_videos
  where status = 'ready'
    and verified_at is not null;

revoke all on public.public_githot_videos from public, anon, authenticated;
revoke all on public.public_githot_videos from service_role;
grant select on public.public_githot_videos to anon, authenticated, service_role;

commit;

notify pgrst, 'reload schema';
