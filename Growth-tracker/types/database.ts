// types/database.ts — Complete Supabase Database Definitions using type aliases (required for Record<string, unknown> compatibility)

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: ProfileInsert
        Update: ProfileUpdate
        Relationships: []
      }
      daily_logs: {
        Row: DailyLog
        Insert: DailyLogInsert
        Update: DailyLogUpdate
        Relationships: []
      }
      github_tokens: {
        Row: GitHubToken
        Insert: GitHubTokenInsert
        Update: GitHubTokenUpdate
        Relationships: []
      }
      github_activity: {
        Row: GitHubActivity
        Insert: GitHubActivityInsert
        Update: GitHubActivityUpdate
        Relationships: []
      }
      email_preferences: {
        Row: EmailPreferences
        Insert: EmailPreferencesInsert
        Update: EmailPreferencesUpdate
        Relationships: []
      }
      weekly_recaps: {
        Row: WeeklyRecapRow
        Insert: WeeklyRecapInsert
        Update: WeeklyRecapUpdate
        Relationships: []
      }
      task_completions: {
        Row: TaskCompletion
        Insert: TaskCompletionInsert
        Update: TaskCompletionUpdate
        Relationships: []
      }
      phase_tasks: {
        Row: PhaseTask
        Insert: PhaseTaskInsert
        Update: PhaseTaskUpdate
        Relationships: []
      }
      teams: {
        Row: Team
        Insert: TeamInsert
        Update: TeamUpdate
        Relationships: []
      }
      team_members: {
        Row: TeamMember
        Insert: TeamMemberInsert
        Update: TeamMemberUpdate
        Relationships: []
      }
      team_tasks: {
        Row: TeamTask
        Insert: TeamTaskInsert
        Update: TeamTaskUpdate
        Relationships: []
      }
      team_task_completions: {
        Row: TeamTaskCompletion
        Insert: TeamTaskCompletionInsert
        Update: TeamTaskCompletionUpdate
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Profile = {
  id: string
  email: string
  full_name: string
  start_date: string
  current_phase: string
  github_username: string | null
  portfolio_url: string | null
  linkedin_url: string | null
  avatar_url: string | null
  github_connected: boolean
  github_last_synced: string | null
  github_user_id: number | null
  github_access_token?: string | null
  github_repos_count?: number | null
  github_total_commits?: number | null
  created_at: string
  updated_at: string
}
export type ProfileInsert = Omit<Profile, 'created_at' | 'updated_at'> & { created_at?: string; updated_at?: string }
export type ProfileUpdate = Partial<Omit<Profile, 'id' | 'created_at'>>

export type DailyLog = {
  id: string
  user_id: string
  log_date: string
  deep_work_hours: number
  learn2earn_tasks_completed: string[]
  frontend_topics: string[]
  product_design_practice: string[]
  github_commits: number
  portfolio_project_name: string | null
  portfolio_progress_percent: number
  ai_tools_used: string[]
  biggest_learning: string
  biggest_challenge: string
  bug_solved: string
  public_documentation_done: boolean
  coding_score: number
  product_score: number
  docs_score: number
  brand_score: number
  portfolio_score: number
  discipline_score: number
  health_score: number
  total_score: number
  created_at: string
  updated_at: string
}
export type DailyLogInsert = Omit<DailyLog, 'id' | 'total_score' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
export type DailyLogUpdate = Partial<Omit<DailyLog, 'id' | 'user_id' | 'total_score' | 'created_at'>>

export type GitHubToken = {
  id: string
  user_id: string
  access_token: string
  token_type?: string
  scope: string
  created_at: string
  updated_at: string
}
export type GitHubTokenInsert = Omit<GitHubToken, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
export type GitHubTokenUpdate = Partial<Pick<GitHubToken, 'access_token' | 'scope'>>

export type RepoBreakdown = {
  repo: string
  full_name: string
  commits: number
  language: string | null
  url: string
  additions: number
  deletions: number
}
export type PRDetail = {
  number: number
  title: string
  repo: string
  state: 'open' | 'closed' | 'merged'
  url: string
  created_at: string
  merged_at: string | null
}

export type GitHubActivity = {
  id: string
  user_id: string
  activity_date: string
  total_commits: number
  repos_committed: string[]
  repo_breakdown: RepoBreakdown[]
  languages: Record<string, number>
  prs_opened: number
  prs_merged: number
  prs_reviewed: number
  pr_details: PRDetail[]
  issues_opened: number
  issues_closed: number
  commit_messages: string[]
  stars_received: number
  synced_at: string
  created_at: string
  updated_at: string
}
export type GitHubActivityInsert = Omit<GitHubActivity, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
export type GitHubActivityUpdate = Partial<Omit<GitHubActivity, 'id' | 'user_id' | 'created_at'>>

export type EmailPreferences = {
  id: string
  user_id: string
  morning_tasks_enabled: boolean
  weekly_recap_enabled: boolean
  streak_reminder_enabled: boolean
  morning_send_hour: number
  morning_send_minute: number
  timezone: string
  unsubscribe_token: string
  last_morning_sent_at: string | null
  last_recap_sent_at: string | null
  last_reminder_sent_at: string | null
  email_address?: string
  daily_summary?: boolean
  weekly_report?: boolean
  milestone_alerts?: boolean
  marketing_emails?: boolean
  notification_frequency?: string
  created_at: string
  updated_at: string
}
export type EmailPreferencesInsert = Partial<Omit<EmailPreferences, 'id' | 'created_at' | 'updated_at'>> & {
  user_id: string
  id?: string
  created_at?: string
  updated_at?: string
}
export type EmailPreferencesUpdate = Partial<Omit<EmailPreferences, 'id' | 'user_id' | 'created_at'>>

export type WeeklyRecapRow = {
  id: string
  user_id: string
  week_start: string
  week_end: string
  logs_snapshot: Json
  prev_logs_snapshot: Json
  recap_data: Json
  recap_text: string
  model_used: string
  tokens_used: number
  generated_at: string
  created_at: string
}
export type WeeklyRecapInsert = Omit<WeeklyRecapRow, 'id' | 'generated_at' | 'created_at'> & { id?: string; generated_at?: string; created_at?: string }
export type WeeklyRecapUpdate = Partial<Omit<WeeklyRecapRow, 'id' | 'user_id' | 'created_at'>>

export type TaskCompletion = {
  id: string
  user_id: string
  task_id: string
  task_date?: string
  completed_date?: string
  completed_at?: string
  completed?: boolean
  updated_at?: string
  created_at?: string
}
export type TaskCompletionInsert = Partial<TaskCompletion> & {
  task_id: string
  user_id: string
}
export type TaskCompletionUpdate = Partial<Omit<TaskCompletion, 'id' | 'user_id'>>

export type PhaseTask = {
  id: string
  phase_name: string
  title: string
  pillar: string
  estimated_minutes?: number
  order_index?: number
  created_at?: string
}
export type PhaseTaskInsert = Omit<PhaseTask, 'id' | 'created_at'> & { id?: string; created_at?: string }
export type PhaseTaskUpdate = Partial<Omit<PhaseTask, 'id'>>

export type Team = {
  id: string
  name: string
  description: string | null
  lead_id: string
  join_code: string
  created_at: string
  updated_at: string
}
export type TeamInsert = Omit<Team, 'id' | 'join_code' | 'created_at' | 'updated_at'> & {
  id?: string
  join_code?: string
  created_at?: string
  updated_at?: string
}
export type TeamUpdate = Partial<Omit<Team, 'id' | 'lead_id' | 'created_at'>>

export type TeamMember = {
  id: string
  team_id: string
  user_id: string
  role: 'lead' | 'member'
  status: 'active' | 'pending' | 'invited'
  joined_at: string
}
export type TeamMemberInsert = Omit<TeamMember, 'id' | 'joined_at'> & {
  id?: string
  joined_at?: string
}
export type TeamMemberUpdate = Partial<Omit<TeamMember, 'id' | 'team_id' | 'user_id'>>

export type TeamTask = {
  id: string
  team_id: string
  assigned_to: string | null
  created_by: string
  title: string
  description: string | null
  frequency: 'daily' | 'weekly' | 'monthly'
  pillar: string
  estimated_minutes: number
  due_date: string | null
  status: 'pending' | 'in_progress' | 'completed'
  created_at: string
  updated_at: string
}
export type TeamTaskInsert = Omit<TeamTask, 'id' | 'status' | 'created_at' | 'updated_at'> & {
  id?: string
  status?: 'pending' | 'in_progress' | 'completed'
  created_at?: string
  updated_at?: string
}
export type TeamTaskUpdate = Partial<Omit<TeamTask, 'id' | 'team_id' | 'created_by' | 'created_at'>>

export type TeamTaskCompletion = {
  id: string
  task_id: string
  user_id: string
  completion_date: string
  completed_at: string
  notes: string | null
}
export type TeamTaskCompletionInsert = Omit<TeamTaskCompletion, 'id' | 'completed_at'> & {
  id?: string
  completed_at?: string
}
export type TeamTaskCompletionUpdate = Partial<Omit<TeamTaskCompletion, 'id' | 'task_id' | 'user_id'>>

export type ScoreBreakdown = {
  coding: number
  product: number
  docs: number
  brand: number
  portfolio: number
  discipline: number
  health: number
  total: number
}
export const SCORE_MAXES: ScoreBreakdown = {
  coding: 25,
  product: 15,
  docs: 15,
  brand: 10,
  portfolio: 15,
  discipline: 10,
  health: 10,
  total: 100,
}
