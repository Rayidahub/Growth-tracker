// app/history/page.tsx — AeuxGlobal Design System Redesign
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/ui/Toast'
import {
  History, ArrowUpRight, TrendingUp, TrendingDown,
  Minus, Clock, GitCommit, FileText, Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Log History — GrowthOS',
}

const PAGE_SIZE = 20

function scoreBadgeClass(score: number): string {
  if (score >= 80) return 'bg-[#E5F4EB] text-[#0A4144] border border-[#2CCB78]/40'
  if (score >= 60) return 'bg-[#0A4144]/10 text-[#0A4144] border border-[#0A4144]/20'
  if (score >= 40) return 'bg-[#E8794B]/15 text-[#E8794B] border border-[#E8794B]/30'
  return 'bg-[#B96B70]/15 text-[#B96B70] border border-[#B96B70]/30'
}

function formatDate(dateStr: string): { display: string; dayName: string } {
  const d = new Date(dateStr + 'T00:00:00')
  return {
    display: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
  }
}

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: { page?: string; min?: string; sort?: string }
}) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const page = Math.max(1, Number(searchParams.page ?? 1))
  const minScore = Number(searchParams.min ?? 0)
  const sort = searchParams.sort === 'asc' ? 'asc' : 'desc'

  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const [profileResult, logsResult, countResult] = await Promise.all([
    supabase.from('profiles').select('full_name, current_phase, email').eq('id', user.id).single(),
    supabase
      .from('daily_logs')
      .select('id, log_date, total_score, deep_work_hours, github_commits, public_documentation_done, biggest_learning, portfolio_project_name')
      .eq('user_id', user.id)
      .gte('total_score', minScore)
      .order('log_date', { ascending: sort === 'asc' })
      .range(from, to),
    supabase
      .from('daily_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('total_score', minScore),
  ])

  const profile = profileResult.data
  const logs = logsResult.data ?? []
  const totalCount = countResult.count ?? 0
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
      >
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
                  Log History
                </h1>
                <span className="rounded-full bg-[#E5F4EB] text-[#0A4144] px-3 py-0.5 text-xs font-bold border border-[#2CCB78]/30">
                  {totalCount} total entries
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
                Browse past reflections, deep work logs, and score breakdowns
              </p>
            </div>

            <Link
              href="/log"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A4144] hover:bg-[#0A373C] text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-all shadow-sm self-start sm:self-auto"
            >
              <Plus className="h-4 w-4 text-[#2CCB78]" />
              New Daily Log
            </Link>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle">
            {/* Sort toggle */}
            <form>
              <input type="hidden" name="page" value="1" />
              <input type="hidden" name="min" value={minScore} />
              <input type="hidden" name="sort" value={sort === 'desc' ? 'asc' : 'desc'} />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] px-3.5 py-1.5 text-xs font-semibold text-[#172827] hover:bg-[#E5F4EB] transition-all"
              >
                {sort === 'desc' ? (
                  <><TrendingDown className="h-3.5 w-3.5 text-[#0A4144]" /> Newest first</>
                ) : (
                  <><TrendingUp className="h-3.5 w-3.5 text-[#2CCB78]" /> Oldest first</>
                )}
              </button>
            </form>

            {/* Min score filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#7B8985] font-semibold">
              <span>Filter score:</span>
              {[0, 40, 60, 80].map((s) => (
                <Link
                  key={s}
                  href={`/history?page=1&min=${s}&sort=${sort}`}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-bold transition-all',
                    minScore === s
                      ? 'bg-[#0A4144] text-white shadow-xs'
                      : 'border border-[#E6EEEA] bg-[#F8FAF9] text-[#7B8985] hover:text-[#172827] hover:bg-white'
                  )}
                >
                  {s === 0 ? 'All' : `${s}+`}
                </Link>
              ))}
            </div>
          </div>

          {/* Log list */}
          {logs.length === 0 ? (
            <div className="rounded-2xl border border-[#E6EEEA] bg-white p-12 text-center shadow-card-subtle">
              <p className="text-[#7B8985] text-sm font-medium">No logs found matching your filter criteria.</p>
              <Link
                href="/log"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0A4144] bg-[#E5F4EB] px-4 py-2 rounded-xl transition-colors"
              >
                Create new entry →
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle overflow-hidden divide-y divide-[#E6EEEA]">
              {logs.map((log, idx) => {
                const prev = logs[idx + 1]
                const delta = prev ? log.total_score - prev.total_score : null
                const { display, dayName } = formatDate(log.log_date)

                return (
                  <Link
                    key={log.id}
                    href={`/log?date=${log.log_date}`}
                    className="group flex items-start gap-4 px-5 py-4 hover:bg-[#F8FAF9] transition-colors"
                  >
                    {/* Date */}
                    <div className="w-28 flex-shrink-0">
                      <p className="text-sm font-bold text-[#172827] group-hover:text-[#0A4144] transition-colors">
                        {display}
                      </p>
                      <p className="text-xs text-[#7B8985] font-medium">{dayName}</p>
                    </div>

                    {/* Middle info */}
                    <div className="flex-1 min-w-0 space-y-1">
                      {log.portfolio_project_name && (
                        <p className="text-xs font-semibold text-[#0A4144] truncate">
                          📁 {log.portfolio_project_name}
                        </p>
                      )}
                      {log.biggest_learning && (
                        <p className="text-xs text-[#7B8985] truncate font-medium">
                          💡 {log.biggest_learning}
                        </p>
                      )}
                      <div className="flex items-center gap-3.5 text-xs text-[#7B8985] font-semibold pt-0.5">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#0A4144]" />
                          {log.deep_work_hours}h focus
                        </span>
                        <span className="flex items-center gap-1">
                          <GitCommit className="h-3 w-3 text-[#0A4144]" />
                          {log.github_commits} commits
                        </span>
                        {log.public_documentation_done && (
                          <span className="flex items-center gap-1 text-[#2CCB78] font-bold">
                            <FileText className="h-3 w-3" />
                            docs done
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Delta indicator */}
                    {delta !== null && (
                      <div className={cn(
                        'hidden sm:flex items-center gap-0.5 text-xs font-bold flex-shrink-0 mt-1',
                        delta > 0 ? 'text-[#2CCB78]' : delta < 0 ? 'text-[#B96B70]' : 'text-[#7B8985]'
                      )}>
                        {delta > 0 ? <TrendingUp className="h-3.5 w-3.5" /> :
                         delta < 0 ? <TrendingDown className="h-3.5 w-3.5" /> :
                         <Minus className="h-3.5 w-3.5" />}
                        {delta > 0 ? `+${delta}` : delta}
                      </div>
                    )}

                    {/* Score badge */}
                    <span className={cn(
                      'flex-shrink-0 rounded-full px-3 py-1 text-xs font-bold tabular-nums',
                      scoreBadgeClass(log.total_score)
                    )}>
                      {log.total_score} pts
                    </span>

                    <ArrowUpRight className="h-4 w-4 text-[#A5B3AF] group-hover:text-[#0A4144] flex-shrink-0 transition-colors mt-1" />
                  </Link>
                )
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              {page > 1 && (
                <Link
                  href={`/history?page=${page - 1}&min=${minScore}&sort=${sort}`}
                  className="rounded-xl border border-[#E6EEEA] bg-white px-4 py-2 text-xs font-bold text-[#172827] hover:bg-[#F3F7F6] transition-all shadow-card-subtle"
                >
                  ← Previous
                </Link>
              )}
              <span className="text-xs font-semibold text-[#7B8985] px-3">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={`/history?page=${page + 1}&min=${minScore}&sort=${sort}`}
                  className="rounded-xl border border-[#E6EEEA] bg-white px-4 py-2 text-xs font-bold text-[#172827] hover:bg-[#F3F7F6] transition-all shadow-card-subtle"
                >
                  Next →
                </Link>
              )}
            </div>
          )}
        </div>
      </AppShell>
    </ToastProvider>
  )
}
