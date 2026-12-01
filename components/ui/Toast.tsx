'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { create } from 'zustand'
import { cn } from '@/lib/cn'

// Reference: J4Toasts. Left rule colour carries the meaning, plus an icon and words.

export type ToastVariant = 'success' | 'error' | 'money' | 'info'
export type ToastInput = { title: string; description?: string; variant?: ToastVariant; durationMs?: number }
type ToastItem = ToastInput & { id: number }

type ToastStore = {
  toasts: ToastItem[]
  push: (t: ToastInput) => number
  dismiss: (id: number) => void
}

let nextId = 1
export const useToastStore = create<ToastStore>(set => ({
  toasts: [],
  push: t => {
    const id = nextId++
    set(s => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }))
    return id
  },
  dismiss: id => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}))

/** Show a toast from anywhere: toast({ title: 'Prize received', variant: 'money' }). */
export const toast = (t: ToastInput) => useToastStore.getState().push(t)

const rules: Record<ToastVariant, string> = {
  success: 'border-l-yellow',
  money: 'border-l-money',
  error: 'border-l-error',
  info: 'border-l-ice',
}
const iconColor: Record<ToastVariant, string> = { success: 'text-yellow', money: 'text-money', error: 'text-error', info: 'text-ice' }
const iconPath: Record<ToastVariant, string> = {
  success: 'M5 12l5 5L20 7',
  money: 'M12 3v18M17 8c0-2-2-3-5-3s-5 1-5 3 2 3 5 3 5 1 5 3-2 3-5 3-5-1-5-3',
  error: 'M12 8v5M12 16.5v.5M10.3 3.9L2.5 18a2 2 0 001.7 3h15.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  info: 'M12 11v6M12 7.5v.5M12 22a10 10 0 100-20 10 10 0 000 20z',
}

export function Toast({ title, description, variant = 'success', onDismiss, className }: ToastInput & { onDismiss?: () => void; className?: string }) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn('ink flex w-full max-w-[380px] items-start gap-3 border border-l-4 border-line bg-graphite px-4 py-3.5 font-inter', rules[variant], className)}
    >
      <svg aria-hidden className={cn('mt-0.5 flex-none', iconColor[variant])} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={iconPath[variant]} /></svg>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-extrabold">{title}</div>
        {description && <div className="tabular mt-0.5 text-[13px] text-muted">{description}</div>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="ink-focus -my-2 -mr-2 flex min-h-touch min-w-touch flex-none items-center justify-center text-muted hover:text-chalk">
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      )}
    </div>
  )
}

function AutoDismiss({ item }: { item: ToastItem }) {
  const dismiss = useToastStore(s => s.dismiss)
  useEffect(() => {
    const timer = setTimeout(() => dismiss(item.id), item.durationMs ?? 5000)
    return () => clearTimeout(timer)
  }, [item.id, item.durationMs, dismiss])
  return <Toast {...item} onDismiss={() => dismiss(item.id)} />
}

/** Mount once per layout. Stacks at the bottom on mobile, top-right on desktop. */
export function Toaster() {
  const toasts = useToastStore(s => s.toasts)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(80px+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 px-4 md:bottom-auto md:left-auto md:right-6 md:top-6 md:items-end">
      <AnimatePresence initial={false}>
        {toasts.map(item => (
          <motion.div key={item.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className="pointer-events-auto w-full max-w-[380px]">
            <AutoDismiss item={item} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default Toast
