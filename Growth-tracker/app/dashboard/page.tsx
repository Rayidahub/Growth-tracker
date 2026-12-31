// app/dashboard/page.tsx — Redesigned with AeuxGlobal Dark Teal & Fresh Green Design System
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/AppShell'
import { QuickCheckin } from '@/components/daily-log/QuickCheckin'
import { LogStreak } from '@/components/daily-log/LogStreak'
import { RecentLogs } from '@/components/daily-log/RecentLogs'
import { DailyTaskList } from '@/components/tasks/DailyTaskList'
import { TaskProgressWidget } from '@/components/tasks/TaskProgressWidget'
import { ToastProvider } from '@/components/ui/Toast'
import { SemiCircularGauge, MetricBarIndicator } from '@/components/ui/VisualMeters'
import {
  TrendingUp, CalendarDays, Code2, Award,
  BookOpen, BarChart3, Plus, ArrowUpRight, Flame,
  Sparkles, CheckCircle,
} from 'lucide-react'
import { computeOverallStats } from '@/lib/analytics/computeStats'

export const metadata: Metadata = { title: 'Dashboard — GrowthOS' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const today = new Date().toISOString().slice(0, 10)

  const [profileResult, logsResult, activityResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name, current_phase, start_date, github_username, github_connected, github_last_synced, email')
      .eq('id', user.id)
      .single(),
    supabase
      .from('daily_logs')
      .select('id, log_date, total_score, deep_work_hours, github_commits, coding_score, product_score, docs_score')
      .eq('user_id', user.id)
      .order('log_date', { ascending: false })
      .limit(30),
    supabase
      .from('github_activity')
      .select('total_commits, repo_breakdown')
      .eq('user_id', user.id)
      .eq('activity_date', today)
      .maybeSingle(),
  ])

  const profile = profileResult.data
  const logs = (logsResult.data ?? []) as any[]

  const stats = computeOverallStats(
    logs as any,
    profile?.start_date ?? new Date().toISOString().slice(0, 10)
  )

  const daysSinceStart = profile?.start_date
    ? Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(profile.start_date + 'T00:00:00').getTime()) / 86400000
        )
      )
    : 1

  const latestScore = logs.length > 0 ? logs[0].total_score : stats.avgScore

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
      >
        <div className="space-y-6">
          {/* Top Bar: Title & Action Button (Reference: Dashboard + Add Custom Widget) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
                Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
                Day <span className="font-bold text-[#172827]">{daysSinceStart}</span> on {profile?.current_phase ?? 'Phase 1'} · Track your engineering velocity and discipline
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/log"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A4144] hover:bg-[#0A373C] text-white px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shadow-sm"
              >
                <Plus className="h-4 w-4 text-[#2CCB78]" />
                Log Daily Progress
              </Link>
            </div>
          </div>

          {/* Top KPI Metrics Row (Reference: 3-4 white cards with value, mini bars, subtext) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Avg Score */}
            <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#7B8985]">Growth Score Index</p>
                  <div className="mt-2 text-3xl font-extrabold text-[#172827] tabular-nums tracking-tight">
                    {stats.avgScore}
                    <span className="text-xs font-semibold text-[#7B8985] ml-1">/ 100</span>
                  </div>
                </div>
                <MetricBarIndicator heights={[35, 60, 50, 80, 95]} color="#2CCB78" />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#2CCB78]">
                <TrendingUp className="h-3 w-3" />
                <span>Overall average score</span>
              </div>
            </div>

            {/* KPI 2: Focus Hours */}
            <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#7B8985]">Total Deep Work</p>
                  <div className="mt-2 text-3xl font-extrabold text-[#172827] tabular-nums tracking-tight">
                    {stats.totalDeepWorkHours}
                    <span className="text-xs font-semibold text-[#7B8985] ml-1">hrs</span>
                  </div>
                </div>
                <MetricBarIndicator heights={[50, 75, 45, 90, 85]} color="#0A4144" />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#0A4144]">
                <Code2 className="h-3 w-3" />
                <span>{stats.totalLogs > 0 ? (stats.totalDeepWorkHours / stats.totalLogs).toFixed(1) : 0}h / day avg</span>
              </div>
            </div>

            {/* KPI 3: GitHub Commits */}
            <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#7B8985]">Commits Pushed</p>
                  <div className="mt-2 text-3xl font-extrabold text-[#172827] tabular-nums tracking-tight">
                    {stats.totalCommits}
                    <span className="text-xs font-semibold text-[#7B8985] ml-1">total</span>
                  </div>
                </div>
                <MetricBarIndicator heights={[25, 45, 70, 60, 90]} color="#2CCB78" />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#7B8985]">
                <Award className="h-3 w-3 text-[#E8794B]" />
                <span>Across tracked repositories</span>
              </div>
            </div>

            {/* KPI 4: Active Streak */}
            <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#7B8985]">Active Streak</p>
                  <div className="mt-2 text-3xl font-extrabold text-[#172827] tabular-nums tracking-tight flex items-baseline gap-1">
                    {stats.currentStreak}
                    <span className="text-xs font-semibold text-[#E8794B]">days</span>
                  </div>
                </div>
                <div className="h-8 w-8 rounded-xl bg-[#E8794B]/15 flex items-center justify-center text-[#E8794B]">
                  <Flame className="h-4 w-4 fill-[#E8794B]" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#E8794B]">
                <span>{stats.currentStreak > 0 ? 'Consistent logging pace' : 'Ready for today’s check-in'}</span>
              </div>
            </div>
          </div>

          {/* Featured Visual Section (Reference: Semi-circular Gauge + Renewable Energy Breakdown + Community Card) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Waste Processing Level counterpart -> Performance Index Gauge */}
            <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col items-center justify-between">
              <div className="w-full text-left">
                <p className="text-xs font-bold text-[#172827]">Current Performance Level</p>
                <p className="text-[11px] text-[#7B8985]">Weighted productivity score</p>
              </div>

              <div className="py-4">
                <SemiCircularGauge
                  percentage={latestScore}
                  size={190}
                  strokeWidth={15}
                  valueDisplay={`${latestScore}%`}
                  sublabel="Score out of 100 max"
                />
              </div>

              <div className="w-full pt-3 border-t border-[#E6EEEA] flex items-center justify-between text-[11px] text-[#7B8985] font-medium">
                <span>Pacing Target: 75%+</span>
                <span className="font-bold text-[#0A4144]">{latestScore >= 75 ? 'On Track' : 'Needs Focus'}</span>
              </div>
            </div>

            {/* Renewable Energy counterpart -> Pillar Distribution Card */}
            <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-[#172827]">Growth Pillar Distribution</p>
                <p className="text-[11px] text-[#7B8985]">Core balance across focus areas</p>
                <div className="mt-3 text-3xl font-extrabold text-[#172827] tabular-nums tracking-tight">
                  {stats.avgScore}%
                </div>
              </div>

              <div className="space-y-2.5 my-4">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-[#172827] font-medium">
                    <div className="h-2 w-2 rounded-full bg-[#2CCB78]" />
                    <span>Coding & Deep Work</span>
                  </div>
                  <span className="font-bold text-[#0A4144]">25 pts max</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-[#172827] font-medium">
                    <div className="h-2 w-2 rounded-full bg-[#0A4144]" />
                    <span>Product & Architecture</span>
                  </div>
                  <span className="font-bold text-[#0A4144]">15 pts max</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-[#172827] font-medium">
                    <div className="h-2 w-2 rounded-full bg-[#E8794B]" />
                    <span>Portfolio & Docs</span>
                  </div>
                  <span className="font-bold text-[#0A4144]">30 pts max</span>
                </div>
              </div>

              <Link
                href="/analytics"
                className="w-full text-center py-2 rounded-xl border border-[#E6EEEA] text-xs font-semibold text-[#172827] hover:bg-[#F3F7F6] hover:border-[#7B8985]/30 transition-all"
              >
                View Analytics Breakdown
              </Link>
            </div>

            {/* Community Card counterpart -> Forest-Green Gradient Milestone Card */}
            <div className="rounded-2xl bg-[#0A4144] p-5 text-white shadow-card-hover flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2CCB78] uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>GrowthOS Pro</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#CBDAD6]" />
              </div>

              <div className="my-5 z-10">
                <h3 className="text-xl font-extrabold text-white leading-tight">
                  Level up your engineering career
                </h3>
                <p className="text-xs text-[#CBDAD6] mt-1.5 font-medium leading-relaxed">
                  Generate weekly AI retrospectives to pinpoint your biggest bottlenecks and learning breakthroughs.
                </p>
              </div>

              <div className="flex items-center justify-between z-10 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-[#2CCB78] flex items-center justify-center text-[#0A373C] font-bold text-xs">
                    AI
                  </div>
                  <span className="text-xs text-[#CBDAD6] font-medium">Weekly Recap</span>
                </div>

                <Link
                  href="/recap"
                  className="rounded-xl bg-[#2CCB78] hover:bg-[#25b56a] text-[#0A373C] px-3.5 py-1.5 text-xs font-bold transition-all shadow-btn-accent"
                >
                  Generate Now
                </Link>
              </div>
            </div>
          </div>

          {/* Work Surface Grid: Left (Daily Checklist + Checkin), Right (14-Day Streak + Recent Logs) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left Column: Tasks + Quick check-in */}
            <div className="space-y-5 lg:col-span-1">
              <DailyTaskList compact={true} />
              <QuickCheckin userId={user.id} />
            </div>

            {/* Right Column: Consistency Strip + Recent Logs + Task Progress */}
            <div className="space-y-5 lg:col-span-2">
              <LogStreak logs={logs} />
              <TaskProgressWidget userId={user.id} />
              <RecentLogs logs={logs} />
            </div>
          </div>

          {/* Bottom Navigation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <Link
              href="/log"
              className="group flex items-center justify-between rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle hover:border-[#2CCB78]/50 hover:shadow-card-hover transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-[#E5F4EB] text-[#0A4144] flex items-center justify-center font-bold">
                  <BookOpen className="h-5 w-5 text-[#2CCB78]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#172827] group-hover:text-[#0A4144] transition-colors">
                    Comprehensive Daily Log
                  </p>
                  <p className="text-xs text-[#7B8985]">Score your 7 pillars, challenges, and bug solutions</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#7B8985] group-hover:text-[#0A4144] transition-colors" />
            </Link>

            <Link
              href="/analytics"
              className="group flex items-center justify-between rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle hover:border-[#2CCB78]/50 hover:shadow-card-hover transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-[#E5F4EB] text-[#0A4144] flex items-center justify-center font-bold">
                  <BarChart3 className="h-5 w-5 text-[#2CCB78]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#172827] group-hover:text-[#0A4144] transition-colors">
                    Analytics & Trends
                  </p>
                  <p className="text-xs text-[#7B8985]">Interactive score distribution and commit velocity</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#7B8985] group-hover:text-[#0A4144] transition-colors" />
            </Link>
          </div>
        </div>
      </AppShell>
    </ToastProvider>
  )
}
