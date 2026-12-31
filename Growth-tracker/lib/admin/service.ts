// lib/admin/service.ts
// Server-side administrative data fetching and user management

import { createAdminClient } from '@/lib/supabase/server'
import type { Profile } from '@/types/database'

export interface AdminUserItem {
  id: string
  email: string
  fullName: string
  currentPhase: string
  startDate: string
  githubConnected: boolean
  githubUsername: string | null
  createdAt: string
  lastSignInAt: string | null
  isEmailConfirmed: boolean
  logsCount: number
  avgScore: number
  lastLogDate: string | null
}

export interface AdminStats {
  totalUsers: number
  activeLoggersWeek: number
  totalLogsFiled: number
  platformAvgScore: number
  totalCommits: number
}

export async function getAdminPlatformData(): Promise<{
  users: AdminUserItem[]
  stats: AdminStats
  error: string | null
}> {
  try {
    const supabaseAdmin = createAdminClient()

    // 1. Fetch auth users
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    })

    if (authError) {
      console.error('[Admin] listUsers error:', authError.message)
      return { users: [], stats: emptyStats(), error: authError.message }
    }

    // 2. Fetch profiles
    const { data: profilesData, error: profilesError } = await supabaseAdmin
      .from('profiles')
      .select('*')

    if (profilesError) {
      console.error('[Admin] profiles error:', profilesError.message)
    }

    // 3. Fetch logs summary (last 90 days)
    const { data: logsData, error: logsError } = await supabaseAdmin
      .from('daily_logs')
      .select('user_id, log_date, total_score, github_commits')

    if (logsError) {
      console.error('[Admin] daily_logs error:', logsError.message)
    }

    const profilesMap = new Map<string, Profile>()
    for (const p of profilesData ?? []) {
      profilesMap.set(p.id, p)
    }

    // Process logs per user
    const userLogsMap = new Map<string, { count: number; totalScore: number; lastDate: string | null; commits: number }>()
    let totalPlatformScore = 0
    let totalPlatformLogs = 0
    let totalPlatformCommits = 0

    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    const activeUserSetWeek = new Set<string>()

    for (const log of logsData ?? []) {
      totalPlatformScore += log.total_score || 0
      totalPlatformLogs += 1
      totalPlatformCommits += log.github_commits || 0

      if (log.log_date >= sevenDaysAgo) {
        activeUserSetWeek.add(log.user_id)
      }

      const existing = userLogsMap.get(log.user_id) || { count: 0, totalScore: 0, lastDate: null, commits: 0 }
      existing.count += 1
      existing.totalScore += log.total_score || 0
      existing.commits += log.github_commits || 0
      if (!existing.lastDate || log.log_date > existing.lastDate) {
        existing.lastDate = log.log_date
      }
      userLogsMap.set(log.user_id, existing)
    }

    // Combine into AdminUserItem[]
    const users: AdminUserItem[] = (authData?.users ?? []).map((authUser) => {
      const profile = profilesMap.get(authUser.id)
      const userLogStats = userLogsMap.get(authUser.id)

      const logsCount = userLogStats?.count || 0
      const avgScore = logsCount > 0 ? Math.round((userLogStats!.totalScore / logsCount) * 10) / 10 : 0

      return {
        id: authUser.id,
        email: authUser.email || profile?.email || 'No email',
        fullName: profile?.full_name || (authUser.user_metadata?.full_name as string) || 'Unnamed Engineer',
        currentPhase: profile?.current_phase || 'Phase 1',
        startDate: profile?.start_date || authUser.created_at.slice(0, 10),
        githubConnected: Boolean(profile?.github_connected),
        githubUsername: profile?.github_username || null,
        createdAt: authUser.created_at,
        lastSignInAt: authUser.last_sign_in_at || null,
        isEmailConfirmed: Boolean(authUser.email_confirmed_at),
        logsCount,
        avgScore,
        lastLogDate: userLogStats?.lastDate || null,
      }
    })

    // Sort by latest created first
    users.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const stats: AdminStats = {
      totalUsers: users.length,
      activeLoggersWeek: activeUserSetWeek.size,
      totalLogsFiled: totalPlatformLogs,
      platformAvgScore: totalPlatformLogs > 0 ? Math.round((totalPlatformScore / totalPlatformLogs) * 10) / 10 : 0,
      totalCommits: totalPlatformCommits,
    }

    return { users, stats, error: null }
  } catch (err: any) {
    console.error('[Admin Platform Data Error]:', err)
    return { users: [], stats: emptyStats(), error: err.message || 'Unknown admin error' }
  }
}

function emptyStats(): AdminStats {
  return {
    totalUsers: 0,
    activeLoggersWeek: 0,
    totalLogsFiled: 0,
    platformAvgScore: 0,
    totalCommits: 0,
  }
}
