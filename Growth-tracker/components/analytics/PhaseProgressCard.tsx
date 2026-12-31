'use client'

// components/analytics/PhaseProgressCard.tsx — AeuxGlobal Design System Redesign
import { CheckCircle2, ChevronRight, Flame } from 'lucide-react'
import type { PhaseProgress } from '@/lib/analytics/computeStats'
import { cn } from '@/lib/utils'

interface PhaseProgressCardProps {
  phase: PhaseProgress
  onAdvanceRequest?: () => void
}

const PHASES = ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4']

const PHASE_DESCRIPTIONS: Record<string, string> = {
  'Phase 1': 'Foundation — building daily habits and clean execution',
  'Phase 2': 'Momentum — raising architecture depth across all pillars',
  'Phase 3': 'Mastery — sustained velocity and public shipping',
  'Phase 4': 'Leadership — open source, mentoring, thought leadership',
}

export function PhaseProgressCard({ phase }: PhaseProgressCardProps) {
  const phaseIndex = PHASES.indexOf(phase.currentPhase)
  const isReady = phase.readyToAdvance

  return (
    <div className={cn(
      'rounded-2xl border p-5 transition-all shadow-card-subtle bg-white',
      isReady ? 'border-[#2CCB78]/40 bg-[#E5F4EB]/30' : 'border-[#E6EEEA]'
    )}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {isReady && <Flame className="h-4 w-4 text-[#2CCB78]" />}
            <span className="text-sm font-extrabold text-[#172827]">{phase.currentPhase}</span>
            {isReady && (
              <span className="rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-xs font-bold text-[#0A4144] border border-[#2CCB78]/30">
                Ready to advance
              </span>
            )}
          </div>
          <p className="text-xs text-[#7B8985] font-medium leading-relaxed">
            {PHASE_DESCRIPTIONS[phase.currentPhase] ?? 'Keep pushing forward'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-[#172827] tabular-nums">{phase.daysInPhase}</p>
          <p className="text-xs text-[#7B8985] font-medium">days in phase</p>
        </div>
      </div>

      {/* Phase stepper */}
      <div className="flex items-center gap-1.5 mb-5">
        {PHASES.map((p, idx) => {
          const isDone = idx < phaseIndex
          const isCurrent = idx === phaseIndex

          return (
            <div key={p} className="flex-1 flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'h-1.5 w-full rounded-full transition-all',
                  isDone ? 'bg-[#2CCB78]' :
                  isCurrent ? 'bg-[#0A4144]' : 'bg-[#E6EEEA]'
                )}
              />
              <span
                className={cn(
                  'text-[10px] font-bold',
                  isCurrent ? 'text-[#0A4144]' :
                  isDone ? 'text-[#2CCB78]' : 'text-[#A5B3AF]'
                )}
              >
                P{idx + 1}
              </span>
            </div>
          )
        })}
      </div>

      {/* Progress to goal */}
      <div className="space-y-2 pt-2 border-t border-[#E6EEEA]">
        <div className="flex justify-between text-xs">
          <span className="text-[#7B8985] font-medium">Phase Graduation Readiness</span>
          <span className="font-bold text-[#0A4144]">{phase.progressToGoal}%</span>
        </div>
        <div className="h-2 w-full bg-[#E6EEEA] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2CCB78] rounded-full transition-all duration-500"
            style={{ width: `${Math.min(phase.progressToGoal, 100)}%` }}
          />
        </div>
        <p className="text-[11px] text-[#7B8985] mt-1">
          Requires consistent 75%+ score average and streak momentum.
        </p>
      </div>
    </div>
  )
}
