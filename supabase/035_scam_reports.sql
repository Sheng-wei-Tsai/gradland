-- Recruitment-scam reports from signed-in users, published only after admin review.
--
-- Reporters can insert and read their own reports. Nobody reads other users'
-- reports directly: the public sees an aggregated view of APPROVED reports with
-- no reporter identity and no free-text description (which may contain the
-- reporter's personal details). Admin review uses the service role.

CREATE TABLE IF NOT EXISTS public.scam_reports (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id      uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_email     text        NOT NULL CHECK (char_length(sender_email) BETWEEN 6 AND 254 AND sender_email = lower(sender_email)),
  sender_name      text        CHECK (sender_name IS NULL OR char_length(sender_name) <= 120),
  claimed_company  text        CHECK (claimed_company IS NULL OR char_length(claimed_company) <= 120),
  channel          text        NOT NULL DEFAULT 'email' CHECK (channel IN ('email', 'linkedin', 'whatsapp', 'sms', 'other')),
  red_flags        text[]      NOT NULL DEFAULT '{}' CHECK (
                                 red_flags <@ ARRAY['free_email', 'no_company', 'upfront_payment', 'personal_documents',
                                                    'off_platform_chat', 'too_good', 'generic_message', 'no_interview']::text[]
                                 AND cardinality(red_flags) <= 8),
  description      text        NOT NULL CHECK (char_length(description) BETWEEN 20 AND 2000),
  status           text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_at      timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (reporter_id, sender_email)
);

ALTER TABLE public.scam_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users insert their own pending reports"
  ON public.scam_reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id AND status = 'pending' AND reviewed_at IS NULL);

CREATE POLICY "Users read their own reports"
  ON public.scam_reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- No UPDATE or DELETE policies: users cannot approve or edit reports.
-- Account deletion removes a user's reports via ON DELETE CASCADE.

CREATE INDEX IF NOT EXISTS scam_reports_sender_email_idx ON public.scam_reports (sender_email);
CREATE INDEX IF NOT EXISTS scam_reports_status_created_idx ON public.scam_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS scam_reports_reporter_idx ON public.scam_reports (reporter_id);

-- Public, aggregated view of approved reports. security_invoker=false so anon
-- callers can read through RLS; it exposes no reporter id and no description.
CREATE OR REPLACE VIEW public.public_scam_alerts
  WITH (security_invoker = false)
AS
  SELECT
    r.sender_email,
    count(*)::int                                                         AS report_count,
    ARRAY(SELECT DISTINCT f FROM public.scam_reports r2, unnest(r2.red_flags) AS f
          WHERE r2.sender_email = r.sender_email AND r2.status = 'approved' ORDER BY f) AS red_flags,
    ARRAY(SELECT DISTINCT r3.claimed_company FROM public.scam_reports r3
          WHERE r3.sender_email = r.sender_email AND r3.status = 'approved'
            AND r3.claimed_company IS NOT NULL ORDER BY r3.claimed_company)  AS claimed_companies,
    min(r.created_at)                                                     AS first_reported_at,
    max(r.created_at)                                                     AS last_reported_at
  FROM public.scam_reports r
  WHERE r.status = 'approved'
  GROUP BY r.sender_email;

GRANT SELECT ON public.public_scam_alerts TO anon, authenticated;
