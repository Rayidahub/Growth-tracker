'use client'

// components/ui/ScoreSlider.tsx — AeuxGlobal Design System Redesign
import { cn } from '@/lib/utils'

interface ScoreSliderProps {
  label: string
  value: number
  max: number
  color?: string
  onChange: (val: number) => void
  disabled?: boolean
}

export function ScoreSlider({
  label,
  value,
  max,
  onChange,
  disabled = false,
}: ScoreSliderProps) {
  const pct = Math.round((value / max) * 100)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#172827]">{label}</span>
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold text-[#0A4144] tabular-nums">
            {value}
          </span>
          <span className="text-xs text-[#7B8985] font-medium">/ {max}</span>
        </div>
      </div>

      {/* Track container */}
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#E6EEEA]">
        {/* Filled portion */}
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#2CCB78] transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>

      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="score-range w-full cursor-pointer"
        aria-label={`${label} score`}
      />
    </div>
  )
}
