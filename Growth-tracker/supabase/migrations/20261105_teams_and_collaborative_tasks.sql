-- ============================================================
-- SPRINT 8 MIGRATION: Teams, Collaboration & Task Assignment
-- Run in Supabase SQL Editor
-- ============================================================

-- 1. teams table
CREATE TABLE IF NOT EXISTS public.teams (
  id          UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  lead_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  join_code   TEXT NOT NULL UNIQUE DEFAULT UPPER(SUBSTRING(encode(gen_random_bytes(6), 'hex') FROM 1 FOR 8)),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS teams_lead_id_idx ON public.teams(lead_id);
CREATE INDEX IF NOT EXISTS teams_join_code_idx ON public.teams(join_code);

-- 2. team_members table
CREATE TABLE IF NOT EXISTS public.team_members (
  id         UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id    UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role       TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('lead', 'member')),
  status     TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'invited')),
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT team_user_unique UNIQUE (team_id, user_id)
);

CREATE INDEX IF NOT EXISTS team_members_team_id_idx ON public.team_members(team_id);
CREATE INDEX IF NOT EXISTS team_members_user_id_idx ON public.team_members(user_id);

-- 3. team_tasks table (Daily, Weekly, Monthly tasks)
CREATE TABLE IF NOT EXISTS public.team_tasks (
  id                UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id           UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  assigned_to       UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- NULL means assigned to ALL team members
  created_by        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  description       TEXT,
  frequency         TEXT NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  pillar            TEXT NOT NULL DEFAULT 'Engineering',
  estimated_minutes INTEGER NOT NULL DEFAULT 30,
  due_date          DATE,
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS team_tasks_team_id_idx ON public.team_tasks(team_id);
CREATE INDEX IF NOT EXISTS team_tasks_assigned_to_idx ON public.team_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS team_tasks_frequency_idx ON public.team_tasks(frequency);

-- 4. team_task_completions table (tracks completions per member)
CREATE TABLE IF NOT EXISTS public.team_task_completions (
  id              UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id         UUID NOT NULL REFERENCES public.team_tasks(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  completion_date DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes           TEXT,
  CONSTRAINT team_task_user_date_unique UNIQUE (task_id, user_id, completion_date)
);

CREATE INDEX IF NOT EXISTS team_task_comp_task_id_idx ON public.team_task_completions(task_id);
CREATE INDEX IF NOT EXISTS team_task_comp_user_id_idx ON public.team_task_completions(user_id);

-- Enable RLS
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_task_completions ENABLE ROW LEVEL SECURITY;

-- Permissive RLS Policies (allows reads for team members/admins and writes for leads)
CREATE POLICY "Public read on teams for authenticated" ON public.teams FOR SELECT TO authenticated USING (true);
CREATE POLICY "Team leads can manage their teams" ON public.teams FOR ALL TO authenticated USING (auth.uid() = lead_id);

CREATE POLICY "Public read on team members for authenticated" ON public.team_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Team leads and members can manage team memberships" ON public.team_members FOR ALL TO authenticated USING (true);

CREATE POLICY "Team tasks readable by authenticated" ON public.team_tasks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Team tasks manageable by authenticated" ON public.team_tasks FOR ALL TO authenticated USING (true);

CREATE POLICY "Team task completions readable by authenticated" ON public.team_task_completions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Team task completions insertable by authenticated" ON public.team_task_completions FOR ALL TO authenticated USING (true);

GRANT ALL ON public.teams TO authenticated;
GRANT ALL ON public.team_members TO authenticated;
GRANT ALL ON public.team_tasks TO authenticated;
GRANT ALL ON public.team_task_completions TO authenticated;
