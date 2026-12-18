-- 038_resume_analyses_rubric.sql
--
-- The resume analyser now scores with a deterministic, versioned rubric
-- (lib/resume/rubric.ts). Store which rubric version and target role produced
-- each score, plus per-criterion points, so a user's progress is compared
-- like for like ("+12 since last time: quantified bullets 4 → 12 of 12").
--
-- No resume text or quotes are stored — only criterion ids and points.

alter table public.resume_analyses
  add column if not exists rubric_version text,
  add column if not exists target_role    text,
  add column if not exists criteria       jsonb;

create index if not exists idx_resume_analyses_user_time
  on public.resume_analyses (user_id, analysed_at desc);

-- RLS unchanged: users read and insert only their own rows (013_resume_analyses.sql).
