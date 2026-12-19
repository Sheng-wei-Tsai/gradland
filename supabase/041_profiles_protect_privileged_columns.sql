-- 041_profiles_protect_privileged_columns.sql
--
-- "Users can update own profile" limits which ROW a user can change, not which
-- COLUMNS. With Supabase's default table-wide grants any signed-in user could
-- set their own role to 'admin' (requireAdmin() trusts it), point
-- stripe_customer_id at another customer, or extend subscription_expires_at.
--
-- Clients keep only the columns they need to write. Everything else on
-- profiles is written by the service role (onboarding, Stripe, admin, deletion)
-- or by the handle_new_user trigger. Own-row RLS policies are unchanged.
begin;

revoke insert, update, delete, truncate on public.profiles from public, anon, authenticated;

-- InterviewSession upserts { id, interview_xp, interview_level }. An upsert
-- needs INSERT and UPDATE on every column it sends, including id; RLS still
-- pins id to auth.uid().
grant insert (id, interview_xp, interview_level) on public.profiles to authenticated;
grant update (id, full_name, avatar_url, interview_xp, interview_level) on public.profiles to authenticated;

commit;
