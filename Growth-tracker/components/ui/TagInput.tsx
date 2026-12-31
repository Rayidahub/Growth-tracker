'use client'

// components/ui/TagInput.tsx — AeuxGlobal Design System Redesign
import { useState, useRef, KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TagInputProps {
  value: string[]
  onChange: (tags: string[]) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  maxTags?: number
}

export function TagInput({
  value,
  onChange,
  placeholder = 'Type and press Enter or comma…',
  disabled = false,
  className,
  maxTags = 20,
}: TagInputProps) {
  const [inputVal, setInputVal] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const addTag = (raw: string) => {
    const tag = raw.trim()
    if (!tag || value.includes(tag) || value.length >= maxTags) return
    onChange([...value, tag])
    setInputVal('')
  }

  const removeTag = (index: number) => {
    onChange(value.filter((_, i) => i !== index))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(inputVal)
    } else if (e.key === 'Backspace' && !inputVal && value.length > 0) {
      removeTag(value.length - 1)
    }
  }

  const handleBlur = () => {
    if (inputVal) addTag(inputVal)
  }

  return (
    <div
      className={cn(
        'flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-xl border border-[#E6EEEA] bg-white',
        'px-3 py-2 transition-all focus-within:border-[#2CCB78] focus-within:ring-2 focus-within:ring-[#2CCB78]/20',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {value.map((tag, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1 rounded-lg bg-[#E5F4EB] px-2.5 py-1 text-xs font-semibold text-[#0A4144] border border-[#2CCB78]/30"
        >
          {tag}
          {!disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                removeTag(i)
              }}
              className="text-[#7B8985] hover:text-[#B96B70] transition-colors"
              aria-label={`Remove tag ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </span>
      ))}

      <input
        ref={inputRef}
        type="text"
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={value.length === 0 ? placeholder : ''}
        disabled={disabled || value.length >= maxTags}
        className="flex-1 min-w-[140px] bg-transparent text-sm text-[#172827] placeholder:text-[#7B8985] outline-none disabled:cursor-not-allowed"
      />
    </div>
  )
}
