'use client'

// components/daily-log/QuickCheckin.tsx — AeuxGlobal Design System Redesign
import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import {
  Clock, Github, FileText, Zap, Loader2, CheckCircle2, ArrowRight, Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/Toast'
import { getDailyLog, getTodayString } from '@/lib/supabase/dailyLogs'
import { quickCheckinSchema, type QuickCheckinValues } from '@/lib/validations/dailyLog'
import { cn } from '@/lib/utils'

interface QuickCheckinProps {
  userId: string
}

export function QuickCheckin({ userId }: QuickCheckinProps) {
  const { toast } = useToast()
  const today = getTodayString()

  const [submitted, setSubmitted] = useState(false)
  const [savedScore, setSavedScore] = useState<number | null>(null)
  const [existingLogId, setExistingLogId] = useState<string | null>(null)
  const [isCheckingToday, setIsCheckingToday] = useState(true)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<QuickCheckinValues>({
    resolver: zodResolver(quickCheckinSchema),
    defaultValues: {
      log_date: today,
      deep_work_hours: 0,
      github_commits: 0,
      public_documentation_done: false,
      quick_total: 0,
    },
  })

  const quickTotal = watch('quick_total')

  // Check if today already has a log
  useEffect(() => {
    async function check() {
      const { data } = await getDailyLog(userId, today)
      if (data) {
        setExistingLogId(data.id)
        setSavedScore(data.total_score)
        setSubmitted(true)
        setValue('deep_work_hours', data.deep_work_hours)
        setValue('github_commits', data.github_commits)
        setValue('public_documentation_done', data.public_documentation_done)
        setValue('quick_total', data.total_score)
      }
      setIsCheckingToday(false)
    }
    check()
  }, [userId, today, setValue])

  const onSubmit = async (values: QuickCheckinValues) => {
    const payload = {
      user_id: userId,
      log_date: values.log_date,
      deep_work_hours: values.deep_work_hours,
      github_commits: values.github_commits,
      public_documentation_done: values.public_documentation_done,
      coding_score: distributeScore(values.quick_total, 25),
      product_score: distributeScore(values.quick_total, 15),
      docs_score: distributeScore(values.quick_total, 15),
      brand_score: distributeScore(values.quick_total, 10),
      portfolio_score: distributeScore(values.quick_total, 15),
      discipline_score: distributeScore(values.quick_total, 10),
      health_score: distributeScore(values.quick_total, 10),
      learn2earn_tasks_completed: [],
      frontend_topics: [],
      product_design_practice: [],
      portfolio_project_name: null,
      portfolio_progress_percent: 0,
      ai_tools_used: [],
      biggest_learning: '',
      biggest_challenge: '',
      bug_solved: '',
    }

    try {
      const { upsertDailyLog } = await import('@/lib/supabase/dailyLogs')
      const { data, error } = await upsertDailyLog(payload as any)
      if (error) {
        toast({ variant: 'error', title: 'Check-in failed', description: typeof error === 'string' ? error : (error as any)?.message || 'Check-in failed' })
        return
      }
      setSavedScore(data?.total_score ?? values.quick_total)
      setSubmitted(true)
      toast({ variant: 'success', title: 'Growth logged!', description: `Score: ${values.quick_total}/100 saved.` })
    } catch {
      toast({ variant: 'error', title: 'Check-in failed', description: 'Could not connect to database.' })
    }
  }

  // ── Submitted state ──────────────────────────────────────
  if (submitted && !isCheckingToday) {
    return (
      <div className="rounded-2xl border border-[#2CCB78]/30 bg-[#E5F4EB]/50 p-5 shadow-card-subtle">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2CCB78] text-[#0A373C]">
              <CheckCircle2 className="h-5 w-5 fill-[#0A373C] text-[#2CCB78]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0A4144]">Today's Check-in Complete</p>
              <p className="text-xs text-[#7B8985]">{today}</p>
            </div>
          </div>
          {savedScore !== null && (
            <div className="text-right">
              <div className="text-2xl font-black text-[#0A4144] tabular-nums">{savedScore}</div>
              <div className="text-[11px] font-semibold text-[#7B8985]">/ 100 pts</div>
            </div>
          )}
        </div>
        <div className="mt-4 flex items-center gap-3 pt-3 border-t border-[#E6EEEA]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSubmitted(false)}
            className="text-xs text-[#7B8985] hover:text-[#172827] rounded-xl border-[#E6EEEA]"
          >
            Edit check-in
          </Button>
          <Link
            href="/log"
            className="flex items-center gap-1 text-xs font-semibold text-[#0A4144] hover:text-[#2CCB78] transition-colors"
          >
            Open detailed log <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    )
  }

  // ── Loading state ────────────────────────────────────────
  if (isCheckingToday) {
    return (
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle animate-pulse">
        <div className="h-4 w-32 rounded bg-[#E6EEEA] mb-4" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-16 rounded-xl bg-[#F3F7F6]" />
          <div className="h-16 rounded-xl bg-[#F3F7F6]" />
        </div>
      </div>
    )
  }

  // ── Form state ───────────────────────────────────────────
  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EEEA]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144]">
            <Zap className="h-4 w-4 text-[#2CCB78] fill-[#2CCB78]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#172827]">Quick Check-in</p>
            <p className="text-xs text-[#7B8985]">{today}</p>
          </div>
        </div>
        <Link
          href="/log"
          className="text-xs text-[#7B8985] hover:text-[#0A4144] font-medium transition-colors flex items-center gap-1"
        >
          Detailed log <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
        {/* Row 1: hours + commits */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#172827] flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#7B8985]" /> Deep Work
            </label>
            <div className="relative">
              <Input
                type="number"
                step="0.5"
                min="0"
                max="24"
                {...register('deep_work_hours', { valueAsNumber: true })}
                className="h-10 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] text-[#172827] pr-10 text-sm focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
                placeholder="0.0"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#7B8985] font-medium">h</span>
            </div>
            {errors.deep_work_hours && (
              <p className="text-xs text-[#B96B70]">{errors.deep_work_hours.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#172827] flex items-center gap-1.5">
              <Github className="h-3.5 w-3.5 text-[#7B8985]" /> Commits
            </label>
            <Input
              type="number"
              min="0"
              {...register('github_commits', { valueAsNumber: true })}
              className="h-10 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] text-[#172827] text-sm focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
              placeholder="0"
            />
          </div>
        </div>

        {/* Row 2: Score slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#172827]">Estimated Score</label>
            <span className="text-sm font-bold text-[#0A4144] tabular-nums">
              {quickTotal}
              <span className="text-xs font-normal text-[#7B8985]"> /100</span>
            </span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#E6EEEA]">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#2CCB78] transition-all duration-150"
              style={{ width: `${quickTotal}%` }}
            />
          </div>
          <Controller
            name="quick_total"
            control={control}
            render={({ field }) => (
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={field.value}
                onChange={(e) => field.onChange(Number(e.target.value))}
                className="score-range w-full cursor-pointer"
                aria-label="Today's total score"
              />
            )}
          />
        </div>

        {/* Row 3: Public docs checkbox */}
        <Controller
          name="public_documentation_done"
          control={control}
          render={({ field }) => (
            <label className="flex items-center gap-3 cursor-pointer group select-none">
              <div
                onClick={() => field.onChange(!field.value)}
                className={cn(
                  'h-5 w-5 rounded-lg border flex items-center justify-center transition-all flex-shrink-0',
                  field.value
                    ? 'border-[#2CCB78] bg-[#2CCB78] text-[#0A373C]'
                    : 'border-[#D1DDD8] bg-white group-hover:border-[#2CCB78]'
                )}
              >
                {field.value && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </div>
              <span className="text-xs font-medium text-[#172827] flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#7B8985]" />
                Public documentation completed today
              </span>
            </label>
          )}
        />

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-10 rounded-xl bg-[#2CCB78] hover:bg-[#25b56a] font-bold text-sm text-[#0A373C] shadow-btn-accent transition-all disabled:opacity-60"
        >
          {isSubmitting ? (
            <><Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> Saving…</>
          ) : (
            <><Zap className="mr-2 h-3.5 w-3.5 fill-[#0A373C]" /> Submit Quick Log</>
          )}
        </Button>
      </form>
    </div>
  )
}

function distributeScore(total: number, pillarMax: number): number {
  const GRAND_MAX = 100
  const raw = Math.round((total / GRAND_MAX) * pillarMax)
  return Math.min(raw, pillarMax)
}
