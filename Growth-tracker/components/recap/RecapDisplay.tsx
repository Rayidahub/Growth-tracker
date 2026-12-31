'use client'

// components/recap/RecapDisplay.tsx — AeuxGlobal Design System Redesign
import { useState } from 'react'
import {
  Trophy, AlertTriangle, CheckSquare, BarChart2,
  TrendingUp, TrendingDown, Minus, Copy, Check,
  Sparkles, Target, Zap, Clock, Code2,
} from 'lucide-react'
import type { RecapData, PillarComparison } from '@/lib/recap/types'
import { cn } from '@/lib/utils'

interface RecapDisplayProps {
  recap: RecapData
  recapText: string
  weekStart: string
  weekEnd: string
  generatedAt?: string
}

function PillarBar({ p }: { p: PillarComparison }) {
  const maxVal = p.max || 100
  const thisPct  = Math.min(100, Math.max(0, Math.round((p.thisWeek / maxVal) * 100)))
  const lastPct  = Math.min(100, Math.max(0, Math.round((p.lastWeek / maxVal) * 100)))
  const changePct = Math.round(((p.thisWeek - p.lastWeek) / maxVal) * 100)

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#172827]">{p.label}</span>
        <div className="flex items-center gap-2">
          {p.trend !== 'flat' && (
            <span className={cn(
              'flex items-center gap-0.5 text-xs font-bold',
              p.trend === 'up' ? 'text-[#2CCB78]' : 'text-[#B96B70]'
            )}>
              {p.trend === 'up'
                ? <TrendingUp className="h-3 w-3" />
                : <TrendingDown className="h-3 w-3" />}
              {p.trend === 'up' ? '+' : ''}{changePct}%
            </span>
          )}
          {p.trend === 'flat' && <Minus className="h-3 w-3 text-[#7B8985]" />}
          <span className="font-extrabold text-[#0A4144] tabular-nums">{p.thisWeek.toFixed(1)}</span>
          <span className="text-[#7B8985]">/{maxVal}</span>
        </div>
      </div>

      <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#E6EEEA]">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#CBDAD6]"
          style={{ width: `${lastPct}%` }}
        />
        <div
          className={cn(
            'absolute inset-y-0 left-0 rounded-full transition-all duration-700',
            p.trend === 'up'   ? 'bg-[#2CCB78]' :
            p.trend === 'down' ? 'bg-[#B96B70]' :
                                 'bg-[#0A4144]'
          )}
          style={{ width: `${thisPct}%` }}
        />
      </div>
    </div>
  )
}

function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const styles = {
    high: 'bg-[#B96B70]/15 text-[#B96B70] border-[#B96B70]/30',
    medium: 'bg-[#E8794B]/15 text-[#E8794B] border-[#E8794B]/30',
    low: 'bg-[#2CCB78]/15 text-[#2CCB78] border-[#2CCB78]/30',
  }

  return (
    <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider', styles[priority])}>
      {priority}
    </span>
  )
}

export function RecapDisplay({ recap, recapText, weekStart, weekEnd }: RecapDisplayProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(recapText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  const { weekSummary, wins = [], gaps = [], actionItems = [], pillarComparisons = [], intro, nextWeekFocus } = recap

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Executive Summary Card */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <span className="text-xs font-bold text-[#0A4144] uppercase tracking-wider bg-[#E5F4EB] px-2.5 py-1 rounded-full">
              Executive Retrospective
            </span>
            <h2 className="text-xl font-extrabold text-[#172827] mt-2 leading-tight">
              Week of {weekStart} to {weekEnd}
            </h2>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] px-3 py-1.5 text-xs font-semibold text-[#172827] hover:bg-[#E5F4EB] transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#2CCB78]" /> : <Copy className="h-3.5 w-3.5 text-[#7B8985]" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <p className="text-sm text-[#172827] leading-relaxed font-medium mb-5">
          {intro}
        </p>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E6EEEA]">
          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <p className="text-[11px] font-semibold text-[#7B8985]">Avg Score</p>
            <div className="text-2xl font-black text-[#172827] mt-0.5 tabular-nums">
              {weekSummary?.thisWeekAvg?.toFixed(1) ?? '—'}
            </div>
            {weekSummary?.lastWeekAvg != null && (
              <span className="text-[10px] text-[#7B8985]">
                vs {weekSummary.lastWeekAvg.toFixed(1)} prev
              </span>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <p className="text-[11px] font-semibold text-[#7B8985]">Deep Work</p>
            <div className="text-2xl font-black text-[#172827] mt-0.5 tabular-nums">
              {weekSummary?.totalHours ?? 0}
              <span className="text-xs font-normal text-[#7B8985]">h</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <p className="text-[11px] font-semibold text-[#7B8985]">Commits</p>
            <div className="text-2xl font-black text-[#172827] mt-0.5 tabular-nums">
              {weekSummary?.totalCommits ?? 0}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <p className="text-[11px] font-semibold text-[#7B8985]">Logs Filed</p>
            <div className="text-2xl font-black text-[#2CCB78] mt-0.5 tabular-nums">
              {weekSummary?.logCount ?? 0}
              <span className="text-xs font-normal text-[#7B8985]"> /7d</span>
            </div>
          </div>
        </div>
      </div>

      {/* Wins & Gaps 2-column layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Wins */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E6EEEA]">
            <Trophy className="h-4 w-4 text-[#2CCB78]" />
            <h3 className="text-sm font-bold text-[#172827]">Key Wins & Breakthroughs</h3>
          </div>
          {wins.length === 0 ? (
            <p className="text-xs text-[#7B8985] italic py-2">No key wins recorded this cycle.</p>
          ) : (
            wins.map((w, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-[#E5F4EB]/50 border border-[#2CCB78]/20 space-y-1">
                <p className="text-xs font-bold text-[#0A4144]">{w.title}</p>
                <p className="text-xs text-[#172827] leading-relaxed font-medium">{w.detail}</p>
              </div>
            ))
          )}
        </div>

        {/* Gaps */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E6EEEA]">
            <AlertTriangle className="h-4 w-4 text-[#E8794B]" />
            <h3 className="text-sm font-bold text-[#172827]">Opportunities for Growth</h3>
          </div>
          {gaps.length === 0 ? (
            <p className="text-xs text-[#7B8985] italic py-2">No critical growth gaps identified.</p>
          ) : (
            gaps.map((g, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA] space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#172827]">{g.area}</p>
                </div>
                <p className="text-xs text-[#7B8985] leading-relaxed font-medium">{g.observation}</p>
                {g.suggestion && (
                  <p className="text-xs text-[#0A4144] font-semibold mt-1">💡 {g.suggestion}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Action Items */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-[#E6EEEA]">
          <Target className="h-4 w-4 text-[#0A4144]" />
          <h3 className="text-sm font-bold text-[#172827]">Action Items for Upcoming Week</h3>
        </div>
        <div className="space-y-2.5">
          {actionItems.length === 0 ? (
            <p className="text-xs text-[#7B8985] italic py-2">No specific action items listed.</p>
          ) : (
            actionItems.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9]">
                <div className="flex h-5 w-5 rounded-full bg-[#0A4144] text-white text-[11px] font-bold items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-xs font-bold text-[#172827]">{a.action}</p>
                    <PriorityBadge priority={a.priority} />
                  </div>
                  <span className="text-[10px] font-bold text-[#7B8985] uppercase tracking-wider">{a.pillar}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pillar Comparison */}
      {pillarComparisons.length > 0 && (
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E6EEEA]">
            <BarChart2 className="h-4 w-4 text-[#2CCB78]" />
            <h3 className="text-sm font-bold text-[#172827]">Week-over-Week Pillar Velocity</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {pillarComparisons.map((p, idx) => (
              <PillarBar key={p.key || idx} p={p} />
            ))}
          </div>
        </div>
      )}

      {/* Next Week Focus */}
      {nextWeekFocus && (
        <div className="rounded-2xl bg-gradient-to-r from-[#0A4144] to-[#0A373C] p-5 text-white shadow-card-subtle flex items-start gap-3.5">
          <Sparkles className="h-5 w-5 text-[#2CCB78] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2CCB78]">Core Directive for Next Week</p>
            <p className="text-sm font-medium mt-1 text-[#F3F7F6] leading-relaxed">{nextWeekFocus}</p>
          </div>
        </div>
      )}
    </div>
  )
}
