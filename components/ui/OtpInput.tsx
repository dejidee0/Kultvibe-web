'use client'

import { useRef } from 'react'
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { cn } from '@/lib/cn'

// Reference: AuthOtp. Six digits, paste anywhere fills from that box onward.

type Props = {
  value: string
  onChange: (value: string) => void
  length?: number
  label?: string
  error?: string
  disabled?: boolean
  onComplete?: (value: string) => void
}

export default function OtpInput({ value, onChange, length = 6, label = 'Verification code', error, disabled, onComplete }: Props) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const commit = (next: string[]) => {
    const joined = next.join('').slice(0, length)
    onChange(joined)
    if (joined.length === length && !next.includes('')) onComplete?.(joined)
  }
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus()

  const fillFrom = (index: number, text: string) => {
    const incoming = text.replace(/\D/g, '').split('')
    if (incoming.length === 0) return
    // The value is a plain string with no gaps, so input never starts past the first empty box.
    const start = Math.min(index, value.length)
    const next = [...digits]
    incoming.slice(0, length - start).forEach((d, k) => { next[start + k] = d })
    commit(next)
    focus(Math.min(length - 1, start + incoming.length))
  }

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const next = [...digits]
      if (next[i]) { next[i] = ''; commit(next) }
      else if (i > 0) { next[i - 1] = ''; commit(next); focus(i - 1) }
    } else if (e.key === 'ArrowLeft') { e.preventDefault(); focus(i - 1) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); focus(i + 1) }
  }

  const onPaste = (i: number) => (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    fillFrom(i, e.clipboardData.getData('text'))
  }

  return (
    <fieldset className="font-inter" disabled={disabled}>
      <legend className="mb-2 text-[13px] font-semibold text-chalk">{label}</legend>
      <div className="flex gap-1 xs:gap-2">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={el => { refs.current[i] = el }}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            pattern="[0-9]*"
            maxLength={length}
            aria-label={`Digit ${i + 1} of ${length}`}
            aria-invalid={Boolean(error) || undefined}
            value={d}
            onChange={e => {
              const v = e.target.value
              if (v === '') { const next = [...digits]; next[i] = ''; commit(next); return }
              // One new character typed next to the old one, or a whole code typed/pasted in.
              const typed = v.length > 2 || !d ? v : v.length === 2 ? (v[0] === d ? v[1] : v[0]) : v
              fillFrom(i, typed)
            }}
            onKeyDown={onKeyDown(i)}
            onPaste={onPaste(i)}
            onFocus={e => e.target.select()}
            className={cn(
              'tabular h-14 w-full min-w-0 max-w-12 rounded-ink border-2 bg-ink text-center text-2xl font-bold text-chalk',
              'focus:border-yellow focus:outline-none',
              error ? 'border-error' : d ? 'border-line-strong' : 'border-line',
            )}
          />
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-error">{error}</p>}
    </fieldset>
  )
}
