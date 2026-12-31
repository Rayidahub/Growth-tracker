'use client'

// components/recap/RecapHistory.tsx — AeuxGlobal Design System Redesign
import { TrendingUp, TrendingDown, Clock, ChevronRight } from 'lucide-react'
import type { WeeklyRecap } from '@/lib/recap/types'
import { formatWeekRange } from '@/lib/recap/types'
import { cn } from '@/lib/utils'

interface RecapHistoryProps {
  recaps: Pick<WeeklyRecap, 'id' | 'week_start' | 'week_end' | 'recap_data' | 'generated_at'>[]
  activeId: string | null
  onSelect: (recap: Pick<WeeklyRecap, 'id' | 'week_start' | 'week_end' | 'recap_data' | 'generated_at'>) => void
}

export function RecapHistory({ recaps, activeId, onSelect }: RecapHistoryProps) {
  if (recaps.length === 0) return null

  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E6EEEA] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#0A4144]" />
          <p className="text-sm font-bold text-[#172827]">Past Weekly Retrospectives</p>
        </div>
        <span className="rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-xs font-bold text-[#0A4144]">
          {recaps.length}
        </span>
      </div>
      <div className="divide-y divide-[#E6EEEA]">
        {recaps.map((r) => {
          const avg    = r.recap_data?.weekSummary?.thisWeekAvg ?? 0
          const prev   = r.recap_data?.weekSummary?.lastWeekAvg ?? 0
          const change = avg - prev
          const isActive = r.id === activeId

          return (
            <button
              key={r.id}
              onClick={() => onSelect(r)}
              className={cn(
                'flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors',
                isActive ? 'bg-[#E5F4EB]/60 border-l-4 border-[#0A4144]' : 'hover:bg-[#F8FAF9]'
              )}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#172827] truncate">
                  {formatWeekRange(r.week_start, r.week_end)}
                </p>
                <p className="text-xs text-[#7B8985] mt-0.5 font-medium">
                  {new Date(r.generated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {change !== 0 && (
                  <span className={cn(
                    'text-xs font-bold flex items-center gap-0.5',
                    change > 0 ? 'text-[#2CCB78]' : 'text-[#B96B70]'
                  )}>
                    {change > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {change > 0 ? '+' : ''}{change.toFixed(1)}
                  </span>
                )}
                <span className="font-extrabold text-[#0A4144] text-sm tabular-nums">
                  {avg.toFixed(1)} pts
                </span>
                <ChevronRight className="h-4 w-4 text-[#A5B3AF]" />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
