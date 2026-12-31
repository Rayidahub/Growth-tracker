'use client'

// components/ui/VisualMeters.tsx — AeuxGlobal inspired visual widgets
import React from 'react'
import { cn } from '@/lib/utils'

interface SemiCircularGaugeProps {
  percentage: number
  label?: string
  sublabel?: string
  size?: number
  strokeWidth?: number
  className?: string
  valueDisplay?: string | React.ReactNode
}

/**
 * Semi-circular arc gauge modeled directly after the reference dashboard
 * (e.g., Waste Processing Level 72% widget).
 */
export function SemiCircularGauge({
  percentage,
  label,
  sublabel,
  size = 180,
  strokeWidth = 14,
  className,
  valueDisplay,
}: SemiCircularGaugeProps) {
  const clampedPct = Math.min(Math.max(percentage, 0), 100)
  const radius = (size - strokeWidth * 2) / 2
  const center = size / 2

  // Total arc is a half-circle (180 degrees)
  // Circumference of semi-circle = PI * radius
  const arcLength = Math.PI * radius
  const strokeDashoffset = arcLength * (1 - clampedPct / 100)

  return (
    <div className={cn('flex flex-col items-center justify-center', className)}>
      <div className="relative" style={{ width: size, height: size / 2 + strokeWidth }}>
        <svg
          width={size}
          height={size / 2 + strokeWidth}
          viewBox={`0 0 ${size} ${size / 2 + strokeWidth}`}
          className="overflow-visible"
        >
          {/* Background track arc */}
          <path
            d={`M ${strokeWidth} ${center} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${center}`}
            fill="none"
            stroke="#172827"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Foreground progress arc */}
          <path
            d={`M ${strokeWidth} ${center} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${center}`}
            fill="none"
            stroke="#2CCB78"
            strokeWidth={strokeWidth}
            strokeDasharray={arcLength}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center score readout */}
        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-[#172827] tracking-tight tabular-nums">
            {valueDisplay ?? `${clampedPct}%`}
          </span>
        </div>
      </div>

      {label && (
        <span className="mt-2 text-sm font-semibold text-[#172827]">{label}</span>
      )}
      {sublabel && (
        <span className="text-xs text-[#7B8985] font-medium">{sublabel}</span>
      )}
    </div>
  )
}

/**
 * Mini bar sparkline indicator matching top KPI cards in the reference image
 */
export function MetricBarIndicator({
  heights = [40, 65, 30, 90, 75],
  color = '#2CCB78',
  className,
}: {
  heights?: number[]
  color?: string
  className?: string
}) {
  return (
    <div className={cn('flex items-end gap-1 h-7', className)}>
      {heights.map((h, i) => (
        <div
          key={i}
          className="w-1 rounded-full transition-all duration-300"
          style={{
            height: `${Math.max(15, Math.min(h, 100))}%`,
            backgroundColor: color,
            opacity: i === heights.length - 1 ? 1 : 0.6 + i * 0.1,
          }}
        />
      ))}
    </div>
  )
}

/**
 * Circular progress ring modeled after the Dnipro water level / Climate index widget
 */
export function CircularProgressRing({
  percentage,
  valueText,
  size = 56,
  strokeWidth = 5,
  color = '#2CCB78',
  trackColor = '#E6EEEA',
  className,
}: {
  percentage: number
  valueText?: string
  size?: number
  strokeWidth?: number
  color?: string
  trackColor?: string
  className?: string
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(Math.max(percentage, 0), 100)
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className={cn('relative inline-flex items-center justify-center flex-shrink-0', className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {valueText && (
        <span className="absolute text-xs font-bold text-[#172827] tabular-nums">
          {valueText}
        </span>
      )}
    </div>
  )
}

