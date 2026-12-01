'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import { registerPreviewVideo, syncPreviewVideos } from '@/lib/previewVideoCoordinator'
import { cn } from '@/lib/cn'

// Reference: L1LiveFeed. Full-height vertical snap; one item active at a time.
// Video autoplays muted only while its item is active and on screen, and goes
// through the shared coordinator so at most two videos play site-wide.

export type FeedItem = {
  id: string
  poster: string
  posterAlt?: string
  /** Muted loop source. Omit for an image-only item. */
  video?: string
  content?: ReactNode
}

type Props = {
  items: FeedItem[]
  label: string
  /** Height of the feed viewport. Defaults to the full dynamic viewport. */
  height?: string
  className?: string
  onActiveChange?: (index: number) => void
}

export default function VerticalSnapFeed({ items, label, height = '100dvh', className, onActiveChange }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const i = Number((entry.target as HTMLElement).dataset.index)
            setActive(i)
            onActiveChange?.(i)
          }
        }
      },
      { root: track, threshold: [0.6] },
    )
    Array.from(track.children).forEach(child => observer.observe(child))
    return () => observer.disconnect()
  }, [items.length, onActiveChange])

  const goTo = useCallback((i: number) => {
    const track = trackRef.current
    const target = track?.children[i] as HTMLElement | undefined
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }, [reduced])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(Math.min(items.length - 1, active + 1)) }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(Math.max(0, active - 1)) }
  }

  return (
    <div className={cn('ink relative font-inter', className)} style={{ height }}>
      <div
        ref={trackRef}
        role="feed"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="ink-focus no-scrollbar h-full snap-y snap-mandatory overflow-y-auto overscroll-contain"
      >
        {items.map((item, i) => (
          <article
            key={item.id}
            data-index={i}
            aria-posinset={i + 1}
            aria-setsize={items.length}
            aria-current={i === active || undefined}
            className="relative h-full w-full snap-start snap-always overflow-hidden bg-video"
          >
            <Image src={item.poster} alt={item.posterAlt ?? ''} fill sizes="100vw" className="object-cover" priority={i === 0} />
            {item.video && <FeedVideo src={item.video} active={i === active} reduced={Boolean(reduced)} />}
            {item.content && <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-video/90 via-video/40 to-transparent p-4 pb-6">{item.content}</div>}
          </article>
        ))}
      </div>
      {/* Visible alternative to swiping. */}
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
        <FeedButton label="Previous" disabled={active === 0} onClick={() => goTo(active - 1)} path="M6 15l6-6 6 6" />
        <FeedButton label="Next" disabled={active === items.length - 1} onClick={() => goTo(active + 1)} path="M6 9l6 6 6-6" />
      </div>
    </div>
  )
}

function FeedButton({ label, disabled, onClick, path }: { label: string; disabled: boolean; onClick: () => void; path: string }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="ink-focus flex min-h-touch min-w-touch items-center justify-center rounded-ink bg-ink/70 text-chalk disabled:opacity-30">
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={path} /></svg>
    </button>
  )
}

function FeedVideo({ src, active, reduced }: { src: string; active: boolean; reduced: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const visible = useRef(false)
  const state = useRef({ active, reduced })
  state.current = { active, reduced }

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; syncPreviewVideos() }, { threshold: 0.25 })
    observer.observe(video)
    const unregister = registerPreviewVideo({
      video,
      source: src,
      canPlay: () => state.current.active && visible.current && !state.current.reduced && document.visibilityState === 'visible',
      rank: () => (state.current.active ? 2 : 0),
    })
    return () => { observer.disconnect(); unregister() }
  }, [src])

  useEffect(() => { syncPreviewVideos() }, [active, reduced])

  return <video ref={ref} muted loop playsInline preload="none" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
}
