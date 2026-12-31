'use client'

// components/tasks/TaskProgressWidget.tsx — AeuxGlobal Design System Redesign
import { useEffect, useState } from 'react'
import { CheckSquare, TrendingUp, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DayCompletion {
  date: string
  displayDate: string
  dayName: string
  completedCount: number
  totalCount: number
  pct: number
}

interface TaskProgressWidgetProps {
  userId: string
}

export function TaskProgressWidget({ userId }: TaskProgressWidgetProps) {
  const [days, setDays] = useState<DayCompletion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [avgPct, setAvgPct] = useState(0)

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      try {
        const results: DayCompletion[] = []
        const today = new Date()

        for (let i = 6; i >= 0; i--) {
          const d = new Date(today)
          d.setDate(today.getDate() - i)
          const dateStr = d.toISOString().slice(0, 10)
          const displayDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })

          const res = await fetch(`/api/tasks/today?date=${dateStr}`)
          if (res.ok) {
            const data = await res.json()
            results.push({
              date: dateStr,
              displayDate,
              dayName,
              completedCount: data.completedCount ?? 0,
              totalCount: data.totalCount ?? 0,
              pct: data.completionPct ?? 0,
            })
          } else {
            results.push({
              date: dateStr,
              displayDate,
              dayName,
              completedCount: 0,
              totalCount: 0,
              pct: 0,
            })
          }
        }

        setDays(results)
        const withTasks = results.filter((r) => r.totalCount > 0)
        setAvgPct(
          withTasks.length > 0
            ? Math.round(withTasks.reduce((s, r) => s + r.pct, 0) / withTasks.length)
            : 0
        )
      } catch {
        // silently fallback
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [userId])

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle animate-pulse">
        <div className="h-4 w-36 rounded bg-[#E6EEEA] mb-4" />
        <div className="flex gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-16 flex-1 rounded-xl bg-[#F3F7F6]" />
          ))}
        </div>
      </div>
    )
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144]">
            <CheckSquare className="h-4 w-4 text-[#2CCB78]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#172827]">7-Day Task Completion</p>
            <p className="text-xs text-[#7B8985]">Weekly curriculum execution</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E5F4EB] text-[#0A4144]">
          <TrendingUp className="h-3.5 w-3.5 text-[#2CCB78]" />
          <span>{avgPct}% 7d avg</span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => {
          const isToday = d.date === today
          return (
            <div
              key={d.date}
              className={cn(
                'flex flex-col items-center justify-between p-2.5 rounded-xl border transition-all text-center',
                isToday
                  ? 'border-[#2CCB78] bg-[#E5F4EB]/40 shadow-sm'
                  : 'border-[#E6EEEA] bg-[#F8FAF9]'
              )}
            >
              <span className="text-[11px] font-bold text-[#7B8985]">{d.dayName}</span>
              
              <div className="my-1.5 w-full bg-[#E6EEEA] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-[#2CCB78] h-full rounded-full transition-all duration-300"
                  style={{ width: `${d.pct}%` }}
                />
              </div>

              <span className="text-xs font-bold text-[#172827] tabular-nums">
                {d.pct}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
