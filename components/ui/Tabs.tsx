'use client'

import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Reference: Dashboard, Profile, L6GiftCombo. Underline tabs; on mobile the
// panels sit in a horizontal snap track so they can be swiped.

export type TabItem = { value: string; label: string; content: ReactNode }

type Props = {
  tabs: TabItem[]
  value: string
  onChange: (value: string) => void
  label: string
  className?: string
}

export default function Tabs({ tabs, value, onChange, label, className }: Props) {
  const base = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const index = Math.max(0, tabs.findIndex(t => t.value === value))
  const fromScroll = useRef(false)
  // Panel we are scrolling to after a tab click; scroll events on the way there are ignored.
  const target = useRef<number | null>(null)

  // Keep the swipe track in step with the selected tab.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    if (fromScroll.current) { fromScroll.current = false; return }
    if (Math.abs(track.scrollLeft - index * track.clientWidth) < 2) return
    target.current = index
    track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' })
  }, [index])

  // Only a swipe that settles on another panel changes the tab. Positions between panels, and the
  // smooth scroll a click started, never do (otherwise the first frames snap back to the old tab).
  const onScroll = () => {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    const i = Math.round(track.scrollLeft / track.clientWidth)
    if (Math.abs(track.scrollLeft - i * track.clientWidth) > 2) return
    if (target.current !== null) { if (i === target.current) target.current = null; return }
    if (i !== index && tabs[i]) { fromScroll.current = true; onChange(tabs[i].value) }
  }
  const userScroll = () => { target.current = null }

  const onKeyDown = (e: KeyboardEvent) => {
    const move = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null
    if (!move && jump === null) return
    e.preventDefault()
    const next = jump ?? (index + move + tabs.length) % tabs.length
    onChange(tabs[next].value)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className={cn('font-inter', className)}>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="no-scrollbar flex gap-5 overflow-x-auto border-b border-line">
        {tabs.map((tab, i) => {
          const selected = i === index
          return (
            <button
              key={tab.value}
              ref={el => { tabRefs.current[i] = el }}
              id={`${base}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${base}-panel-${i}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.value)}
              className={cn(
                'ink-focus -mb-px min-h-touch min-w-touch flex-none border-b-[3px] text-sm font-bold',
                selected ? 'border-yellow text-chalk' : 'border-transparent text-muted hover:text-chalk',
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div ref={trackRef} onScroll={onScroll} onTouchStart={userScroll} onWheel={userScroll} className="no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto">
        {tabs.map((tab, i) => (
          <div
            key={tab.value}
            id={`${base}-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`${base}-tab-${i}`}
            aria-hidden={i !== index}
            inert={i !== index}
            tabIndex={i === index ? 0 : -1}
            className="w-full flex-none snap-start pt-4 focus:outline-none"
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  )
}
