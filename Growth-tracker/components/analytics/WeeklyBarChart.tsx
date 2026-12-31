'use client'

// components/analytics/WeeklyBarChart.tsx — AeuxGlobal Design System Redesign
import { useState, useMemo } from 'react'
import type { WeeklyBucket } from '@/lib/analytics/computeStats'

interface WeeklyBarChartProps {
  data: WeeklyBucket[]
  metric?: 'avgScore' | 'totalHours' | 'totalCommits'
}

const METRIC_CONFIG = {
  avgScore:    { label: 'Avg Score',    max: 100, color: '#2CCB78', unit: 'pts' },
  totalHours:  { label: 'Focus Hours',  max: 50,  color: '#0A4144', unit: 'h'   },
  totalCommits:{ label: 'Commits',      max: 50,  color: '#E8794B', unit: ''    },
}

const W = 560
const H = 160
const PAD = { top: 12, right: 8, bottom: 28, left: 28 }

export function WeeklyBarChart({ data, metric = 'avgScore' }: WeeklyBarChartProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const cfg = METRIC_CONFIG[metric]

  const bars = useMemo(() => {
    if (data.length === 0) return []
    const chartW = W - PAD.left - PAD.right
    const chartH = H - PAD.top - PAD.bottom
    const barW = Math.max(10, chartW / data.length - 8)
    const dynamicMax = Math.max(...data.map((d) => d[metric]), cfg.max * 0.3)

    return data.map((d, i) => {
      const val = d[metric]
      const x = PAD.left + (i / data.length) * chartW + (chartW / data.length - barW) / 2
      const barH = (val / dynamicMax) * chartH
      const y = PAD.top + chartH - barH

      return { x, y, w: barW, h: barH, val, label: d.weekLabel, logCount: d.logCount }
    })
  }, [data, metric, cfg.max])

  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle">
        <p className="text-xs text-[#7B8985]">Not enough weekly data yet</p>
      </div>
    )
  }

  return (
    <div className="relative rounded-2xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle overflow-hidden">
      {/* Tooltip */}
      {hovered !== null && bars[hovered] && (
        <div
          className="pointer-events-none absolute z-10 rounded-xl bg-[#0A4144] text-white px-2.5 py-1.5 text-xs shadow-lg border border-[#0A373C]"
          style={{
            left: `${(bars[hovered].x / W) * 100}%`,
            top: 8,
            transform: 'translateX(-50%)',
          }}
        >
          <p className="font-bold">{bars[hovered].label}</p>
          <p className="text-[#2CCB78] font-bold">
            {bars[hovered].val} {cfg.unit}
          </p>
        </div>
      )}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible select-none"
        onMouseLeave={() => setHovered(null)}
      >
        {/* Grid lines */}
        {[0, 0.5, 1].map((pct) => {
          const y = PAD.top + (H - PAD.top - PAD.bottom) * pct
          return (
            <line
              key={pct}
              x1={PAD.left} y1={y}
              x2={W - PAD.right} y2={y}
              stroke="#E6EEEA"
              strokeWidth="1"
            />
          )
        })}

        {/* Bars */}
        {bars.map((bar, i) => (
          <g key={i}>
            <rect
              x={bar.x}
              y={bar.y}
              width={bar.w}
              height={Math.max(bar.h, 2)}
              rx="4"
              fill={cfg.color}
              className="transition-all duration-300 cursor-pointer hover:opacity-85"
              onMouseEnter={() => setHovered(i)}
            />
            {/* Label */}
            <text
              x={bar.x + bar.w / 2}
              y={H - 8}
              textAnchor="middle"
              fontSize="10"
              fill="#7B8985"
              fontWeight="600"
            >
              {bar.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
