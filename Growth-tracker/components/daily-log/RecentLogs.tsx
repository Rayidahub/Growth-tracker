// components/daily-log/RecentLogs.tsx — AeuxGlobal Design System Redesign
import Link from 'next/link'
import { ArrowUpRight, TrendingUp, TrendingDown, Minus, Clock, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DailyLog } from '@/types/database'

interface RecentLogsProps {
  logs: Pick<DailyLog, 'id' | 'log_date' | 'total_score' | 'deep_work_hours' | 'github_commits'>[]
}

function scoreBadgeClass(score: number): string {
  if (score >= 80) return 'bg-[#E5F4EB] text-[#0A4144] border border-[#2CCB78]/40'
  if (score >= 60) return 'bg-[#0A4144]/10 text-[#0A4144] border border-[#0A4144]/20'
  if (score >= 40) return 'bg-[#E8794B]/15 text-[#E8794B] border border-[#E8794B]/30'
  return 'bg-[#B96B70]/15 text-[#B96B70] border border-[#B96B70]/30'
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function RecentLogs({ logs }: RecentLogsProps) {
  if (logs.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-7 text-center shadow-card-subtle">
        <div className="mx-auto h-11 w-11 rounded-2xl bg-[#E5F4EB] flex items-center justify-center text-[#0A4144] mb-3">
          <BookOpen className="h-5 w-5 text-[#2CCB78]" />
        </div>
        <p className="text-sm font-bold text-[#172827]">No logs recorded yet</p>
        <p className="text-xs text-[#7B8985] mt-1">Start tracking your deep work and daily commits.</p>
        <Link
          href="/log"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0A4144] bg-[#E5F4EB] hover:bg-[#d8eedf] px-3.5 py-2 rounded-xl transition-colors"
        >
          Create First Log <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EEEA]">
        <div>
          <p className="text-sm font-bold text-[#172827]">Recent Logs</p>
          <p className="text-xs text-[#7B8985]">Historical day-by-day performance</p>
        </div>
        <Link
          href="/history"
          className="text-xs font-semibold text-[#0A4144] hover:text-[#2CCB78] transition-colors flex items-center gap-1"
        >
          View all <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-[#E6EEEA]">
        {logs.slice(0, 5).map((log, idx) => {
          const prev = logs[idx + 1]
          const delta = prev ? log.total_score - prev.total_score : null

          return (
            <Link
              key={log.id}
              href={`/log?date=${log.log_date}`}
              className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#F8FAF9] transition-colors group"
            >
              {/* Date */}
              <div className="min-w-[110px]">
                <p className="text-sm font-bold text-[#172827] group-hover:text-[#0A4144] transition-colors">
                  {formatDate(log.log_date)}
                </p>
                <p className="text-xs text-[#7B8985]">{log.log_date}</p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 flex-1 text-xs text-[#7B8985] font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#0A4144]" />
                  {log.deep_work_hours}h focus
                </span>
                <span>{log.github_commits} commits</span>
              </div>

              {/* Delta */}
              {delta !== null && (
                <div className={cn(
                  'hidden sm:flex items-center gap-0.5 text-xs font-bold',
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
                'rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums',
                scoreBadgeClass(log.total_score)
              )}>
                {log.total_score} pts
              </span>

              <ArrowUpRight className="h-4 w-4 text-[#A5B3AF] group-hover:text-[#0A4144] transition-colors" />
            </Link>
          )
        })}
      </div>
    </div>
  )
}
