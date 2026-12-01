import Image from 'next/image'
import { cn } from '@/lib/cn'

// Reference: Leaderboards, Profile. Was a placeholder returning null (no props, no callers).

type AvatarProps = {
  name?: string
  src?: string
  size?: 24 | 32 | 40 | 48 | 64 | 96
  live?: boolean
  className?: string
}

export function initials(name: string) {
  const clean = name.replace(/^@/, '').trim()
  if (!clean) return '?'
  const parts = clean.split(/[\s_.-]+/).filter(Boolean)
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : clean.slice(0, 2)).toUpperCase()
}

export default function Avatar({ name = '', src, size = 40, live = false, className }: AvatarProps = {}) {
  if (!name && !src) return null
  return (
    <span
      className={cn('relative inline-flex shrink-0 rounded-full', live && 'p-[2px] ring-2 ring-live ring-offset-2 ring-offset-ink', className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image src={src} alt={name} width={size} height={size} className="h-full w-full rounded-full bg-line object-cover" />
      ) : (
        <span role="img" aria-label={name} className="flex h-full w-full items-center justify-center rounded-full bg-line font-inter font-bold text-chalk" style={{ fontSize: Math.max(10, size * 0.38) }}>
          {initials(name)}
        </span>
      )}
      {live && <span className="sr-only">Live now</span>}
    </span>
  )
}
