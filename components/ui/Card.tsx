import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Chip } from './Chip'
import PreviewBadge from './PreviewBadge'

// Reference: StreamsMobile / HomeDesktop media cards.

type CardProps = {
  title: string
  subtitle?: ReactNode
  href?: string
  /** Image source for the media slot (poster). */
  image?: string
  imageAlt?: string
  /** Optional media element (e.g. a PreviewVideo) rendered over the image. */
  media?: ReactNode
  live?: boolean
  /** Viewer count; shown only with `live`. */
  viewers?: number
  /** Marks sample content (SRS XCT-14). */
  preview?: boolean
  /** Extra overlay content at the bottom of the media slot. */
  overlay?: ReactNode
  aspect?: 'video' | 'square' | 'portrait'
  className?: string
}

const aspects = { video: 'aspect-video', square: 'aspect-square', portrait: 'aspect-[9/16]' }

export default function Card({ title, subtitle, href, image, imageAlt = '', media, live, viewers, preview, overlay, aspect = 'video', className }: CardProps) {
  const body = (
    <>
      <div className={cn('relative overflow-hidden bg-video', aspects[aspect])}>
        {image && <Image src={image} alt={imageAlt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-[filter] duration-300 group-hover:brightness-110" />}
        {media}
        <div className="absolute left-3 top-3 flex items-center gap-2">
          {live && <Chip tone="live" pulse>Live</Chip>}
          {live && viewers !== undefined && (
            <span className="tabular rounded-ink bg-ink px-2 py-1 text-[11px] font-semibold text-chalk">{viewers.toLocaleString('en-NG')}</span>
          )}
          {preview && <PreviewBadge uppercase tone="ink" />}
        </div>
        {overlay && <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-video/90 to-transparent p-3">{overlay}</div>}
      </div>
      <div className="pt-3.5">
        <div className="ink-display text-[26px] leading-none text-chalk">{title}</div>
        {subtitle && <div className="mt-1 text-[13px] text-muted">{subtitle}</div>}
      </div>
    </>
  )

  const base = cn('ink group block font-inter', className)
  return href ? (
    <Link href={href} className={cn(base, 'ink-focus')}>{body}</Link>
  ) : (
    <div className={base}>{body}</div>
  )
}
