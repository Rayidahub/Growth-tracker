'use client'

// components/tasks/DailyTaskCard.tsx — AeuxGlobal Design System Redesign
import { useState } from 'react'
import { Clock, Loader2, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TaskCategory } from '@/lib/roadmap/data'

interface DailyTaskCardProps {
  taskId: string
  category: TaskCategory
  task: string
  estimatedMinutes: number
  pillar: string
  completed: boolean
  taskDate: string
  onToggle?: (taskId: string, completed: boolean) => void
}

const CATEGORY_CONFIG: Record<TaskCategory, { label: string; color: string; icon: string }> = {
  engineering:   { label: 'Engineering',   color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '⚙️' },
  frontend:      { label: 'Frontend',      color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '🖥️' },
  design:        { label: 'Design',        color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '🎨' },
  ai:            { label: 'AI',            color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '🤖' },
  documentation: { label: 'Docs',          color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '📝' },
  portfolio:     { label: 'Portfolio',     color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '💼' },
  branding:      { label: 'Brand',         color: 'bg-[#E8794B]/15 text-[#E8794B] border-[#E8794B]/30', icon: '🏷️' },
  health:        { label: 'Health',        color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '💪' },
  learning:      { label: 'Learning',      color: 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/30', icon: '📚' },
}

export function DailyTaskCard({
  taskId,
  category,
  task,
  estimatedMinutes,
  pillar,
  completed: initialCompleted,
  taskDate,
  onToggle,
}: DailyTaskCardProps) {
  const [completed, setCompleted] = useState(initialCompleted)
  const [isLoading, setIsLoading] = useState(false)
  const cfg = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.learning

  const handleToggle = async () => {
    if (isLoading) return
    setIsLoading(true)
    const next = !completed

    // Optimistic update
    setCompleted(next)

    try {
      const res = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: taskId, date: taskDate, completed: next }),
      })
      if (!res.ok) {
        setCompleted(!next)
      } else {
        onToggle?.(taskId, next)
      }
    } catch {
      setCompleted(!next)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className={cn(
        'group flex items-start gap-3.5 rounded-xl border p-4 transition-all duration-200 cursor-pointer',
        completed
          ? 'border-[#E6EEEA] bg-[#F8FAF9] opacity-75'
          : 'border-[#E6EEEA] bg-white hover:border-[#2CCB78]/60 hover:shadow-card-hover'
      )}
      onClick={handleToggle}
    >
      {/* Checkbox */}
      <div
        className={cn(
          'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-lg border transition-all',
          completed
            ? 'border-[#2CCB78] bg-[#2CCB78] text-[#0A373C]'
            : 'border-[#D1DDD8] bg-white group-hover:border-[#2CCB78]'
        )}
      >
        {isLoading ? (
          <Loader2 className="h-3 w-3 animate-spin text-[#0A373C]" />
        ) : completed ? (
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        ) : null}
      </div>

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            'text-sm font-medium leading-snug transition-colors',
            completed ? 'line-through text-[#7B8985]' : 'text-[#172827]'
          )}
        >
          {task}
        </p>

        <div className="mt-2.5 flex items-center gap-2.5 flex-wrap">
          {/* Category Pill */}
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border',
              cfg.color
            )}
          >
            <span>{cfg.icon}</span>
            <span>{cfg.label}</span>
          </span>

          {/* Time Estimate */}
          {estimatedMinutes > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-[#7B8985] font-medium">
              <Clock className="h-3 w-3" />
              {estimatedMinutes}m
            </span>
          )}

          {/* Pillar tag */}
          <span className="text-[10px] text-[#A5B3AF] uppercase font-bold tracking-wider">
            {pillar}
          </span>
        </div>
      </div>
    </div>
  )
}
