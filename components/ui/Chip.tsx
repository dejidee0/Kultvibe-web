'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Reference: Main.html (status chips), CompeteMobile / StreamsMobile (filter chips).

export type ChipTone = 'neutral' | 'live' | 'money' | 'error' | 'brand'

const tones: Record<ChipTone, string> = {
  neutral: 'bg-line text-chalk',
  live: 'bg-live text-white tracking-[0.06em]',
  money: 'bg-money text-money-ink',
  error: 'bg-error text-ink',
  brand: 'bg-yellow text-ink',
}

/** Status tag. Always carries a word, never colour alone. */
export function Chip({ tone = 'neutral', pulse = false, children, className }: { tone?: ChipTone; pulse?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-ink px-2.5 py-1.5 font-inter text-xs font-bold uppercase leading-none', tones[tone], pulse && 'animate-live-pulse', className)}>
      {children}
    </span>
  )
}

export type FilterOption = { value: string; label: string }

type FilterChipsProps = {
  options: FilterOption[]
  value: string
  onChange: (value: string) => void
  /** Accessible name for the group, e.g. "Filter by game". */
  label: string
  className?: string
}

/** Single-select, horizontally scrollable filter row with scroll snap. */
export function FilterChips({ options, value, onChange, label, className }: FilterChipsProps) {
  return (
    <div role="group" aria-label={label} className={cn('no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto', className)}>
      {options.map(option => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'ink-focus min-h-touch flex-none snap-start rounded-ink px-3.5 font-inter text-[13px]',
              active ? 'bg-chalk font-bold text-ink' : 'border border-line font-semibold text-chalk hover:border-line-strong',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default Chip
