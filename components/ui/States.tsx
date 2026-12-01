import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import Button from './Button'

// Reference: J2Offline (skeleton), J3Empty, J1ErrorMaint. Every data page uses these.

export function Skeleton({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <div role="status" aria-label={label} className={cn('animate-pulse rounded-ink bg-line', className)}>
      <span className="sr-only">{label}</span>
    </div>
  )
}

type StateProps = {
  title: string
  body?: ReactNode
  icon?: ReactNode
  action?: { label: string; onClick?: () => void; href?: string }
  className?: string
}

function StateFrame({ title, body, icon, action, className, tone }: StateProps & { tone: 'empty' | 'error' }) {
  return (
    <div className={cn('ink flex flex-col items-center gap-3 border border-line bg-graphite px-6 py-8 text-center font-inter', className)}>
      <div className={cn('flex h-[72px] w-[72px] items-center justify-center border bg-ink', tone === 'error' ? 'border-live text-live' : 'border-line text-yellow')}>
        {icon ?? (
          <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={tone === 'error' ? 'M12 8v5M12 16.5v.5M12 22a10 10 0 100-20 10 10 0 000 20z' : 'M4 7h16M4 12h10M4 17h6'} />
          </svg>
        )}
      </div>
      <h3 className="ink-display text-[28px] leading-none">{title}</h3>
      {body && <p className="max-w-[260px] text-sm leading-normal text-muted">{body}</p>}
      {action && (action.href ? (
        <a href={action.href} className="ink-focus ink-arena-cut mt-1.5 inline-flex min-h-12 items-center bg-yellow pl-5 pr-8 text-[13px] font-extrabold uppercase text-ink">{action.label}</a>
      ) : (
        <Button className="mt-1.5" variant={tone === 'error' ? 'secondary' : 'primary'} onClick={action.onClick}>{action.label}</Button>
      ))}
    </div>
  )
}

export function EmptyState(props: StateProps) {
  return <StateFrame {...props} tone="empty" />
}

export function ErrorState({ title = 'Something went wrong', ...rest }: Partial<StateProps> & Omit<StateProps, 'title'>) {
  return <div role="alert"><StateFrame title={title} {...rest} tone="error" /></div>
}
