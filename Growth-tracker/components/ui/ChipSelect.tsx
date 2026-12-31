'use client'

// components/ui/ChipSelect.tsx — AeuxGlobal Design System Redesign
import { cn } from '@/lib/utils'

interface ChipSelectProps {
  options: readonly string[]
  value: string[]
  onChange: (selected: string[]) => void
  disabled?: boolean
  singleSelect?: boolean
}

export function ChipSelect({
  options,
  value,
  onChange,
  disabled = false,
  singleSelect = false,
}: ChipSelectProps) {
  const toggle = (option: string) => {
    if (disabled) return
    if (singleSelect) {
      onChange(value.includes(option) ? [] : [option])
    } else {
      onChange(
        value.includes(option)
          ? value.filter((v) => v !== option)
          : [...value, option]
      )
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const selected = value.includes(opt)
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            disabled={disabled}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-150',
              'border outline-none focus-visible:ring-2 focus-visible:ring-[#2CCB78]/40',
              selected
                ? 'border-[#2CCB78] bg-[#E5F4EB] text-[#0A4144] shadow-sm'
                : 'border-[#E6EEEA] bg-white text-[#7B8985] hover:border-[#2CCB78]/40 hover:text-[#172827]',
              disabled && 'cursor-not-allowed opacity-50'
            )}
          >
            {opt}
          </button>
        )
      })}
    </div>
  )
}
