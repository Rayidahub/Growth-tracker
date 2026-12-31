'use client'

// components/analytics/ScoreTrendChart.tsx — AeuxGlobal Design System Redesign
import { useMemo, useState } from 'react'
import type { DailyPoint } from '@/lib/analytics/computeStats'

interface ScoreTrendChartProps {
  data: DailyPoint[]
  height?: number
  showCommits?: boolean
}

const W = 600
const H = 200
const PAD = { top: 16, right: 16, bottom: 32, left: 32 }

function lerp(value: number, inMin: number, inMax: number, outMin: number, outMax: number) {
  if (inMax === inMin) return (outMin + outMax) / 2
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin)
}

export function ScoreTrendChart({ data, height = 200, showCommits = false }: ScoreTrendChartProps) {
  const [hovered, setHovered] = useState<number | null>(null)

  const { scorePath, scoreAreaPath, commitBars, xTicks, yTicks, points } = useMemo(() => {
    if (data.length === 0) return { scorePath: '', scoreAreaPath: '', commitBars: [], xTicks: [], yTicks: [], points: [] }

    const chartW = W - PAD.left - PAD.right
    const chartH = H - PAD.top - PAD.bottom

    const minScore = 0
    const maxScore = 100

    const maxCommits = Math.max(...data.map((d) => d.commits), 1)

    const pts = data.map((d, i) => ({
      x: PAD.left + lerp(i, 0, data.length - 1, 0, chartW),
      y: PAD.top + lerp(d.totalScore, maxScore, minScore, 0, chartH),
      score: d.totalScore,
      commits: d.commits,
      label: d.displayDate,
      date: d.date,
    }))

    const scorePath = pts.reduce((path, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`
      const prev = pts[i - 1]
      const cx = (prev.x + pt.x) / 2
      return `${path} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`
    }, '')

    const lastPt = pts[pts.length - 1]
    const firstPt = pts[0]
    const scoreAreaPath = `${scorePath} L ${lastPt.x} ${PAD.top + chartH} L ${firstPt.x} ${PAD.top + chartH} Z`

    const barW = Math.max(2, chartW / data.length - 4)
    const commitBars = showCommits ? pts.map((pt, i) => ({
      x: pt.x - barW / 2,
      y: PAD.top + chartH - lerp(data[i].commits, 0, maxCommits, 0, chartH * 0.3),
      w: barW,
      h: lerp(data[i].commits, 0, maxCommits, 0, chartH * 0.3),
      commits: data[i].commits,
    })) : []

    const xTicks = pts.filter((_, i) => i === 0 || i === Math.floor(pts.length / 2) || i === pts.length - 1)
    const yTicks = [0, 25, 50, 75, 100].map((v) => ({
      val: v,
      y: PAD.top + lerp(v, maxScore, minScore, 0, chartH),
      label: String(v),
    }))

    return { scorePath, scoreAreaPath, commitBars, xTicks, yTicks, points: pts }
  }, [data, showCommits])

  if (data.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle">
        <p className="text-xs text-[#7B8985]">No score history available yet</p>
      </div>
    )
  }

  const hoveredPt = hovered !== null ? points[hovered] : null

  return (
    <div className="relative rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle overflow-hidden">
      {/* Tooltip */}
      {hoveredPt && (
        <div
          className="pointer-events-none absolute z-10 rounded-xl bg-[#0A4144] text-white px-3 py-1.5 text-xs shadow-lg border border-[#0A373C]"
          style={{
            left: `${(hoveredPt.x / W) * 100}%`,
            top: 16,
            transform: 'translateX(-50%)',
          }}
        >
          <p className="font-bold">{hoveredPt.label}</p>
          <p className="text-[#2CCB78] font-bold text-sm">Score: {hoveredPt.score}/100</p>
          {showCommits && <p className="text-[#CBDAD6] text-[10px]">{hoveredPt.commits} commits</p>}
        </div>
      )}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible select-none"
        onMouseLeave={() => setHovered(null)}
      >
        <defs>
          <linearGradient id="scoreGreenGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2CCB78" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#2CCB78" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {yTicks.map((t) => (
          <line
            key={t.y}
            x1={PAD.left} y1={t.y}
            x2={W - PAD.right} y2={t.y}
            stroke="#E6EEEA"
            strokeWidth="1"
          />
        ))}

        {/* Y axis labels */}
        {yTicks.map((t) => (
          <text
            key={`yl-${t.y}`}
            x={PAD.left - 6}
            y={t.y + 3.5}
            textAnchor="end"
            fontSize="10"
            fill="#7B8985"
            fontWeight="600"
          >
            {t.label}
          </text>
        ))}

        {/* X axis labels */}
        {xTicks.map((t) => (
          <text
            key={`xl-${t.x}`}
            x={t.x}
            y={H - 8}
            textAnchor="middle"
            fontSize="10"
            fill="#7B8985"
            fontWeight="600"
          >
            {t.label}
          </text>
        ))}

        {/* Commit bars */}
        {commitBars.map((bar, i) => (
          <rect
            key={i}
            x={bar.x} y={bar.y}
            width={bar.w} height={bar.h}
            rx="2"
            fill="#0A4144"
            opacity="0.12"
          />
        ))}

        {/* Area fill */}
        <path d={scoreAreaPath} fill="url(#scoreGreenGrad)" />

        {/* Score line */}
        <path
          d={scorePath}
          fill="none"
          stroke="#2CCB78"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hover interaction rects */}
        {points.map((pt, i) => (
          <rect
            key={i}
            x={pt.x - 12}
            y={PAD.top}
            width={24}
            height={H - PAD.top - PAD.bottom}
            fill="transparent"
            onMouseEnter={() => setHovered(i)}
          />
        ))}

        {/* Dot on hovered point */}
        {hoveredPt && (
          <>
            <line
              x1={hoveredPt.x} y1={PAD.top}
              x2={hoveredPt.x} y2={H - PAD.bottom}
              stroke="#0A4144"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <circle cx={hoveredPt.x} cy={hoveredPt.y} r={5} fill="#0A4144" />
            <circle cx={hoveredPt.x} cy={hoveredPt.y} r={9} fill="rgba(44, 203, 120, 0.3)" />
          </>
        )}
      </svg>
    </div>
  )
}
