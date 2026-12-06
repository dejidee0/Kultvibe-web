'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import BrandMark from '@/components/layout/shell/BrandMark'
import { WaitlistButton } from '@/components/site/GetInEarly'
import { brand } from '@/lib/brand'
import { heroImages } from '@/lib/media'
import { useAccountsMode } from '@/lib/auth/session'
import { cn } from '@/lib/cn'
import LegalLinks from '@/components/layout/LegalLinks'

// Reference: AuthDesktop (split screen) and the B-series mobile boards (form only).

export function AuthFrame({ title, subtitle, back, children }: { title: string; subtitle?: ReactNode; back?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_560px]">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-graphite p-14 lg:flex">
        <Image src={heroImages.arena} alt="" fill priority sizes="60vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,13,.35),#0C0C0D_80%)]" />
        <div className="relative"><BrandMark /></div>
        <div className="relative">
          <div className="ink-display text-[96px] leading-[0.9]">Play.<br />Stream.<br /><span className="text-yellow">Earn.</span></div>
          <p className="mt-4 max-w-md text-[17px] text-chalk-muted">Nigeria&apos;s home for tournaments, live streams and brand deals.</p>
        </div>
      </div>
      <main className="flex flex-col px-5 pb-10 pt-6 xs:px-6 lg:justify-center lg:px-16 lg:py-[72px]">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          {back ? (
            <Link href={back} aria-label="Back" className="ink-focus flex h-11 w-11 items-center justify-center rounded-ink border border-line">
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
            </Link>
          ) : <BrandMark size="sm" />}
        </div>
        <div className="mx-auto flex w-full max-w-[430px] flex-col gap-4">
          <h1 className="ink-display text-[44px] lg:text-[52px]">{title}</h1>
          {subtitle && <div className="text-[15px] leading-relaxed text-chalk-muted">{subtitle}</div>}
          {children}
          <LegalLinks className="mt-6 justify-center" />
        </div>
      </main>
    </div>
  )
}

/** Shown on every account screen while accounts are Closed. */
export function AccountsClosed() {
  return (
    <AuthFrame title={brand.waitlist.loginTitle} subtitle={brand.waitlist.accountsLater}>
      <div className="flex flex-col gap-3 pt-2">
        <WaitlistButton>{brand.cta.joinWaitlist}</WaitlistButton>
        <Link href="/" className="ink-focus flex min-h-12 items-center justify-center rounded-ink border-2 border-chalk text-sm font-bold uppercase tracking-[0.04em]">Back to home</Link>
      </div>
    </AuthFrame>
  )
}

/** Renders the closed state while accounts are Closed (runtime mode from the API). Preview and Open show the screen. */
export function AccountsGate({ children }: { children: ReactNode }) {
  const { mode, ready } = useAccountsMode()
  if (!ready) {
    return (
      <AuthFrame title="KultVibe">
        <div role="status" aria-label="Loading" className="flex flex-col gap-3 pt-2">
          <div className="h-14 animate-pulse rounded-ink bg-graphite motion-reduce:animate-none" />
          <div className="h-14 animate-pulse rounded-ink bg-graphite motion-reduce:animate-none" />
        </div>
      </AuthFrame>
    )
  }
  return mode === 'Closed' ? <AccountsClosed /> : <>{children}</>
}

export function SubmitButton({ busy, children, className }: { busy?: boolean; children: ReactNode; className?: string }) {
  return (
    <button type="submit" disabled={busy} aria-busy={busy || undefined}
      className={cn('ink-focus min-h-14 w-full rounded-ink bg-yellow text-base font-extrabold uppercase tracking-[0.04em] text-ink transition-[filter] hover:brightness-110 disabled:opacity-60', className)}>
      {busy ? 'Please wait…' : children}
    </button>
  )
}

export function FormError({ message }: { message: string | null }) {
  return message ? <p role="alert" className="text-[13px] font-semibold text-error">{message}</p> : null
}

export function OrDivider() {
  return <div className="flex items-center gap-3 text-xs font-bold text-faint"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div>
}
