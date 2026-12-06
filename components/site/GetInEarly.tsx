'use client'

import { useState } from 'react'
import { brand } from '@/lib/brand'
import { useAuthStore } from '@/store/useAuthStore'

/**
 * HomeDesktop "Get in early." band. The waitlist needs a name too, so this carries the
 * typed email into the waitlist modal, which submits exactly as before.
 */
export default function GetInEarly({ countCopy }: { countCopy: string }) {
  const openModal = useAuthStore(state => state.openModal)
  const [email, setEmail] = useState('')

  return (
    <section aria-labelledby="early-heading" className="bg-yellow text-ink">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-12 md:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-[72px] desk:px-20">
        <h2 id="early-heading" className="ink-display text-[56px] lg:text-[80px]">{brand.home.earlyTitle}</h2>
        <div className="flex w-full max-w-[460px] flex-col gap-3">
          <p className="text-base font-medium leading-normal lg:text-[17px]">{brand.home.earlyBody}</p>
          <p data-signup-count className="text-sm font-semibold">{countCopy}</p>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={event => { event.preventDefault(); openModal('register', { email }) }}
          >
            <label className="flex flex-1 flex-col gap-1.5 text-[13px] font-bold sm:block">
              <span className="sm:sr-only">Email</span>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email"
                className="min-h-[52px] w-full rounded-ink border-2 border-ink bg-chalk px-3.5 text-base font-medium text-ink placeholder:text-cream-muted focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-yellow" />
            </label>
            <button type="submit" className="min-h-[52px] rounded-ink bg-ink px-6 text-sm font-bold uppercase tracking-[0.06em] text-yellow focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-yellow">
              <span className="sm:hidden">{brand.cta.joinWaitlist}</span>
              <span className="hidden sm:inline">{brand.home.earlyButton}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

/** Opens the waitlist modal (hero and brands buttons on the home boards). */
export function WaitlistButton({ children, variant = 'primary', size = 'lg', className = '', userHint }: {
  children: React.ReactNode; variant?: 'primary' | 'dark' | 'link'; size?: 'md' | 'lg'; className?: string; userHint?: string
}) {
  const openModal = useAuthStore(state => state.openModal)
  if (variant === 'link') {
    return (
      <button type="button" data-intent={userHint} onClick={() => openModal('register')}
        className={`ink-focus inline-flex min-h-touch items-center font-bold text-yellow underline ${className}`}>
        {children}
      </button>
    )
  }
  const styles = variant === 'primary'
    ? 'ink-arena-cut bg-yellow text-ink hover:brightness-110 pl-7 pr-10'
    : 'rounded-ink bg-ink text-yellow px-7'
  return (
    <button type="button" data-intent={userHint} onClick={() => openModal('register')}
      className={`ink-focus inline-flex items-center font-bold uppercase tracking-[0.04em] transition-[filter] ${size === 'lg' ? 'min-h-[52px] text-base md:min-h-14' : 'min-h-12 text-sm'} ${styles} ${className}`}>
      {children}
    </button>
  )
}
