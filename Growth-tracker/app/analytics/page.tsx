// app/analytics/page.tsx — AeuxGlobal Design System Redesign
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/ui/Toast'
import { ScoreTrendChart } from '@/components/analytics/ScoreTrendChart'
import { PillarBreakdown } from '@/components/analytics/PillarBreakdown'
import { WeeklyBarChart } from '@/components/analytics/WeeklyBarChart'
import { HeatmapCalendar } from '@/components/analytics/HeatmapCalendar'
import { PhaseProgressCard } from '@/components/analytics/PhaseProgressCard'
import { StatsSummaryRow } from '@/components/analytics/StatsSummaryRow'
import {
  computeOverallStats,
  computeDailyPoints,
  computeWeeklyBuckets,
  computePillarStats,
  computePhaseProgress,
  computeHeatmapData,
} from '@/lib/analytics/computeStats'
import { BarChart3 } from 'lucide-react'
import { AnalyticsControls } from '@/components/analytics/AnalyticsControls'

export const metadata: Metadata = {
  title: 'Analytics — GrowthOS',
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: { range?: string }
}) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const range = Number(searchParams.range ?? 30)
  const validRange = [7, 14, 30, 90, 365].includes(range) ? range : 30

  const [profileResult, logsResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name, current_phase, start_date, email')
      .eq('id', user.id)
      .single(),
    supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('log_date', { ascending: false })
      .limit(365),
  ])

  const profile = profileResult.data
  const allLogs = logsResult.data ?? []

  const overallStats = computeOverallStats(allLogs, profile?.start_date ?? new Date().toISOString().slice(0, 10))
  const dailyPoints  = computeDailyPoints(allLogs, validRange)
  const weeklyData   = computeWeeklyBuckets(allLogs, Math.ceil(validRange / 7))
  const pillarStats  = computePillarStats(allLogs)
  const phaseData    = computePhaseProgress(allLogs, profile?.current_phase ?? 'Phase 1', profile?.start_date ?? '')
  const heatmapDays  = computeHeatmapData(allLogs)

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
      >
        <div className="space-y-6">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
                Analytics & Performance
              </h1>
              <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
                {allLogs.length} logs recorded · {overallStats.totalDeepWorkHours} hours of focus logged
              </p>
            </div>
            <AnalyticsControls currentRange={validRange} />
          </div>

          {/* Key KPI summary row */}
          <StatsSummaryRow stats={overallStats} />

          {/* Score trend + Phase progress */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-2">
              <div className="flex items-center justify-between px-1">
                <p className="text-sm font-bold text-[#172827]">Daily Score Velocity</p>
                <p className="text-xs text-[#7B8985] font-semibold">Last {validRange} days</p>
              </div>
              <ScoreTrendChart data={dailyPoints} height={200} showCommits />
            </div>
            <div>
              <p className="text-sm font-bold text-[#172827] mb-2 px-1">Phase Progression</p>
              <PhaseProgressCard phase={phaseData} />
            </div>
          </div>

          {/* Weekly bars */}
          <div>
            <p className="text-sm font-bold text-[#172827] mb-3 px-1">Weekly Metric Distribution</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-semibold text-[#7B8985] mb-1.5 px-1">Avg Score / Week</p>
                <WeeklyBarChart data={weeklyData} metric="avgScore" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#7B8985] mb-1.5 px-1">Deep Work Hours / Week</p>
                <WeeklyBarChart data={weeklyData} metric="totalHours" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#7B8985] mb-1.5 px-1">Commits Pushed / Week</p>
                <WeeklyBarChart data={weeklyData} metric="totalCommits" />
              </div>
            </div>
          </div>

          {/* Pillar breakdown */}
          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <p className="text-sm font-bold text-[#172827]">Growth Pillar Performance</p>
              <p className="text-xs text-[#7B8985]">Average · Personal Best · Pacing</p>
            </div>
            <PillarBreakdown pillars={pillarStats} />
          </div>

          {/* Heatmap */}
          <HeatmapCalendar days={heatmapDays} />
        </div>
      </AppShell>
    </ToastProvider>
  )
}
