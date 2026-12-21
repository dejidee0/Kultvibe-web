'use client'

import { useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { cn } from '@/lib/cn'

// Reference: L3WalletSwipe, L7Gestures. Every money action goes through this.

export const KNOB = 52
export const INSET = 4

/** Fraction of the track the knob has travelled, clamped to 0..1. */
export function slideProgress(dx: number, trackWidth: number, knob = KNOB, inset = INSET) {
  const max = trackWidth - knob - inset * 2
  if (max <= 0) return 0
  return Math.min(1, Math.max(0, dx / max))
}

type Props = {
  /** Visible text, e.g. "Slide to withdraw ₦300,000". */
  label: string
  onConfirm: () => void
  disabled?: boolean
  /** How long Enter/Space must be held on keyboard focus. */
  holdMs?: number
  /** Reduced-motion second-tap prompt. Defaults to "Tap again to <label without 'Slide to'>". */
  confirmPrompt?: string
  /** How long the reduced-motion confirm stays armed. */
  armMs?: number
  className?: string
}

/** "Slide to withdraw ₦300,000" -> "Tap again to withdraw ₦300,000". */
export function tapAgainLabel(label: string) {
  const action = label.replace(/^\s*slide\s+to\s+/i, '').trim()
  return `Tap again to ${action || 'confirm'}`
}

export default function SlideToConfirm({ label, onConfirm, disabled = false, holdMs = 800, confirmPrompt, armMs = 5000, className }: Props) {
  const reduceMotion = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startX: number; pointerId: number } | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const [done, setDone] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [armed, setArmed] = useState(false)
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const confirm = useCallback(() => {
    setDone(true)
    setProgress(1)
    onConfirm()
  }, [onConfirm])

  const cancelHold = useCallback(() => {
    if (holdTimer.current) clearTimeout(holdTimer.current)
    holdTimer.current = null
    setHolding(false)
  }, [])

  useEffect(() => cancelHold, [cancelHold])
  useEffect(() => () => { if (armTimer.current) clearTimeout(armTimer.current) }, [])

  const locked = disabled || done

  // Reduced motion: no drag. Two-step confirm so a single tap never moves money:
  // the first tap arms it for armMs, a second tap inside that window confirms.
  if (reduceMotion) {
    const onTap = () => {
      if (locked) return
      if (armTimer.current) clearTimeout(armTimer.current)
      if (armed) {
        armTimer.current = null
        setArmed(false)
        confirm()
        return
      }
      setArmed(true)
      armTimer.current = setTimeout(() => { armTimer.current = null; setArmed(false) }, armMs)
    }
    return (
      <button
        type="button"
        disabled={locked}
        onClick={onTap}
        aria-live="polite"
        data-armed={armed || undefined}
        data-confirmed={done || undefined}
        className={cn(
          'ink-focus min-h-[60px] w-full rounded-pill px-6 font-inter text-sm font-extrabold uppercase tracking-[0.06em]',
          armed ? 'bg-yellow text-ink' : 'bg-graphite text-chalk shadow-[inset_0_0_0_1px_var(--kv-line)]',
          locked && 'cursor-not-allowed bg-line text-faint',
          className,
        )}
      >
        {done ? 'Confirmed' : armed ? (confirmPrompt ?? tapAgainLabel(label)) : label}
      </button>
    )
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (locked) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    drag.current = { startX: e.clientX, pointerId: e.pointerId }
    setDragging(true)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || locked) return
    const width = trackRef.current?.getBoundingClientRect().width ?? 0
    setProgress(slideProgress(e.clientX - drag.current.startX, width))
  }
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const width = trackRef.current?.getBoundingClientRect().width ?? 0
    const p = slideProgress(e.clientX - drag.current.startX, width)
    drag.current = null
    setDragging(false)
    // Only a full slide confirms; anything less springs back.
    if (p >= 1) confirm()
    else setProgress(0)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (locked || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    if (e.repeat || holdTimer.current) return
    setHolding(true)
    holdTimer.current = setTimeout(() => {
      holdTimer.current = null
      setHolding(false)
      confirm()
    }, holdMs)
  }
  const onKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') cancelHold()
  }

  const knobOffset = `calc((100% - ${KNOB + INSET * 2}px) * ${progress})`

  return (
    <div
      ref={trackRef}
      role="button"
      tabIndex={locked ? -1 : 0}
      aria-disabled={locked || undefined}
      aria-label={`${label}. Slide to confirm, or press and hold Enter.`}
      data-progress={progress.toFixed(2)}
      data-confirmed={done || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={() => { drag.current = null; setDragging(false); setProgress(0) }}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={cancelHold}
      className={cn(
        'ink-focus relative h-[60px] w-full touch-none select-none overflow-hidden rounded-pill bg-graphite font-inter shadow-[inset_0_0_0_1px_var(--kv-line)]',
        locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing',
        disabled && 'opacity-50',
        className,
      )}
    >
      {/* Fill behind the knob, and the keyboard hold indicator. */}
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 rounded-pill bg-yellow/15"
        style={{ width: `calc(${knobOffset} + ${KNOB + INSET * 2}px)` }}
      />
      {holding && (
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 rounded-pill bg-yellow/25"
          style={{ animation: `kv-hold ${holdMs}ms linear forwards` }}
        />
      )}
      <span
        aria-hidden
        className={cn(
          'absolute top-1 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-yellow text-ink',
          !dragging && 'transition-[left] duration-200',
        )}
        style={{ left: `calc(${INSET}px + ${knobOffset})` }}
      >
        {done ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12l5 5L20 7" /></svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        )}
      </span>
      <span aria-hidden className="pointer-events-none absolute left-[68px] top-1/2 -translate-y-1/2 tracking-[-2px] text-yellow" style={{ opacity: 1 - progress }}>
        ›››
      </span>
      <span
        className="pointer-events-none flex h-full items-center justify-center pl-[76px] text-sm font-extrabold uppercase tracking-[0.06em] text-chalk"
        style={{ opacity: 1 - progress * 0.8 }}
      >
        {/* Centred in the width right of the chevrons (C12Withdraw), with a 12px gap. */}
        <span className="px-3 text-center leading-tight">{done ? 'Confirmed' : label}</span>
      </span>
    </div>
  )
}
