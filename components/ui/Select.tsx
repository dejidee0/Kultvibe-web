import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Field, controlClass } from './Input'

type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'id'> & {
  label: string
  options: Array<{ value: string; label: string }>
  placeholder?: string
  error?: string
  hint?: ReactNode
  id?: string
}

/** Native select (best on mobile), styled to match Input. */
export default function Select({ label, options, placeholder, error, hint, id, className, ...rest }: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className="relative">
          <select id={fieldId} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={cn(controlClass(invalid), 'appearance-none pr-10')} {...rest}>
            {placeholder && <option value="">{placeholder}</option>}
            {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <svg aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
        </div>
      )}
    </Field>
  )
}
