'use client'

import { motion, useAnimationControls } from 'framer-motion'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Reference: L4NotifSwipe. Swipe left to reveal actions; the "Actions" button
// reveals the same actions for keyboard and mouse users. Never for money.

export type SwipeAction = { label: string; onAction: () => void; tone?: 'neutral' | 'brand' | 'danger' }

const ACTION_W = 88

const tones = {
  neutral: 'bg-line text-chalk',
  brand: 'bg-yellow text-ink',
  danger: 'bg-live text-white',
}

export default function SwipeRow({ children, actions, className }: { children: ReactNode; actions: SwipeAction[]; className?: string }) {
  const controls = useAnimationControls()
  const [open, setOpen] = useState(false)
  const width = actions.length * ACTION_W

  const setOpenState = (next: boolean) => {
    setOpen(next)
    void controls.start({ x: next ? -width : 0, transition: { type: 'tween', duration: 0.18 } })
  }

  return (
    <div className={cn('relative overflow-hidden border-b border-line bg-ink font-inter', className)}>
      <div className="absolute inset-y-0 right-0 flex" aria-hidden={!open} inert={!open}>
        {actions.map(action => (
          <button
            key={action.label}
            type="button"
            onClick={() => { action.onAction(); setOpenState(false) }}
            className={cn('ink-focus flex h-full items-center justify-center text-xs font-bold uppercase tracking-[0.06em]', tones[action.tone ?? 'neutral'])}
            style={{ width: ACTION_W }}
          >
            {action.label}
          </button>
        ))}
      </div>
      <motion.div
        drag="x"
        dragConstraints={{ left: -width, right: 0 }}
        dragElastic={0.1}
        dragDirectionLock
        animate={controls}
        onDragEnd={(_, info) => setOpenState(info.offset.x < -width / 2 || info.velocity.x < -400)}
        className="relative flex min-h-[64px] touch-pan-y items-center gap-3 bg-ink py-2 pl-4 pr-2"
      >
        <div className="min-w-0 flex-1">{children}</div>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Hide actions' : 'Show actions'}
          onClick={() => setOpenState(!open)}
          className="ink-focus flex min-h-touch min-w-touch flex-none items-center justify-center rounded-ink text-muted hover:text-chalk"
        >
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
        </button>
      </motion.div>
    </div>
  )
}
