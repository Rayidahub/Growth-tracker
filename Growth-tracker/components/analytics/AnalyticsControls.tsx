'use client'

// components/analytics/AnalyticsControls.tsx — AeuxGlobal Design System Redesign
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

const RANGES = [
  { label: '7d',  value: 7   },
  { label: '14d', value: 14  },
  { label: '30d', value: 30  },
  { label: '90d', value: 90  },
  { label: '1y',  value: 365 },
]

interface AnalyticsControlsProps {
  currentRange: number
}

export function AnalyticsControls({ currentRange }: AnalyticsControlsProps) {
  const router = useRouter()

  return (
    <div className="flex items-center gap-1 rounded-xl border border-[#E6EEEA] bg-white p-1 shadow-card-subtle">
      {RANGES.map(({ label, value }) => (
        <button
          key={value}
          onClick={() => router.push(`/analytics?range=${value}`)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-bold transition-all',
            currentRange === value
              ? 'bg-[#0A4144] text-white shadow-xs'
              : 'text-[#7B8985] hover:text-[#172827] hover:bg-[#F3F7F6]'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
