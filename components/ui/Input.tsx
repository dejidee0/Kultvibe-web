import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Reference: Main.html (input), Auth boards. 16px text so iOS does not zoom.

type FieldProps = {
  label: string
  error?: string
  hint?: ReactNode
  id?: string
  className?: string
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
}

export function Field({ label, error, hint, id, className, children }: FieldProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex flex-col gap-2 font-inter', className)}>
      <label htmlFor={fieldId} className="text-[13px] font-semibold text-chalk">{label}</label>
      {children({ id: fieldId, describedBy, invalid: Boolean(error) })}
      {hint && !error && <p id={hintId} className="text-xs text-muted">{hint}</p>}
      {error && <p id={errorId} role="alert" className="text-xs font-semibold text-error">{error}</p>}
    </div>
  )
}

export const controlClass = (invalid: boolean) =>
  cn(
    'min-h-12 w-full rounded-ink border-2 bg-ink px-3.5 font-inter text-base font-medium text-chalk placeholder:text-faint',
    'focus:border-yellow focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
    invalid ? 'border-error' : 'border-line',
  )

type InputProps = Omit<ComponentPropsWithRef<'input'>, 'id'> & { label: string; error?: string; hint?: ReactNode; id?: string }

export default function Input({ label, error, hint, id, className, ...rest }: InputProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <input id={fieldId} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={controlClass(invalid)} {...rest} />
      )}
    </Field>
  )
}
