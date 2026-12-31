-- ============================================================
-- SPRINT 7 MIGRATION — Email Notifications
-- Run in Supabase SQL Editor AFTER all previous migrations
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. email_preferences — per-user notification settings
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.email_preferences (
  id                    UUID        NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,

  -- Toggle each email type
  morning_tasks_enabled BOOLEAN     NOT NULL DEFAULT TRUE,
  weekly_recap_enabled  BOOLEAN     NOT NULL DEFAULT TRUE,
  streak_reminder_enabled BOOLEAN   NOT NULL DEFAULT TRUE,

  -- When to send morning email (local time, 24h format)
  morning_send_hour     INTEGER     NOT NULL DEFAULT 8
                                    CHECK (morning_send_hour BETWEEN 0 AND 23),
  morning_send_minute   INTEGER     NOT NULL DEFAULT 0
                                    CHECK (morning_send_minute IN (0, 15, 30, 45)),

  -- User's IANA timezone (e.g. "Africa/Lagos", "America/New_York")
  timezone              TEXT        NOT NULL DEFAULT 'UTC',

  -- Unsubscribe token (for one-click unsubscribe links in emails)
  unsubscribe_token     TEXT        NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),

  -- Track last sent timestamps
  last_morning_sent_at  TIMESTAMPTZ,
  last_recap_sent_at    TIMESTAMPTZ,
  last_reminder_sent_at TIMESTAMPTZ,

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT email_preferences_pkey     PRIMARY KEY (id),
  CONSTRAINT email_preferences_user_key UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS email_prefs_user_id_idx ON public.email_preferences(user_id);
CREATE INDEX IF NOT EXISTS email_prefs_unsubscribe_token_idx
  ON public.email_preferences(unsubscribe_token);

ALTER TABLE public.email_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own email preferences"
  ON public.email_preferences FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE TRIGGER email_preferences_updated_at
  BEFORE UPDATE ON public.email_preferences
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

GRANT ALL ON public.email_preferences TO authenticated;

-- ────────────────────────────────────────────────────────────
-- 2. Auto-create email_preferences row when a new user signs up
--    (extends the existing handle_new_user trigger)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user_email_prefs()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.email_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created_email_prefs ON public.profiles;
CREATE TRIGGER on_profile_created_email_prefs
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_email_prefs();

-- Also backfill existing users who have no row yet
INSERT INTO public.email_preferences (user_id)
SELECT id FROM public.profiles
WHERE id NOT IN (SELECT user_id FROM public.email_preferences)
ON CONFLICT (user_id) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 3. pg_cron setup (fallback scheduler)
--    Requires the pg_cron extension — enable in Supabase:
--    Dashboard → Database → Extensions → pg_cron → Enable
-- ────────────────────────────────────────────────────────────

-- Enable extension (idempotent)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Morning tasks cron: runs every hour at :00
-- Calls the Vercel API route via http extension (net)
-- Note: replace YOUR_DOMAIN with your actual Vercel domain
SELECT cron.schedule(
  'morning-tasks-hourly',
  '0 * * * *',
  $$
    SELECT net.http_post(
      url := 'https://YOUR_DOMAIN/api/cron/morning-tasks',
      headers := '{"Content-Type": "application/json", "x-cron-secret": current_setting(''app.cron_secret'', true)}'::jsonb,
      body := '{}'::jsonb
    );
  $$
) ON CONFLICT DO NOTHING;

-- Weekly recap cron: every Monday at 8:00 UTC
SELECT cron.schedule(
  'weekly-recap-monday',
  '0 8 * * 1',
  $$
    SELECT net.http_post(
      url := 'https://YOUR_DOMAIN/api/cron/weekly-recap',
      headers := '{"Content-Type": "application/json", "x-cron-secret": current_setting(''app.cron_secret'', true)}'::jsonb,
      body := '{}'::jsonb
    );
  $$
) ON CONFLICT DO NOTHING;

-- Streak reminder cron: every day at 19:00 UTC
SELECT cron.schedule(
  'streak-reminder-evening',
  '0 19 * * *',
  $$
    SELECT net.http_post(
      url := 'https://YOUR_DOMAIN/api/cron/streak-reminder',
      headers := '{"Content-Type": "application/json", "x-cron-secret": current_setting(''app.cron_secret'', true)}'::jsonb,
      body := '{}'::jsonb
    );
  $$
) ON CONFLICT DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- GRANT
-- ────────────────────────────────────────────────────────────
GRANT ALL ON public.email_preferences TO authenticated;
GRANT USAGE ON SCHEMA cron TO postgres;
