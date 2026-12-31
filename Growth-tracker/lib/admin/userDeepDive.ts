// lib/admin/userDeepDive.ts
// Comprehensive 360-degree audit dossier for Admin User Inspection

import { createAdminClient } from '@/lib/supabase/server'
import type { Profile, DailyLog, WeeklyRecapRow } from '@/types/database'

export interface UserDeepDiveData {
  profile: Profile
  stats: {
    totalLogs: number
    totalDeepWorkHours: number
    totalCommits: number
    totalBugsSolved: number
    averageScore: number
    highestScore: number
    currentStreak: number
    longestStreak: number
    curriculumTasksCompleted: number
    teamTasksCompleted: number
  }
  pillarAverages: {
    coding: number
    product: number
    docs: number
    brand: number
    portfolio: number
    discipline: number
    health: number
  }
  logs: DailyLog[]
  summaries: WeeklyRecapRow[]
  curriculumCompletions: {
    taskId: string
    completedAt: string
  }[]
  teams: {
    id: string
    name: string
    role: string
    joinedAt: string
  }[]
}

export async function getUserDeepDive(targetUserId: string): Promise<UserDeepDiveData | null> {
  const supabase = createAdminClient()

  // 1. Fetch Profile
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', targetUserId)
    .single()

  if (profileErr || !profile) {
    console.error('[getUserDeepDive] Profile not found:', profileErr?.message)
    return null
  }

  // 2. Fetch all Daily Logs from scratch
  const { data: logs } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', targetUserId)
    .order('log_date', { ascending: false })

  const allLogs: DailyLog[] = logs ?? []

  // 3. Compute Lifetime Aggregations
  let totalDeepWorkHours = 0
  let totalCommits = 0
  let totalBugsSolved = 0
  let totalScore = 0
  let highestScore = 0

  const pillarSum = {
    coding: 0,
    product: 0,
    docs: 0,
    brand: 0,
    portfolio: 0,
    discipline: 0,
    health: 0,
  }

  for (const log of allLogs) {
    totalDeepWorkHours += Number(log.deep_work_hours) || 0
    totalCommits += Number(log.github_commits) || 0
    if (log.bug_solved && log.bug_solved.trim().length > 0) {
      totalBugsSolved += 1
    }
    const sc = Number(log.total_score) || 0
    totalScore += sc
    if (sc > highestScore) highestScore = sc

    pillarSum.coding += Number(log.coding_score) || 0
    pillarSum.product += Number(log.product_score) || 0
    pillarSum.docs += Number(log.docs_score) || 0
    pillarSum.brand += Number(log.brand_score) || 0
    pillarSum.portfolio += Number(log.portfolio_score) || 0
    pillarSum.discipline += Number(log.discipline_score) || 0
    pillarSum.health += Number(log.health_score) || 0
  }

  const logCount = allLogs.length
  const averageScore = logCount > 0 ? Math.round(totalScore / logCount) : 0

  const pillarAverages = {
    coding: logCount > 0 ? Math.round(pillarSum.coding / logCount) : 0,
    product: logCount > 0 ? Math.round(pillarSum.product / logCount) : 0,
    docs: logCount > 0 ? Math.round(pillarSum.docs / logCount) : 0,
    brand: logCount > 0 ? Math.round(pillarSum.brand / logCount) : 0,
    portfolio: logCount > 0 ? Math.round(pillarSum.portfolio / logCount) : 0,
    discipline: logCount > 0 ? Math.round(pillarSum.discipline / logCount) : 0,
    health: logCount > 0 ? Math.round(pillarSum.health / logCount) : 0,
  }

  // 4. Calculate Streaks
  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0

  if (allLogs.length > 0) {
    const dates = Array.from(new Set(allLogs.map((l) => l.log_date))).sort()
    for (let i = 0; i < dates.length; i++) {
      if (i === 0) {
        tempStreak = 1
      } else {
        const prev = new Date(dates[i - 1])
        const curr = new Date(dates[i])
        const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 3600 * 24))
        if (diffDays === 1) {
          tempStreak += 1
        } else if (diffDays > 1) {
          tempStreak = 1
        }
      }
      if (tempStreak > longestStreak) longestStreak = tempStreak
    }

    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const lastDate = dates[dates.length - 1]
    if (lastDate === today || lastDate === yesterday) {
      currentStreak = tempStreak
    }
  }

  // 5. Fetch AI Weekly Recaps
  const { data: recaps } = await supabase
    .from('weekly_recaps')
    .select('*')
    .eq('user_id', targetUserId)
    .order('week_start', { ascending: false })

  // 6. Fetch Curriculum Task Completions
  const { data: taskComps } = await supabase
    .from('task_completions')
    .select('task_id, completed_at')
    .eq('user_id', targetUserId)
    .order('completed_at', { ascending: false })

  // 7. Fetch Team Task Completions
  const { data: teamComps } = await supabase
    .from('team_task_completions')
    .select('id')
    .eq('user_id', targetUserId)

  // 8. Fetch Teams user belongs to
  const { data: teamMemberships } = await supabase
    .from('team_members')
    .select('team_id, role, joined_at, teams(id, name)')
    .eq('user_id', targetUserId)

  const teams = (teamMemberships ?? []).map((tm: any) => ({
    id: tm.team_id,
    name: tm.teams?.name || 'Unnamed Squad',
    role: tm.role,
    joinedAt: tm.joined_at,
  }))

  return {
    profile,
    stats: {
      totalLogs: allLogs.length,
      totalDeepWorkHours: Math.round(totalDeepWorkHours * 10) / 10,
      totalCommits,
      totalBugsSolved,
      averageScore,
      highestScore,
      currentStreak,
      longestStreak,
      curriculumTasksCompleted: (taskComps ?? []).length,
      teamTasksCompleted: (teamComps ?? []).length,
    },
    pillarAverages,
    logs: allLogs,
    summaries: recaps ?? [],
    curriculumCompletions: (taskComps ?? []).map((tc) => ({
      taskId: tc.task_id,
      completedAt: tc.completed_at || new Date().toISOString(),
    })),
    teams,
  }
}
