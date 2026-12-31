-- ============================================================
-- SPRINT 2.5 MIGRATION — Daily Task Generator
-- Run in Supabase SQL Editor AFTER schema.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS public.task_completions (
  id            UUID        NOT NULL DEFAULT gen_random_uuid(),
  user_id       UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  task_id       TEXT        NOT NULL,
  task_date     DATE        NOT NULL DEFAULT CURRENT_DATE,
  completed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT task_completions_pkey          PRIMARY KEY (id),
  CONSTRAINT task_completions_unique_daily  UNIQUE (user_id, task_id, task_date)
);

CREATE INDEX IF NOT EXISTS task_completions_user_date_idx
  ON public.task_completions(user_id, task_date DESC);

ALTER TABLE public.task_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own task completions"
  ON public.task_completions FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT ALL ON public.task_completions TO authenticated;
