// components/daily-log/LogStreak.tsx — AeuxGlobal Design System Redesign
import { cn } from '@/lib/utils'
import type { DailyLog } from '@/types/database'
import { Flame } from 'lucide-react'

interface LogStreakProps {
  logs: Pick<DailyLog, 'log_date' | 'total_score'>[]
}

function getLastNDays(n: number): string[] {
  const days: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    )
  }
  return days
}

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function scoreToColor(score: number | undefined): string {
  if (score === undefined) return 'bg-[#F3F7F6] border-[#E6EEEA]'
  if (score >= 80) return 'bg-[#2CCB78] border-[#25b56a] text-[#0A373C]'
  if (score >= 60) return 'bg-[#0A4144] border-[#0A373C] text-white'
  if (score >= 40) return 'bg-[#E8794B] border-[#d86d40] text-white'
  return 'bg-[#B96B70] border-[#a65d62] text-white'
}

export function LogStreak({ logs }: LogStreakProps) {
  const days = getLastNDays(14)
  const logMap = new Map(logs.map((l) => [l.log_date, l.total_score]))

  // Calculate current streak
  let streak = 0
  const today = days[days.length - 1]
  for (let i = days.length - 1; i >= 0; i--) {
    if (logMap.has(days[i])) {
      streak++
    } else {
      if (days[i] !== today) break
    }
  }

  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8794B]/15 text-[#E8794B]">
            <Flame className="h-4 w-4 fill-[#E8794B]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#172827]">14-Day Consistency</p>
            <p className="text-xs text-[#7B8985]">Daily activity distribution</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-[#172827] tabular-nums flex items-center gap-1 justify-end">
            {streak}
            <span className="text-xs font-semibold text-[#E8794B]">days</span>
          </div>
          <div className="text-[11px] font-medium text-[#7B8985]">active streak</div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {/* Day labels */}
        {days.slice(7).map((d) => {
          const dayIdx = new Date(d + 'T00:00:00').getDay()
          return (
            <div key={`label-${d}`} className="text-center text-[10px] font-bold text-[#7B8985] pb-0.5">
              {DAY_LABELS[dayIdx]}
            </div>
          )
        })}
        {/* Last 7 days blocks */}
        {days.slice(7).map((d) => {
          const score = logMap.get(d)
          const isToday = d === today
          return (
            <div
              key={d}
              title={score !== undefined ? `${d}: ${score}/100 pts` : `${d}: No log`}
              className={cn(
                'h-9 rounded-xl border flex items-center justify-center text-xs font-bold transition-all cursor-default shadow-xs',
                scoreToColor(score),
                isToday && 'ring-2 ring-[#0A4144] ring-offset-1'
              )}
            >
              {score !== undefined ? score : ''}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-[#E6EEEA] flex items-center gap-3.5 flex-wrap">
        {[
          { label: '80+ High', color: 'bg-[#2CCB78]' },
          { label: '60–79 Solid', color: 'bg-[#0A4144]' },
          { label: '40–59 Fair', color: 'bg-[#E8794B]' },
          { label: '<40 Low', color: 'bg-[#B96B70]' },
          { label: 'Unlogged', color: 'bg-[#F3F7F6] border border-[#E6EEEA]' },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={cn('h-2.5 w-2.5 rounded-full', color)} />
            <span className="text-[10px] font-medium text-[#7B8985]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
