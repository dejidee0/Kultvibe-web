import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'money'
export type ButtonSize = 40 | 48 | 56

type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  /** Accessible text announced while loading. */
  loadingLabel?: string
  fullWidth?: boolean
  icon?: ReactNode
}

const variants: Record<ButtonVariant, string> = {
  // Reference: Main.html. Primary carries the arena cut on its right edge.
  primary: 'bg-yellow text-ink hover:brightness-110',
  secondary: 'rounded-ink border-2 border-chalk bg-transparent text-chalk hover:bg-chalk/10',
  ghost: 'rounded-ink bg-transparent text-chalk hover:bg-white/[0.07]',
  danger: 'rounded-ink bg-live text-white hover:brightness-110',
  money: 'rounded-ink bg-money text-money-ink hover:brightness-110',
}

const sizes: Record<ButtonSize, string> = {
  40: 'min-h-10 px-4 text-[13px] touch-expand',
  48: 'min-h-12 px-6 text-[15px]',
  56: 'min-h-14 px-7 text-base',
}

export default function Button({
  variant = 'primary',
  size = 48,
  loading = false,
  loadingLabel = 'Loading',
  fullWidth = false,
  icon,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-variant={variant}
      className={cn(
        'ink-focus inline-flex select-none items-center justify-center gap-2 font-inter font-bold uppercase tracking-[0.04em] transition-[filter,background-color] duration-300',
        variants[variant],
        variant === 'primary' && (isDisabled ? 'rounded-ink' : 'ink-arena-cut pr-9'),
        sizes[size],
        fullWidth && 'w-full',
        isDisabled && 'cursor-not-allowed !bg-line !text-faint !border-transparent hover:!brightness-100',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <>
          <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          <span className="sr-only">{loadingLabel}</span>
          <span aria-hidden>{children}</span>
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  )
}
