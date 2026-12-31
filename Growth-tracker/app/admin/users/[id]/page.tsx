// app/admin/users/[id]/page.tsx — Admin 360° Full User Inspector (AeuxGlobal Design System)
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { isUserAdmin } from '@/lib/auth/admin'
import { getUserDeepDive } from '@/lib/admin/userDeepDive'
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  createAdminSessionToken,
  validateAdminSessionToken,
} from '@/lib/auth/adminSession'
import { AppShell } from '@/components/layout/AppShell'
import { AdminSessionGuard } from '@/components/admin/AdminSessionGuard'
import {
  ArrowLeft, Shield, Clock, GitCommit, Bug, Flame,
  CheckCircle2, Sparkles, BookOpen, Layers, Users, Calendar,
  Code2, Target, Award, FileText, ChevronRight
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Engineer 360° Inspection — Admin GrowthOS',
  description: 'Comprehensive audit of developer activity, deep work hours, daily logs, and task completions from scratch.',
}

export default async function AdminUserDeepDivePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: targetUserId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const isAdmin = isUserAdmin(user.email, user.app_metadata)
  if (!isAdmin) redirect('/dashboard')

  // Validate or initialize secure admin session timeout tracking
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value

  if (sessionToken) {
    const validation = validateAdminSessionToken(sessionToken)
    if (!validation.valid && validation.reason === 'expired') {
      cookieStore.delete(ADMIN_SESSION_COOKIE)
      redirect(`/login?timeout=admin&redirectTo=/admin/users/${targetUserId}`)
    }
  } else {
    const token = createAdminSessionToken(user.id, user.email || '')
    cookieStore.set(ADMIN_COOKIE_OPTIONS.name, token, {
      httpOnly: ADMIN_COOKIE_OPTIONS.httpOnly,
      secure: ADMIN_COOKIE_OPTIONS.secure,
      sameSite: ADMIN_COOKIE_OPTIONS.sameSite,
      path: ADMIN_COOKIE_OPTIONS.path,
      maxAge: ADMIN_COOKIE_OPTIONS.maxAge,
    })
  }

  const data = await getUserDeepDive(targetUserId)
  if (!data) notFound()

  const { profile, stats, pillarAverages, logs, summaries, curriculumCompletions, teams } = data

  const initials = profile.full_name
    ? profile.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'EN'

  return (
    <AppShell userEmail={user.email} userName="Executive Admin" isAdmin={true}>
      <AdminSessionGuard />
      <div className="space-y-6 max-w-6xl mx-auto pb-12">
        {/* Top Breadcrumb & Return */}
        <div className="flex items-center justify-between">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0A4144] hover:text-[#2CCB78] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to User Management
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4EB] px-3 py-1 text-xs font-bold text-[#0A4144]">
            <Shield className="h-3.5 w-3.5 text-[#2CCB78]" />
            Full 360° Audit Dossier
          </span>
        </div>

        {/* Profile Identity Card */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0A4144] text-[#2CCB78] text-xl font-black">
                {initials}
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-[#172827]">{profile.full_name}</h1>
                  <span className="rounded-full bg-[#0A4144] px-2.5 py-0.5 text-xs font-bold text-white">
                    {profile.current_phase || 'Phase 1'}
                  </span>
                  <span className="rounded-full bg-[#F3F7F6] border border-[#E6EEEA] px-2.5 py-0.5 text-xs font-semibold text-[#7B8985]">
                    Engineer
                  </span>
                </div>
                <p className="text-xs text-[#7B8985] mt-1 font-medium">{profile.email}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-[#7B8985]">
                  {profile.github_username && (
                    <span className="inline-flex items-center gap-1 text-[#0A4144] font-semibold">
                      <Code2 className="h-3.5 w-3.5 text-[#2CCB78]" />
                      @{profile.github_username}
                    </span>
                  )}
                  <span>Joined: {new Date(profile.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Quick Score Gauge */}
            <div className="flex items-center gap-4 bg-[#F3F7F6] px-5 py-3 rounded-2xl border border-[#E6EEEA] self-stretch md:self-auto justify-center">
              <div className="text-right">
                <p className="text-[11px] font-bold text-[#7B8985] uppercase tracking-wider">Average Score</p>
                <p className="text-2xl font-black text-[#0A4144]">{stats.averageScore}<span className="text-xs text-[#7B8985]">/100</span></p>
                <p className="text-[10px] text-[#2CCB78] font-bold">Peak: {stats.highestScore} pts</p>
              </div>
              <div className="h-10 w-px bg-[#E6EEEA]" />
              <div>
                <p className="text-[11px] font-bold text-[#7B8985] uppercase tracking-wider">Active Streak</p>
                <p className="text-2xl font-black text-[#E8794B] flex items-center gap-1">
                  <Flame className="h-5 w-5 fill-[#E8794B]" />
                  {stats.currentStreak} <span className="text-xs text-[#7B8985]">days</span>
                </p>
                <p className="text-[10px] text-[#7B8985] font-medium">Record: {stats.longestStreak} days</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lifetime Activity Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle">
            <div className="flex items-center justify-between text-[#7B8985] mb-2">
              <span className="text-[11px] font-bold uppercase">Deep Work</span>
              <Clock className="h-4 w-4 text-[#2CCB78]" />
            </div>
            <p className="text-xl font-black text-[#172827]">{stats.totalDeepWorkHours} <span className="text-xs font-medium text-[#7B8985]">hrs</span></p>
            <p className="text-[10px] text-[#7B8985] mt-1 font-medium">{stats.totalLogs} total daily logs</p>
          </div>

          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle">
            <div className="flex items-center justify-between text-[#7B8985] mb-2">
              <span className="text-[11px] font-bold uppercase">Git Commits</span>
              <GitCommit className="h-4 w-4 text-[#0A4144]" />
            </div>
            <p className="text-xl font-black text-[#172827]">{stats.totalCommits}</p>
            <p className="text-[10px] text-[#7B8985] mt-1 font-medium">Pushed to repositories</p>
          </div>

          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle">
            <div className="flex items-center justify-between text-[#7B8985] mb-2">
              <span className="text-[11px] font-bold uppercase">Bugs Solved</span>
              <Bug className="h-4 w-4 text-[#2CCB78]" />
            </div>
            <p className="text-xl font-black text-[#172827]">{stats.totalBugsSolved}</p>
            <p className="text-[10px] text-[#7B8985] mt-1 font-medium">Resolved in code</p>
          </div>

          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle">
            <div className="flex items-center justify-between text-[#7B8985] mb-2">
              <span className="text-[11px] font-bold uppercase">Curriculum</span>
              <CheckCircle2 className="h-4 w-4 text-[#2CCB78]" />
            </div>
            <p className="text-xl font-black text-[#172827]">{stats.curriculumTasksCompleted}</p>
            <p className="text-[10px] text-[#7B8985] mt-1 font-medium">Phase tasks checked</p>
          </div>

          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle">
            <div className="flex items-center justify-between text-[#7B8985] mb-2">
              <span className="text-[11px] font-bold uppercase">Team Tasks</span>
              <Users className="h-4 w-4 text-[#0A4144]" />
            </div>
            <p className="text-xl font-black text-[#172827]">{stats.teamTasksCompleted}</p>
            <p className="text-[10px] text-[#7B8985] mt-1 font-medium">Collaborative milestones</p>
          </div>
        </div>

        {/* 7-Pillar Breakdown & Teams */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 7-Pillar Competency Meters */}
          <div className="lg:col-span-2 rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6EEEA]">
              <div>
                <h3 className="text-base font-bold text-[#172827]">7-Pillar Competency Breakdown</h3>
                <p className="text-xs text-[#7B8985]">Weighted scoring distribution calculated across all daily check-ins</p>
              </div>
              <span className="text-xs font-bold text-[#0A4144] bg-[#E5F4EB] px-2.5 py-1 rounded-full">
                7 Core Dimensions
              </span>
            </div>

            <div className="space-y-3.5 pt-1">
              {[
                { name: 'Coding & Architecture', score: pillarAverages.coding, max: 25 },
                { name: 'Product Design Practice', score: pillarAverages.product, max: 15 },
                { name: 'Technical Documentation', score: pillarAverages.docs, max: 15 },
                { name: 'Engineering Brand & Proof', score: pillarAverages.brand, max: 10 },
                { name: 'Portfolio Projects Progress', score: pillarAverages.portfolio, max: 15 },
                { name: 'Discipline & Deep Work', score: pillarAverages.discipline, max: 10 },
                { name: 'Health & Recovery', score: pillarAverages.health, max: 10 },
              ].map((pillar) => {
                const percent = Math.min(100, Math.round((pillar.score / pillar.max) * 100))
                return (
                  <div key={pillar.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#172827]">{pillar.name}</span>
                      <span className="text-[#0A4144] font-bold">
                        {pillar.score} <span className="text-[#7B8985] font-normal">/ {pillar.max} pts</span> ({percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F3F7F6] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2CCB78] transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Teams and Affiliations */}
          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6EEEA]">
              <div>
                <h3 className="text-base font-bold text-[#172827]">Assigned Squads</h3>
                <p className="text-xs text-[#7B8985]">Collaborative groups</p>
              </div>
              <Users className="h-4 w-4 text-[#0A4144]" />
            </div>

            {teams.length === 0 ? (
              <div className="text-center py-8 text-[#7B8985] text-xs">
                Not a member of any collaborative teams yet.
              </div>
            ) : (
              <div className="space-y-3">
                {teams.map((t) => (
                  <Link
                    key={t.id}
                    href={`/teams/${t.id}`}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#E6EEEA] hover:border-[#2CCB78] hover:bg-[#F8FAF9] transition-all group"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#172827] group-hover:text-[#0A4144]">{t.name}</p>
                      <p className="text-[10px] text-[#7B8985]">Joined {new Date(t.joinedAt).toLocaleDateString()}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E5F4EB] text-[#0A4144] uppercase">
                      {t.role}
                    </span>
                  </Link>
                ))}
              </div>
            )}

            {/* AI Summaries Count */}
            <div className="mt-6 pt-4 border-t border-[#E6EEEA]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#7B8985] font-medium">AI Weekly Recaps:</span>
                <span className="font-bold text-[#0A4144]">{summaries.length} generated</span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="text-[#7B8985] font-medium">Curriculum Tasks Done:</span>
                <span className="font-bold text-[#2CCB78]">{curriculumCompletions.length} verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* All Daily Logs From Scratch */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E6EEEA] gap-2">
            <div>
              <h3 className="text-base font-bold text-[#172827]">Comprehensive Daily Logs Archive</h3>
              <p className="text-xs text-[#7B8985]">Complete history of all work logs recorded by this engineer from scratch</p>
            </div>
            <span className="text-xs font-bold text-[#0A4144] bg-[#F3F7F6] border border-[#E6EEEA] px-3 py-1 rounded-full w-fit">
              {logs.length} Total Logs
            </span>
          </div>

          {logs.length === 0 ? (
            <div className="text-center py-12 text-[#7B8985] text-xs">
              No daily engineering logs recorded yet for this engineer.
            </div>
          ) : (
            <div className="space-y-4 divide-y divide-[#E6EEEA]">
              {logs.map((log) => (
                <div key={log.id} className="pt-4 first:pt-0 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-[#0A4144]" />
                      <span className="text-xs font-bold text-[#172827]">
                        {new Date(log.log_date).toLocaleDateString(undefined, {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E5F4EB] text-[#2CCB78]">
                        Score: {log.total_score ?? 0} pts
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-[#7B8985] flex-wrap">
                      <span><strong>{log.deep_work_hours || 0}</strong> hrs deep work</span>
                      <span>•</span>
                      <span><strong>{log.github_commits || 0}</strong> commits</span>
                      {log.portfolio_project_name && (
                        <>
                          <span>•</span>
                          <span>Project: <strong>{log.portfolio_project_name}</strong> ({log.portfolio_progress_percent || 0}%)</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Written notes & learnings */}
                  {(log.biggest_learning || log.biggest_challenge || log.bug_solved) && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F8FAF9] p-3.5 rounded-xl border border-[#E6EEEA] text-xs">
                      {log.biggest_learning && (
                        <div>
                          <p className="font-bold text-[#0A4144] mb-1 flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5 text-[#2CCB78]" /> Biggest Learning:
                          </p>
                          <p className="text-[#172827] whitespace-pre-wrap">{log.biggest_learning}</p>
                        </div>
                      )}
                      {log.biggest_challenge && (
                        <div>
                          <p className="font-bold text-[#B96B70] mb-1 flex items-center gap-1">
                            <Bug className="h-3.5 w-3.5" /> Biggest Challenge:
                          </p>
                          <p className="text-[#172827] whitespace-pre-wrap">{log.biggest_challenge}</p>
                        </div>
                      )}
                      {log.bug_solved && (
                        <div>
                          <p className="font-bold text-[#0A4144] mb-1 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#2CCB78]" /> Bug Solved:
                          </p>
                          <p className="text-[#172827] whitespace-pre-wrap">{log.bug_solved}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Weekly Retrospectives */}
        {summaries.length > 0 && (
          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6EEEA]">
              <div>
                <h3 className="text-base font-bold text-[#172827]">AI Weekly Retrospective Recaps</h3>
                <p className="text-xs text-[#7B8985]">Automated synthesis of weekly progress, blockers, and recommendations</p>
              </div>
              <Sparkles className="h-4 w-4 text-[#2CCB78]" />
            </div>

            <div className="space-y-4">
              {summaries.map((s) => (
                <div key={s.id} className="p-4 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0A4144]">
                      Week of {new Date(s.week_start).toLocaleDateString()} – {new Date(s.week_end).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] text-[#7B8985]">
                      Model: {s.model_used}
                    </span>
                  </div>
                  <p className="text-xs text-[#172827] leading-relaxed whitespace-pre-wrap">{s.recap_text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
