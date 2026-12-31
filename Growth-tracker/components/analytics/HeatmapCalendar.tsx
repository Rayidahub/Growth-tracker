'use client'

// components/analytics/HeatmapCalendar.tsx — AeuxGlobal Design System Redesign
import { useMemo, useState } from 'react'
import type { HeatmapDay } from '@/lib/analytics/computeStats'
import { cn } from '@/lib/utils'

interface HeatmapCalendarProps {
  days: HeatmapDay[]
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

function scoreToFill(score: number | null): string {
  if (score === null) return '#F3F7F6'
  if (score >= 85) return '#2CCB78'
  if (score >= 70) return '#0A4144'
  if (score >= 55) return '#0A373C'
  if (score >= 40) return '#E8794B'
  return '#B96B70'
}

const CELL = 13
const GAP  = 3

export function HeatmapCalendar({ days }: HeatmapCalendarProps) {
  const [tooltip, setTooltip] = useState<{ day: HeatmapDay; x: number; y: number } | null>(null)

  const { weeks, monthLabels } = useMemo(() => {
    const padded: (HeatmapDay | null)[] = []
    const firstDOW = days[0]?.dayOfWeek ?? 0
    for (let i = 0; i < firstDOW; i++) padded.push(null)
    padded.push(...days)

    const weeks: (HeatmapDay | null)[][] = []
    for (let i = 0; i < padded.length; i += 7) {
      weeks.push(padded.slice(i, i + 7))
    }

    const monthLabels: { label: string; col: number }[] = []
    let lastMonth = -1
    weeks.forEach((week, col) => {
      const firstReal = week.find(Boolean)
      if (!firstReal) return
      const m = new Date(firstReal.date + 'T00:00:00').getMonth()
      if (m !== lastMonth) {
        monthLabels.push({ label: MONTHS[m], col })
        lastMonth = m
      }
    })

    return { weeks, monthLabels }
  }, [days])

  const totalCols = weeks.length
  const svgWidth = totalCols * (CELL + GAP) + 36
  const svgHeight = 7 * (CELL + GAP) + 24

  return (
    <div className="relative rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-bold text-[#172827]">Annual Consistency Heatmap</p>
          <p className="text-xs text-[#7B8985]">52-week activity density and scores</p>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 rounded-xl bg-[#0A4144] text-white px-3 py-1.5 text-xs shadow-xl border border-[#0A373C]"
          style={{ left: tooltip.x + 12, top: tooltip.y - 36 }}
        >
          <p className="font-bold">{tooltip.day.displayDate}</p>
          <p className="text-[#2CCB78] font-semibold">
            {tooltip.day.score !== null ? `Score: ${tooltip.day.score}/100 pts` : 'No log filed'}
          </p>
        </div>
      )}

      <div className="overflow-x-auto">
        <svg
          width={svgWidth}
          height={svgHeight}
          className="select-none"
          onMouseLeave={() => setTooltip(null)}
        >
          {/* Month labels */}
          {monthLabels.map(({ label, col }) => (
            <text
              key={`${label}-${col}`}
              x={col * (CELL + GAP) + 32}
              y={12}
              fontSize="10"
              fill="#7B8985"
              fontWeight="600"
            >
              {label}
            </text>
          ))}

          {/* Day of week labels */}
          {[1, 3, 5].map((dow) => (
            <text
              key={dow}
              x={22}
              y={24 + dow * (CELL + GAP) + CELL - 2}
              fontSize="9"
              textAnchor="end"
              fill="#7B8985"
              fontWeight="600"
            >
              {DAYS[dow]}
            </text>
          ))}

          {/* Grid cells */}
          {weeks.map((week, col) =>
            week.map((day, row) => {
              if (!day) return null
              const x = 32 + col * (CELL + GAP)
              const y = 20 + row * (CELL + GAP)
              const fill = scoreToFill(day.score)

              return (
                <rect
                  key={day.date}
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  rx="3"
                  fill={fill}
                  stroke="#E6EEEA"
                  strokeWidth="0.5"
                  className="transition-transform duration-100 hover:scale-125 cursor-pointer origin-center"
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    setTooltip({ day, x: rect.left, y: rect.top })
                  }}
                />
              )
            })
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-[#E6EEEA] flex items-center justify-between flex-wrap gap-2 text-xs">
        <span className="text-[#7B8985] font-medium">Lower</span>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-sm bg-[#F3F7F6] border border-[#E6EEEA]" title="No log" />
          <div className="h-3 w-3 rounded-sm bg-[#B96B70]" title="<40" />
          <div className="h-3 w-3 rounded-sm bg-[#E8794B]" title="40-54" />
          <div className="h-3 w-3 rounded-sm bg-[#0A373C]" title="55-69" />
          <div className="h-3 w-3 rounded-sm bg-[#0A4144]" title="70-84" />
          <div className="h-3 w-3 rounded-sm bg-[#2CCB78]" title="85+" />
        </div>
        <span className="text-[#7B8985] font-medium">Higher</span>
      </div>
    </div>
  )
}
