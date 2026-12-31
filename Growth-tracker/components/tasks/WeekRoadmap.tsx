'use client'

// components/tasks/WeekRoadmap.tsx
// Shows the full 7-day task plan for the current week.
// Useful for planning ahead — click any day to view its tasks.

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, CalendarDays, Clock } from 'lucide-react'
import { getTasksForDate, totalMinutes, formatDayName } from '@/lib/roadmap/data'
import type { DayTasks } from '@/lib/roadmap/data'
import { cn } from '@/lib/utils'

interface WeekRoadmapProps {
  startDate: string     // user's profile start_date
  currentPhase: string
}

const DAY_NAMES: Array<keyof DayTasks> = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]

function getWeekDates(offsetWeeks = 0): string[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dow = today.getDay()
  const diffToMonday = dow === 0 ? -6 : 1 - dow
  const monday = new Date(today)
  monday.setDate(today.getDate() + diffToMonday + offsetWeeks * 7)

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d.toISOString().slice(0, 10)
  })
}

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function WeekRoadmap({ startDate, currentPhase }: WeekRoadmapProps) {
  const router = useRouter()
  const [weekOffset, setWeekOffset] = useState(0)
  const today = toISO(new Date())
  const weekDates = getWeekDates(weekOffset)

  const { weekFocus } = getTasksForDate(startDate, weekDates[0])

  const CATEGORY_COLORS: Record<string, string> = {
    engineering:   'bg-indigo-500',
    frontend:      'bg-violet-500',
    design:        'bg-pink-500',
    ai:            'bg-cyan-500',
    documentation: 'bg-amber-500',
    portfolio:     'bg-emerald-500',
    branding:      'bg-orange-500',
    health:        'bg-teal-500',
    learning:      'bg-blue-500',
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/20 to-violet-500/20 ring-1 ring-indigo-500/20">
          <CalendarDays className="h-4 w-4 text-indigo-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-white">Week {weekFocus.weekNumber} Roadmap</p>
          <p className="text-xs text-slate-500 truncate">{weekFocus.theme}</p>
        </div>
        {/* Week navigation */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setWeekOffset((o) => o - 1)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-white transition-all"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            disabled={weekOffset === 0}
            className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-white/10 hover:text-white transition-all disabled:opacity-30"
          >
            Today
          </button>
          <button
            onClick={() => setWeekOffset((o) => o + 1)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-white/10 hover:text-white transition-all"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Focus areas */}
      <div className="flex gap-1.5 px-5 py-3 border-b border-white/5 flex-wrap">
        {weekFocus.focusAreas.map((area) => (
          <span key={area} className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-slate-400">
            {area}
          </span>
        ))}
      </div>

      {/* Day grid */}
      <div className="divide-y divide-white/5">
        {DAY_NAMES.map((dayName, idx) => {
          const date = weekDates[idx]
          const { tasks } = getTasksForDate(startDate, date)
          const mins = totalMinutes(tasks)
          const isToday = date === today
          const isPast = date < today

          return (
            <button
              key={dayName}
              onClick={() => router.push(`/tasks?date=${date}`)}
              className={cn(
                'flex w-full items-center gap-4 px-5 py-3 text-left transition-colors',
                isToday ? 'bg-indigo-500/10' : 'hover:bg-white/[0.04]',
                isPast && !isToday && 'opacity-50'
              )}
            >
              {/* Day name + date */}
              <div className="w-24 flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <p className={cn(
                    'text-sm font-semibold',
                    isToday ? 'text-indigo-300' : 'text-white'
                  )}>
                    {formatDayName(dayName)}
                  </p>
                  {isToday && (
                    <span className="rounded-full bg-indigo-500 h-1.5 w-1.5" />
                  )}
                </div>
                <p className="text-xs text-slate-600">{date.slice(5)}</p>
              </div>

              {/* Task category dots */}
              <div className="flex-1 flex flex-wrap gap-1.5">
                {tasks.map((t) => (
                  <div
                    key={t.id}
                    className={cn(
                      'h-2 w-2 rounded-full opacity-70',
                      CATEGORY_COLORS[t.category] ?? 'bg-slate-500'
                    )}
                    title={t.task}
                  />
                ))}
              </div>

              {/* Task count + time */}
              <div className="flex items-center gap-3 flex-shrink-0 text-xs text-slate-500">
                <span>{tasks.length} tasks</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />{mins}m
                </span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="px-5 py-3 border-t border-white/5 flex flex-wrap gap-x-3 gap-y-1">
        {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
          <div key={cat} className="flex items-center gap-1">
            <div className={cn('h-2 w-2 rounded-full', color)} />
            <span className="text-[10px] text-slate-600 capitalize">{cat}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
