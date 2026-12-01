import { cn } from '@/lib/cn'

// Labels sample content (SRS XCT-14). `uppercase` keeps its original behaviour;
// `tone="ink"` is the new Ink-style label used by the new components.

type Props = { uppercase?: boolean; tone?: 'legacy' | 'ink'; className?: string }

export default function PreviewBadge({ uppercase = false, tone = 'legacy', className }: Props) {
  const text = uppercase ? 'PREVIEW' : 'Preview'
  if (tone === 'ink') {
    return (
      <span data-preview-badge className={cn('inline-flex shrink-0 items-center rounded-ink bg-ink/85 px-2 py-1 align-middle font-inter text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-chalk', className)}>
        {text}
      </span>
    )
  }
  return <span data-preview-badge className={cn('inline-flex shrink-0 items-center rounded border border-white/20 bg-[#25252F] px-2 py-0.5 align-middle text-[10px] font-medium leading-4 tracking-wide text-white/85', className)}>{text}</span>
}
