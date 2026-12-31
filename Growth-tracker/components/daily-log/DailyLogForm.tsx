'use client'

// components/daily-log/DailyLogForm.tsx — AeuxGlobal Design System Redesign
import { useEffect, useMemo, useCallback, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import {
  Save, Send, Clock, Code2, Palette, Github, FolderOpen,
  Bot, BookOpen, AlertTriangle, Bug, FileText, BarChart3,
  CalendarDays, ChevronDown, Loader2, RefreshCw, Trash2, Check,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TagInput } from '@/components/ui/TagInput'
import { ChipSelect } from '@/components/ui/ChipSelect'
import { ScoreSlider } from '@/components/ui/ScoreSlider'
import { useToast } from '@/components/ui/Toast'
import {
  upsertDailyLog,
  getDailyLog,
  saveDraft,
  loadDraft,
  clearDraft,
  getTodayString,
} from '@/lib/supabase/dailyLogs'
import {
  dailyLogSchema,
  defaultDailyLogValues,
  FRONTEND_TOPIC_OPTIONS,
  PRODUCT_DESIGN_OPTIONS,
  AI_TOOL_OPTIONS,
  SCORE_CONFIG,
  TOTAL_MAX,
  type DailyLogFormValues,
} from '@/lib/validations/dailyLog'
import type { DailyLog } from '@/types/database'

interface DailyLogFormProps {
  userId: string
  existingLog?: DailyLog | null
  initialDate?: string
}

function Section({
  title,
  icon,
  children,
  defaultOpen = true,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3.5 px-6 py-4 text-left hover:bg-[#F8FAF9] transition-colors"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144] font-bold">
          {icon}
        </span>
        <span className="flex-1 text-sm font-bold text-[#172827]">{title}</span>
        <ChevronDown
          className={cn('h-4 w-4 text-[#7B8985] transition-transform duration-200', open && 'rotate-180')}
        />
      </button>
      {open && <div className="px-6 pb-6 pt-1 space-y-5 border-t border-[#E6EEEA]/60">{children}</div>}
    </div>
  )
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-[#172827]">{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-[#7B8985]">{hint}</p>}
      {error && <p className="text-xs text-[#B96B70]">{error}</p>}
    </div>
  )
}

function TotalScoreRing({ total, max }: { total: number; max: number }) {
  const pct = Math.round((total / max) * 100)
  const radius = 42
  const circ = 2 * Math.PI * radius
  const dash = (pct / 100) * circ

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex items-center justify-center">
        <svg width="110" height="110" className="-rotate-90">
          <circle cx="55" cy="55" r={radius} fill="none" stroke="#E6EEEA" strokeWidth="8" />
          <circle
            cx="55" cy="55" r={radius} fill="none"
            stroke="#2CCB78" strokeWidth="8"
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-[#0A4144] tabular-nums">{total}</span>
          <span className="text-[10px] font-bold text-[#7B8985]">/ {max}</span>
        </div>
      </div>
      <span className="text-xs font-bold text-[#172827]">Composite Growth Score</span>
    </div>
  )
}

export function DailyLogForm({ userId, existingLog, initialDate }: DailyLogFormProps) {
  const { toast } = useToast()
  const router = useRouter()
  const today = getTodayString()

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<DailyLogFormValues>({
    resolver: zodResolver(dailyLogSchema),
    defaultValues: existingLog
      ? mapLogToFormValues(existingLog)
      : { ...defaultDailyLogValues, log_date: initialDate ?? today },
  })

  const [currentLogId, setCurrentLogId] = useState<string | null>(existingLog?.id ?? null)
  const [isLoadingDate, setIsLoadingDate] = useState(false)
  const [hasDraft, setHasDraft] = useState(false)

  const watchedDate = watch('log_date')
  const scores = watch([
    'coding_score', 'product_score', 'docs_score',
    'brand_score', 'portfolio_score', 'discipline_score', 'health_score',
  ])

  const totalScore = useMemo(
    () => scores.reduce((sum, v) => sum + (v ?? 0), 0),
    [scores]
  )

  useEffect(() => {
    if (!watchedDate || watchedDate === existingLog?.log_date) return
    let cancelled = false

    async function loadForDate() {
      setIsLoadingDate(true)
      const { data } = await getDailyLog(userId, watchedDate)
      if (cancelled) return

      if (data) {
        reset(mapLogToFormValues(data))
        setCurrentLogId(data.id)
        toast({ variant: 'info', title: 'Existing log loaded', description: `Editing log for ${watchedDate}` })
      } else {
        const draft = loadDraft(userId, watchedDate)
        if (draft) {
          reset({ ...defaultDailyLogValues, ...draft, log_date: watchedDate } as DailyLogFormValues)
          setCurrentLogId(null)
          setHasDraft(true)
          toast({ variant: 'info', title: 'Draft restored', description: 'Your unsaved draft was loaded.' })
        } else {
          reset({ ...defaultDailyLogValues, log_date: watchedDate })
          setCurrentLogId(null)
          setHasDraft(false)
        }
      }
      setIsLoadingDate(false)
    }

    loadForDate()
    return () => { cancelled = true }
  }, [watchedDate, userId, existingLog?.log_date, reset, toast])

  useEffect(() => {
    const d = loadDraft(userId, watchedDate)
    setHasDraft(!!d)
  }, [userId, watchedDate])

  const handleSaveDraft = useCallback(() => {
    const values = watch()
    saveDraft(userId, values.log_date, values)
    setHasDraft(true)
    toast({ variant: 'success', title: 'Draft saved', description: 'Your progress is stored locally.' })
  }, [userId, watch, toast])

  const handleDiscardDraft = useCallback(() => {
    clearDraft(userId, watchedDate)
    reset({ ...defaultDailyLogValues, log_date: watchedDate })
    setCurrentLogId(null)
    setHasDraft(false)
    toast({ variant: 'info', title: 'Draft discarded' })
  }, [userId, watchedDate, reset, toast])

  const onSubmit = async (values: DailyLogFormValues) => {
    const payload = {
      user_id: userId,
      log_date: values.log_date,
      deep_work_hours: values.deep_work_hours,
      learn2earn_tasks_completed: values.learn2earn_tasks_completed,
      frontend_topics: values.frontend_topics,
      product_design_practice: values.product_design_practice,
      github_commits: values.github_commits,
      portfolio_project_name: values.portfolio_project_name,
      portfolio_progress_percent: values.portfolio_progress_percent,
      ai_tools_used: values.ai_tools_used,
      biggest_learning: values.biggest_learning,
      biggest_challenge: values.biggest_challenge,
      bug_solved: values.bug_solved,
      public_documentation_done: values.public_documentation_done,
      coding_score: values.coding_score,
      product_score: values.product_score,
      docs_score: values.docs_score,
      brand_score: values.brand_score,
      portfolio_score: values.portfolio_score,
      discipline_score: values.discipline_score,
      health_score: values.health_score,
    }

    const { data, error } = await upsertDailyLog(payload as any)

    if (error) {
      toast({ variant: 'error', title: 'Save failed', description: error })
      return
    }

    if (data) {
      setCurrentLogId(data.id)
      clearDraft(userId, values.log_date)
      setHasDraft(false)
      toast({
        variant: 'success',
        title: currentLogId ? 'Log updated ✓' : 'Log saved ✓',
        description: `${values.log_date} · Total score: ${totalScore}/${TOTAL_MAX}`,
      })
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Header Card with Date Picker */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#172827]">
              {currentLogId ? 'Edit Daily Log' : 'New Daily Log Entry'}
            </h2>
            <p className="text-xs text-[#7B8985] mt-0.5">
              {currentLogId ? 'Updating recorded progress' : 'Log your focus hours, deliverables, and reflection'} · Score auto-calculates
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isLoadingDate && <Loader2 className="h-4 w-4 animate-spin text-[#2CCB78]" />}
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985] pointer-events-none" />
              <input
                type="date"
                max={today}
                {...register('log_date')}
                className="h-10 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] pl-9 pr-3 text-xs sm:text-sm font-semibold text-[#172827] focus:border-[#2CCB78] focus:outline-none focus:ring-2 focus:ring-[#2CCB78]/20"
              />
            </div>
          </div>
        </div>

        {hasDraft && !currentLogId && (
          <div className="mt-3.5 flex items-center justify-between rounded-xl border border-[#E8794B]/30 bg-[#E8794B]/10 px-4 py-2.5">
            <p className="text-xs font-semibold text-[#E8794B]">
              📝 You have an unsaved local draft for this date.
            </p>
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="text-xs font-bold text-[#E8794B] hover:text-[#d3602f] transition-colors flex items-center gap-1"
            >
              <Trash2 className="h-3 w-3" /> Discard
            </button>
          </div>
        )}

        {errors.log_date && (
          <p className="mt-2 text-xs text-[#B96B70]">{errors.log_date.message}</p>
        )}
      </div>

      {/* Activity & Work */}
      <Section title="Activity & Work" icon={<Clock className="h-4 w-4" />}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Deep Work Hours" error={errors.deep_work_hours?.message} hint="Uninterrupted engineering focus">
            <div className="relative">
              <Input
                type="number"
                step="0.5"
                min="0"
                max="24"
                {...register('deep_work_hours', { valueAsNumber: true })}
                className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] text-[#172827] pr-12 focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
                placeholder="0.0"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#7B8985] font-semibold">hrs</span>
            </div>
          </Field>

          <Field label="GitHub Commits" error={errors.github_commits?.message}>
            <div className="relative">
              <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985]" />
              <Input
                type="number"
                min="0"
                {...register('github_commits', { valueAsNumber: true })}
                className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] text-[#172827] pl-10 focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
                placeholder="0"
              />
            </div>
          </Field>
        </div>

        <Field label="Tasks Completed" hint="Type a task and press Enter or comma">
          <Controller
            name="learn2earn_tasks_completed"
            control={control}
            render={({ field }) => (
              <TagInput
                value={field.value}
                onChange={field.onChange}
                placeholder="e.g. Built navigation shell, fixed auth cookie bug…"
              />
            )}
          />
        </Field>
      </Section>

      {/* Frontend & Design Practice */}
      <Section title="Frontend & Architecture Practice" icon={<Code2 className="h-4 w-4" />}>
        <Field label="Frontend Topics Covered Today">
          <Controller
            name="frontend_topics"
            control={control}
            render={({ field }) => (
              <ChipSelect
                options={FRONTEND_TOPIC_OPTIONS}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>

        <Field label="Product Design & UX Practice">
          <Controller
            name="product_design_practice"
            control={control}
            render={({ field }) => (
              <ChipSelect
                options={PRODUCT_DESIGN_OPTIONS}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>
      </Section>

      {/* Portfolio Project */}
      <Section title="Portfolio Project" icon={<FolderOpen className="h-4 w-4" />} defaultOpen={false}>
        <Field label="Project Name" error={errors.portfolio_project_name?.message}>
          <div className="relative">
            <FolderOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985]" />
            <Input
              {...register('portfolio_project_name')}
              className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] text-[#172827] pl-10 focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
              placeholder="e.g. GrowthOS, Rayida Tech Portfolio…"
            />
          </div>
        </Field>

        <Field label={`Progress Completion: ${watch('portfolio_progress_percent')}%`}>
          <Controller
            name="portfolio_progress_percent"
            control={control}
            render={({ field }) => (
              <div className="space-y-2 pt-1">
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#E6EEEA]">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-[#2CCB78] transition-all duration-150"
                    style={{ width: `${field.value}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={field.value}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  className="score-range w-full cursor-pointer"
                  aria-label="Portfolio progress percent"
                />
                <div className="flex justify-between text-xs font-semibold text-[#7B8985]">
                  <span>0%</span><span>50%</span><span>100%</span>
                </div>
              </div>
            )}
          />
        </Field>
      </Section>

      {/* AI Tools */}
      <Section title="AI Tools Used" icon={<Bot className="h-4 w-4" />} defaultOpen={false}>
        <Field label="Which AI workflows or assistants did you leverage?">
          <Controller
            name="ai_tools_used"
            control={control}
            render={({ field }) => (
              <ChipSelect
                options={AI_TOOL_OPTIONS}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>
      </Section>

      {/* Reflections */}
      <Section title="Engineering Reflections" icon={<BookOpen className="h-4 w-4" />} defaultOpen={false}>
        <Field label="Biggest Learning" hint="What core architectural or coding concept clicked today?">
          <textarea
            {...register('biggest_learning')}
            rows={3}
            placeholder="Today I understood that…"
            className="w-full rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] px-4 py-3 text-sm text-[#172827] placeholder:text-[#7B8985] focus:border-[#2CCB78] focus:outline-none focus:ring-2 focus:ring-[#2CCB78]/20 resize-none"
          />
        </Field>

        <Field label="Biggest Challenge">
          <textarea
            {...register('biggest_challenge')}
            rows={3}
            placeholder="Encountered difficulty with…"
            className="w-full rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] px-4 py-3 text-sm text-[#172827] placeholder:text-[#7B8985] focus:border-[#2CCB78] focus:outline-none focus:ring-2 focus:ring-[#2CCB78]/20 resize-none"
          />
        </Field>

        <Field label="Bug Solved">
          <div className="relative">
            <Bug className="absolute left-3.5 top-3.5 h-4 w-4 text-[#7B8985]" />
            <textarea
              {...register('bug_solved')}
              rows={2}
              placeholder="Root caused and resolved issue where…"
              className="w-full rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] pl-10 pr-4 py-3 text-sm text-[#172827] placeholder:text-[#7B8985] focus:border-[#2CCB78] focus:outline-none focus:ring-2 focus:ring-[#2CCB78]/20 resize-none"
            />
          </div>
        </Field>

        <Controller
          name="public_documentation_done"
          control={control}
          render={({ field }) => (
            <label className="flex items-center gap-3 cursor-pointer group select-none">
              <div
                onClick={() => field.onChange(!field.value)}
                className={cn(
                  'h-5 w-5 rounded-lg border flex items-center justify-center transition-all',
                  field.value
                    ? 'border-[#2CCB78] bg-[#2CCB78] text-[#0A373C]'
                    : 'border-[#D1DDD8] bg-white group-hover:border-[#2CCB78]'
                )}
              >
                {field.value && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#172827]">Public Documentation Done</p>
                <p className="text-[11px] text-[#7B8985]">Blog post, tweet, GitHub README, or technical note</p>
              </div>
            </label>
          )}
        />
      </Section>

      {/* Daily Scores */}
      <Section title="Daily Scoring Pillars" icon={<BarChart3 className="h-4 w-4" />}>
        <div className="flex justify-center pt-2 pb-5">
          <TotalScoreRing total={totalScore} max={TOTAL_MAX} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          {SCORE_CONFIG.map(({ key, label, max, color }) => (
            <Controller
              key={key}
              name={key}
              control={control}
              render={({ field }) => (
                <div>
                  <ScoreSlider
                    label={label}
                    value={field.value ?? 0}
                    max={max}
                    color={color}
                    onChange={field.onChange}
                  />
                  {errors[key] && (
                    <p className="mt-1 text-xs text-[#B96B70]">{errors[key]?.message}</p>
                  )}
                </div>
              )}
            />
          ))}
        </div>

        {/* Score Breakdown Table */}
        <div className="mt-4 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] p-4">
          <div className="grid grid-cols-4 gap-2 text-xs">
            <div className="font-bold text-[#7B8985] col-span-2">Pillar</div>
            <div className="font-bold text-[#7B8985] text-right">Score</div>
            <div className="font-bold text-[#7B8985] text-right">Max</div>
            {SCORE_CONFIG.map(({ key, label, max }) => {
              const v = watch(key) ?? 0
              return (
                <div key={key} className="contents">
                  <div className="col-span-2 text-[#172827] font-medium py-0.5">{label}</div>
                  <div className="text-right font-bold text-[#0A4144] py-0.5 tabular-nums">{v}</div>
                  <div className="text-right text-[#7B8985] py-0.5 tabular-nums">{max}</div>
                </div>
              )
            })}
            <div className="col-span-2 border-t border-[#E6EEEA] pt-2 font-bold text-[#172827]">Total Score</div>
            <div className="border-t border-[#E6EEEA] pt-2 text-right font-extrabold text-[#0A4144] tabular-nums">{totalScore}</div>
            <div className="border-t border-[#E6EEEA] pt-2 text-right text-[#7B8985] font-semibold">{TOTAL_MAX}</div>
          </div>
        </div>
      </Section>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-3 pb-8">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 h-12 rounded-xl bg-[#2CCB78] hover:bg-[#25b56a] font-bold text-[#0A373C] shadow-btn-accent transition-all disabled:opacity-60 text-sm"
        >
          {isSubmitting ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
          ) : (
            <><Send className="mr-2 h-4 w-4 fill-[#0A373C]" /> {currentLogId ? 'Update Log' : 'Save Daily Log'}</>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleSaveDraft}
          disabled={isSubmitting || !isDirty}
          className="h-12 rounded-xl border-[#E6EEEA] bg-white text-[#172827] hover:bg-[#F3F7F6] font-semibold transition-all disabled:opacity-40"
        >
          <Save className="mr-2 h-4 w-4 text-[#7B8985]" />
          Save Draft
        </Button>

        {isDirty && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              reset()
              toast({ variant: 'info', title: 'Form reset' })
            }}
            className="h-12 rounded-xl text-[#7B8985] hover:text-[#B96B70] transition-colors"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset
          </Button>
        )}
      </div>
    </form>
  )
}

function mapLogToFormValues(log: DailyLog): DailyLogFormValues {
  return {
    log_date: log.log_date,
    deep_work_hours: log.deep_work_hours,
    learn2earn_tasks_completed: log.learn2earn_tasks_completed ?? [],
    frontend_topics: log.frontend_topics ?? [],
    product_design_practice: log.product_design_practice ?? [],
    github_commits: log.github_commits,
    portfolio_project_name: log.portfolio_project_name ?? null,
    portfolio_progress_percent: log.portfolio_progress_percent,
    ai_tools_used: log.ai_tools_used ?? [],
    biggest_learning: log.biggest_learning ?? '',
    biggest_challenge: log.biggest_challenge ?? '',
    bug_solved: log.bug_solved ?? '',
    public_documentation_done: log.public_documentation_done,
    coding_score: log.coding_score,
    product_score: log.product_score,
    docs_score: log.docs_score,
    brand_score: log.brand_score,
    portfolio_score: log.portfolio_score,
    discipline_score: log.discipline_score,
    health_score: log.health_score,
  }
}
