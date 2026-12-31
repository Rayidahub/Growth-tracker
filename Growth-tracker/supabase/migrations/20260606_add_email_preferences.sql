-- supabase/migrations/20260606_add_email_preferences.sql
-- Add email_preferences table and related access rules.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.email_preferences (
  id                    UUID        NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  morning_tasks_enabled BOOLEAN     NOT NULL DEFAULT TRUE,
  weekly_recap_enabled  BOOLEAN     NOT NULL DEFAULT TRUE,
  streak_reminder_enabled BOOLEAN   NOT NULL DEFAULT TRUE,
  morning_send_hour     INTEGER     NOT NULL DEFAULT 8
                                    CHECK (morning_send_hour BETWEEN 0 AND 23),
  morning_send_minute   INTEGER     NOT NULL DEFAULT 0
                                    CHECK (morning_send_minute IN (0, 15, 30, 45)),
  timezone              TEXT        NOT NULL DEFAULT 'UTC',
  unsubscribe_token     TEXT        NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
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

INSERT INTO public.email_preferences (user_id)
SELECT id FROM public.profiles
WHERE id NOT IN (SELECT user_id FROM public.email_preferences)
ON CONFLICT (user_id) DO NOTHING;
