'use client'

// components/analytics/StatsSummaryRow.tsx — AeuxGlobal Design System Redesign
import {
  TrendingUp, TrendingDown, Flame, Clock,
  GitCommit, Award,
} from 'lucide-react'
import type { OverallStats } from '@/lib/analytics/computeStats'
import { cn } from '@/lib/utils'

interface StatsSummaryRowProps {
  stats: OverallStats
}

export function StatsSummaryRow({ stats }: StatsSummaryRowProps) {
  const velocityPositive = stats.scoreVelocity > 0

  const cards = [
    {
      icon: <Award className="h-4 w-4 text-[#2CCB78]" />,
      label: 'Average Score',
      value: stats.avgScore,
      suffix: '/100',
      sub: stats.bestScore ? `Best: ${stats.bestScore} pts` : '—',
      extra: stats.scoreVelocity !== 0 ? (
        <span className={cn(
          'flex items-center gap-0.5 text-xs font-bold',
          velocityPositive ? 'text-[#2CCB78]' : 'text-[#B96B70]'
        )}>
          {velocityPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {velocityPositive ? '+' : ''}{stats.scoreVelocity} vs prev 4w
        </span>
      ) : null,
    },
    {
      icon: <Flame className="h-4 w-4 text-[#E8794B]" />,
      label: 'Current Streak',
      value: stats.currentStreak,
      suffix: stats.currentStreak === 1 ? ' day' : ' days',
      sub: `Personal best: ${stats.longestStreak}d`,
    },
    {
      icon: <Clock className="h-4 w-4 text-[#0A4144]" />,
      label: 'Total Focus Hours',
      value: stats.totalDeepWorkHours,
      suffix: 'h total',
      sub: `~${stats.avgDeepWorkPerDay}h/day avg`,
    },
    {
      icon: <GitCommit className="h-4 w-4 text-[#0A4144]" />,
      label: 'Total Commits',
      value: stats.totalCommits,
      suffix: ' pushed',
      sub: `${stats.completionRate}% completion rate`,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7B8985]">{c.label}</span>
            <div className="h-8 w-8 rounded-xl bg-[#E5F4EB] flex items-center justify-center font-bold">
              {c.icon}
            </div>
          </div>

          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#172827] tabular-nums tracking-tight">
              {c.value}
              <span className="text-xs font-semibold text-[#7B8985] ml-1">{c.suffix}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-[#7B8985] font-medium">
              <span>{c.sub}</span>
              {c.extra}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
