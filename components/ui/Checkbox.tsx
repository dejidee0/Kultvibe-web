import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Native checkbox (keyboard and screen readers for free) with a 44px touch row.

type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'id'> & { label: ReactNode; error?: string; id?: string }

export default function Checkbox({ label, error, id, className, ...props }: CheckboxProps) {
  const autoId = useId()
  const boxId = id ?? autoId
  const errorId = error ? `${boxId}-error` : undefined
  return (
    <div className={cn('flex flex-col gap-1 font-inter', className)}>
      <div className="flex min-h-touch items-start gap-3 py-1">
        <input
          id={boxId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={cn('ink-focus mt-0.5 h-5 w-5 flex-none cursor-pointer rounded-sm border-2 bg-ink accent-yellow', error ? 'border-error' : 'border-line')}
          {...props}
        />
        <label htmlFor={boxId} className="cursor-pointer text-sm leading-snug text-chalk-muted">{label}</label>
      </div>
      {error && <p id={errorId} role="alert" className="text-xs font-semibold text-error">{error}</p>}
    </div>
  )
}
