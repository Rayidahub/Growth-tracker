'use client'

// components/analytics/PillarBreakdown.tsx — AeuxGlobal Design System Redesign
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { ScorePillarStat } from '@/lib/analytics/computeStats'

interface PillarBreakdownProps {
  pillars: ScorePillarStat[]
}

function TrendIcon({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  if (trend === 'up')   return <TrendingUp className="h-3.5 w-3.5 text-[#2CCB78]" />
  if (trend === 'down') return <TrendingDown className="h-3.5 w-3.5 text-[#B96B70]" />
  return <Minus className="h-3.5 w-3.5 text-[#7B8985]" />
}

export function PillarBreakdown({ pillars }: PillarBreakdownProps) {
  return (
    <div className="space-y-3">
      {pillars.map((p) => {
        const pct = Math.round((p.avg / p.max) * 100)
        const bestPct = Math.round((p.best / p.max) * 100)

        return (
          <div
            key={p.key}
            className="rounded-xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle hover:border-[#2CCB78]/40 hover:shadow-card-hover transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-[#2CCB78]" />
                <span className="text-sm font-bold text-[#172827]">{p.label}</span>
                <TrendIcon trend={p.trend} />
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#7B8985]">best: <span className="font-bold text-[#172827]">{p.best}</span></span>
                <span className="text-[#7B8985]">latest: <span className="font-bold text-[#172827]">{p.latest}</span></span>
                <span className="font-extrabold text-[#0A4144] text-sm tabular-nums">
                  {p.avg}<span className="text-xs font-normal text-[#7B8985]">/{p.max}</span>
                </span>
              </div>
            </div>

            {/* Track */}
            <div className="relative h-2 w-full overflow-visible rounded-full bg-[#E6EEEA]">
              {/* Best score marker */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-1 h-3.5 rounded-full bg-[#0A4144] z-10"
                style={{ left: `${bestPct}%` }}
                title={`Personal best: ${p.best}`}
              />
              {/* Average fill */}
              <div
                className="h-full rounded-full bg-[#2CCB78] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
