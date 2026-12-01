'use client'

import { Children, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Reference: L2DashSwipe, L3WalletSwipe. Swipe on touch; dots and arrow
// buttons are the visible alternative for keyboard and mouse users.

type Props = {
  children: ReactNode
  label: string
  /** Slide width; e.g. "85%" peeks the next card on mobile. */
  slideWidth?: string
  className?: string
}

export default function SnapCarousel({ children, label, slideWidth = '85%', className }: Props) {
  const slides = Children.toArray(children)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const goTo = (i: number) => {
    const track = trackRef.current
    const slide = track?.children[i] as HTMLElement | undefined
    if (track && slide) track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: 'smooth' })
  }

  const onScroll = () => {
    const track = trackRef.current
    if (!track) return
    let best = 0
    let bestDist = Infinity
    Array.from(track.children).forEach((child, i) => {
      const dist = Math.abs((child as HTMLElement).offsetLeft - track.offsetLeft - track.scrollLeft)
      if (dist < bestDist) { bestDist = dist; best = i }
    })
    if (best !== active) setActive(best)
  }

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn('font-inter', className)}>
      <div ref={trackRef} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth">
        {slides.map((slide, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} className="flex-none snap-start" style={{ width: slideWidth }}>
            {slide}
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === active || undefined}
                onClick={() => goTo(i)}
                className="ink-focus flex h-11 min-w-11 items-center justify-center"
              >
                <span className={cn('block h-1.5 rounded-pill transition-all', i === active ? 'w-5 bg-yellow' : 'w-1.5 bg-line-strong')} />
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            <ArrowButton dir={-1} disabled={active === 0} onClick={() => goTo(active - 1)} />
            <ArrowButton dir={1} disabled={active === slides.length - 1} onClick={() => goTo(active + 1)} />
          </div>
        </div>
      )}
    </section>
  )
}

function ArrowButton({ dir, disabled, onClick }: { dir: 1 | -1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={dir === 1 ? 'Next slide' : 'Previous slide'}
      disabled={disabled}
      onClick={onClick}
      className="ink-focus flex min-h-touch min-w-touch items-center justify-center rounded-ink border border-line text-chalk disabled:opacity-30"
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={dir === 1 ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} />
      </svg>
    </button>
  )
}
