'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

/** "42:10", "1:18:40", or "−06:12" once overdue. */
export function formatCountdown(ms: number): string {
  const sign = ms < 0 ? '−' : ''
  const total = Math.floor(Math.abs(ms) / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${sign}${h}:${pad(m)}:${pad(s)}` : `${sign}${pad(m)}:${pad(s)}`
}

/** Live countdown to a deadline. Text only (no motion); screen readers get a once-a-minute summary. */
export default function Countdown({ to, className, overdueClassName = 'text-error' }: { to: string; className?: string; overdueClassName?: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const left = Date.parse(to) - now
  const minutes = Math.round(left / 60000)
  const spoken = left < 0 ? `${Math.abs(minutes)} minutes overdue` : `${minutes} minutes left`
  return (
    <span className={cn('tabular', left < 0 && overdueClassName, className)}>
      <span aria-hidden>{formatCountdown(left)}</span>
      <span className="sr-only">{spoken}</span>
    </span>
  )
}
