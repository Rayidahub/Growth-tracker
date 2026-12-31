'use client'

// components/recap/RecapGenerator.tsx — AeuxGlobal Design System Redesign
import { useState } from 'react'
import { Sparkles, Loader2, RefreshCw, AlertCircle } from 'lucide-react'
import type { RecapData } from '@/lib/recap/types'
import { formatWeekRange, getCurrentWeekStart, getCurrentWeekEnd } from '@/lib/recap/types'
import { cn } from '@/lib/utils'

interface RecapGeneratorProps {
  hasExistingRecap: boolean
  existingGeneratedAt?: string
  onRecapReady: (recap: RecapData, recapText: string, weekStart: string) => void
}

const LOADING_MESSAGES = [
  'Reading your weekly logs…',
  'Analyzing pillar score patterns…',
  'Comparing velocity to last week…',
  'Identifying top breakthroughs…',
  'Pinpointing improvement gaps…',
  'Formulating actionable next steps…',
  'Finalizing executive summary…',
]

export function RecapGenerator({
  hasExistingRecap,
  existingGeneratedAt,
  onRecapReady,
}: RecapGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0])
  const [msgIndex, setMsgIndex] = useState(0)

  const weekStart = getCurrentWeekStart()
  const weekEnd   = getCurrentWeekEnd()
  const weekLabel = formatWeekRange(weekStart, weekEnd)

  const handleGenerate = async () => {
    setIsGenerating(true)
    setError(null)
    setLoadingMsg(LOADING_MESSAGES[0])
    setMsgIndex(0)

    const interval = setInterval(() => {
      setMsgIndex((i) => {
        const next = Math.min(i + 1, LOADING_MESSAGES.length - 1)
        setLoadingMsg(LOADING_MESSAGES[next])
        return next
      })
    }, 2800)

    try {
      const res = await fetch('/api/recap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ week_start: weekStart }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Generation failed. Please try again.')
        return
      }

      onRecapReady(data.recap, data.recapText, data.weekStart)
    } catch (err: any) {
      setError(err.message ?? 'Unexpected error. Please try again.')
    } finally {
      clearInterval(interval)
      setIsGenerating(false)
    }
  }

  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144] font-bold">
            <Sparkles className="h-5 w-5 text-[#2CCB78]" />
          </div>
          <div>
            <p className="text-base font-extrabold text-[#172827]">AI Weekly Retrospective</p>
            <p className="text-xs text-[#7B8985] font-medium">{weekLabel}</p>
          </div>
        </div>

        {hasExistingRecap && existingGeneratedAt && (
          <div className="text-right">
            <p className="text-[11px] text-[#7B8985]">Last generated</p>
            <p className="text-xs font-semibold text-[#172827]">
              {new Date(existingGeneratedAt).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
              })}
            </p>
          </div>
        )}
      </div>

      <p className="text-xs sm:text-sm text-[#7B8985] mb-5 leading-relaxed font-medium">
        Analyzes logs from this week vs. last week to pinpoint key wins, productivity bottlenecks, and 3-5 prioritized engineering actions.
      </p>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#B96B70]/30 bg-[#B96B70]/10 px-4 py-3 mb-4 text-xs sm:text-sm text-[#B96B70] font-semibold">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state */}
      {isGenerating && (
        <div className="flex items-center gap-3 rounded-xl border border-[#2CCB78]/30 bg-[#E5F4EB] px-4 py-3 mb-4">
          <Loader2 className="h-4 w-4 animate-spin text-[#0A4144] flex-shrink-0" />
          <span className="text-xs sm:text-sm text-[#0A4144] font-bold transition-all duration-500">{loadingMsg}</span>
        </div>
      )}

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className={cn(
          'flex w-full items-center justify-center gap-2.5 rounded-xl py-3 text-sm font-bold transition-all duration-200',
          hasExistingRecap
            ? 'border border-[#E6EEEA] bg-[#F8FAF9] text-[#0A4144] hover:bg-[#E5F4EB]'
            : 'bg-[#2CCB78] hover:bg-[#25b56a] text-[#0A373C] shadow-btn-accent',
          isGenerating && 'opacity-60 cursor-not-allowed'
        )}
      >
        {isGenerating ? (
          <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing Week…</>
        ) : hasExistingRecap ? (
          <><RefreshCw className="h-4 w-4" /> Regenerate Weekly Retrospective</>
        ) : (
          <><Sparkles className="h-4 w-4" /> Generate Weekly Retrospective</>
        )}
      </button>

      {hasExistingRecap && (
        <p className="mt-2 text-center text-[11px] text-[#7B8985]">
          Regenerating will update and store the new retrospective for this cycle
        </p>
      )}
    </div>
  )
}
