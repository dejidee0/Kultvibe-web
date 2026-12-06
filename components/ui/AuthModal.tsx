'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store/useAuthStore'
import { brand, type Interest, type UserType } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { joinWaitlist, WaitlistApiError, type WaitlistSignup } from '@/lib/waitlist'
import { attribution } from '@/lib/referral'
import { FoundingBadge } from '@/components/site/Player'
import ShareLink from '@/components/site/ShareLink'

// Reference: Waitlist board (form, success, error). Restyle only: the fields, validation
// and the POST to the waitlist API behave exactly as before.

const userTypes = Object.keys(brand.userTypes) as UserType[]
type FieldErrors = Partial<Record<keyof WaitlistSignup, string>>

function WaitlistField({ name, label, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & {
  name: keyof WaitlistSignup
  label: string
  error?: string
}) {
  const id = `waitlist-${name}`
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-bold">{label}</label>
      <input {...props} id={id} name={name} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
        className={cn('min-h-[52px] w-full min-w-0 rounded-ink border-2 bg-ink px-3.5 text-base font-medium text-chalk placeholder:text-faint focus:border-yellow focus:outline-none',
          error ? 'border-error' : 'border-line')} />
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-2 text-[13px] font-semibold text-error">
          <svg aria-hidden className="mt-0.5 flex-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 8v5M12 16.5v.5M12 22a10 10 0 100-20 10 10 0 000 20z" /></svg>
          {error}
        </p>
      )}
    </div>
  )
}

export default function AuthModal() {
  const { isModalOpen, modalView, closeModal, toggleView, prefillEmail } = useAuthStore()
  const dialogRef = useRef<HTMLDivElement>(null)
  const [userType, setUserType] = useState<UserType>('Gamer')
  const [fullName, setFullName] = useState('')
  const [gamerTag, setGamerTag] = useState('')
  const [email, setEmail] = useState('')
  const [primaryGame, setPrimaryGame] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [interests, setInterests] = useState<Interest[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [ownCode, setOwnCode] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  useEffect(() => {
    setError(null)
    setFieldErrors({})
    setSuccessMessage(null)
  }, [isModalOpen, modalView])

  useEffect(() => {
    if (isModalOpen && prefillEmail) setEmail(prefillEmail)
  }, [isModalOpen, prefillEmail])

  useEffect(() => {
    if (!isModalOpen) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => dialogRef.current?.focus())
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { event.preventDefault(); closeModal(); return }
      if (event.key !== 'Tab') return
      const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]') || [])
        .filter(element => element.getClientRects().length)
      const first = controls[0], last = controls.at(-1)
      if (!first || !last) { event.preventDefault(); return }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialogRef.current)) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [isModalOpen, closeModal])

  function clearField(field: keyof WaitlistSignup) {
    setFieldErrors(previous => { const next = { ...previous }; delete next[field]; return next })
    setError(null)
  }

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (modalView !== 'register') { setError(brand.waitlist.accountsLater); return }
    const validation: FieldErrors = {}
    if (!fullName.trim()) validation.fullName = 'Full name is required'
    if (userType === 'Brand' && !companyName.trim()) validation.companyName = 'Company name is required for brands'
    if (Object.keys(validation).length) { setFieldErrors(validation); setError('Please check the highlighted details.'); return }
    setSubmitting(true)
    setError(null)
    setFieldErrors({})
    try {
      const result = await joinWaitlist({
        fullName: fullName.trim(), email: email.trim(), gamerTag: gamerTag.trim() || undefined,
        userType, primaryGame: userType === 'Gamer' ? primaryGame.trim() || undefined : undefined,
        companyName: userType === 'Brand' ? companyName.trim() : undefined, interests,
        ...attribution(),
      })
      setOwnCode(result.referralCode ?? null)
      setSuccessMessage(result.message || '')
    } catch (failure) {
      if (failure instanceof WaitlistApiError) {
        setFieldErrors(failure.fieldErrors)
        setError(Object.keys(failure.fieldErrors).length ? 'Please check the highlighted details.' : failure.message)
      } else setError(failure instanceof Error ? failure.message : 'We could not confirm your signup. Please try again.')
    } finally { setSubmitting(false) }
  }

  const success = successMessage !== null

  return (
    <AnimatePresence>
      {isModalOpen && <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeModal}
          className="fixed inset-0 z-50 bg-video/90" />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }} className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="auth-heading" aria-describedby="auth-description" tabIndex={-1}
            className="pointer-events-auto relative max-h-[100dvh] w-full max-w-[480px] overflow-y-auto overscroll-contain border border-line bg-graphite p-6 pb-[calc(24px+env(safe-area-inset-bottom))] font-inter text-chalk outline-none sm:max-h-[calc(100dvh-2rem)] sm:p-8">
            <button type="button" onClick={closeModal} aria-label="Close" className="ink-focus absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-muted hover:text-chalk">
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>

            {success ? (
              <div className="flex flex-col gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-ink bg-money text-money-ink">
                  <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>
                </div>
                <h2 id="auth-heading" className="ink-display text-[44px]">{brand.waitlist.successTitle}</h2>
                <div role="status" id="auth-description" className="text-[15px] leading-relaxed text-chalk-muted">{successMessage}</div>
                <p className="flex flex-col items-start gap-2 border border-yellow/60 bg-yellow-tint px-3.5 py-3 text-sm leading-normal text-chalk"><FoundingBadge />{brand.founding.waitlistNote}</p>
                {ownCode && (
                  <div className="mt-1 flex flex-col gap-2">
                    <h3 className="ink-display text-[26px]">{brand.referral.title}</h3>
                    <p className="text-sm text-chalk-muted">{brand.referral.body}</p>
                    <ShareLink code={ownCode} />
                  </div>
                )}
                <button type="button" onClick={closeModal} className="ink-focus mt-2 min-h-12 rounded-ink border-2 border-chalk text-sm font-bold uppercase tracking-[0.04em] hover:bg-chalk/10">Done</button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <Image src="/brand/k-mark.png" alt="" width={33} height={26} />
                  <span className="ink-display text-[22px] tracking-[0.06em]">{brand.name}</span>
                </div>
                <h2 id="auth-heading" className="ink-display mt-5 text-[44px]">{modalView === 'register' ? brand.waitlist.title : brand.waitlist.loginTitle}</h2>
                <p id="auth-description" className="mb-6 mt-2 text-[15px] leading-relaxed text-chalk-muted">{modalView === 'register' ? brand.waitlist.subtitle : brand.waitlist.accountsLater}</p>

                <form onSubmit={handleRegister} className="min-w-0" noValidate={modalView !== 'register'}>
                  {modalView === 'register' ? (
                    <div className="mb-5 flex min-w-0 flex-col gap-3.5">
                      <WaitlistField name="email" label="Email address" type="email" required maxLength={255} autoComplete="email" placeholder="you@email.com" value={email} error={fieldErrors.email} onChange={e => { setEmail(e.target.value); clearField('email') }} />
                      <fieldset disabled={submitting} className="flex flex-col gap-1.5">
                        <legend className="mb-1.5 text-[13px] font-bold">{brand.waitlist.iAmA}</legend>
                        <div className="grid grid-cols-3 gap-2">
                          {userTypes.map(type => (
                            <label key={type} className={cn('flex min-h-12 cursor-pointer items-center justify-center rounded-ink text-sm focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-yellow',
                              userType === type ? 'bg-chalk font-bold text-ink' : 'border border-line font-semibold text-chalk hover:border-line-strong')}>
                              <input type="radio" name="userType" value={type} checked={userType === type} onChange={() => { setUserType(type); setFieldErrors({}); setError(null) }} className="sr-only" />
                              {type}
                            </label>
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-muted">{brand.userTypes[userType].description}</p>
                        {fieldErrors.userType && <p className="text-[13px] font-semibold text-error">{fieldErrors.userType}</p>}
                      </fieldset>
                      <WaitlistField name="fullName" label="Full name" required maxLength={100} autoComplete="name" value={fullName} error={fieldErrors.fullName} onChange={e => { setFullName(e.target.value); clearField('fullName') }} />
                      <WaitlistField name="gamerTag" label="Gamer tag (optional)" maxLength={50} autoComplete="nickname" value={gamerTag} error={fieldErrors.gamerTag} onChange={e => { setGamerTag(e.target.value); clearField('gamerTag') }} />
                      {userType === 'Gamer' && <WaitlistField name="primaryGame" label="Main game (optional)" placeholder="e.g. COD Mobile, Free Fire, EA FC" maxLength={100} value={primaryGame} error={fieldErrors.primaryGame} onChange={e => { setPrimaryGame(e.target.value); clearField('primaryGame') }} />}
                      {userType === 'Brand' && <WaitlistField name="companyName" label="Company name" required maxLength={150} autoComplete="organization" value={companyName} error={fieldErrors.companyName}
                        onInvalid={() => setFieldErrors(previous => ({ ...previous, companyName: 'Company name is required for brands' }))}
                        onChange={e => { setCompanyName(e.target.value); clearField('companyName') }} />}
                      <fieldset disabled={submitting}>
                        <legend className="text-[13px] font-bold">{brand.interestsLabel}</legend>
                        <p id="interests-helper" className="mb-2 mt-1 text-xs text-muted">{brand.interestsHelper}</p>
                        <div className="flex flex-wrap gap-2" aria-describedby="interests-helper">
                          {brand.interests.map(interest => (
                            <label key={interest} className={cn('flex min-h-11 cursor-pointer items-center gap-2 rounded-ink border px-3.5 text-[13px] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-yellow',
                              interests.includes(interest) ? 'border-yellow bg-yellow-tint font-bold text-yellow' : 'border-line font-semibold')}>
                              <input type="checkbox" name="interests" value={interest} checked={interests.includes(interest)} className="sr-only"
                                onChange={() => { setInterests(previous => previous.includes(interest) ? previous.filter(value => value !== interest) : previous.length < 3 ? [...previous, interest] : previous); clearField('interests') }} />
                              {interest}
                            </label>
                          ))}
                        </div>
                        {fieldErrors.interests && <p className="mt-1 text-[13px] font-semibold text-error">{fieldErrors.interests}</p>}
                      </fieldset>
                    </div>
                  ) : (
                    <div className="mb-5">
                      <Link href="/login" onClick={closeModal} className="ink-focus flex min-h-12 items-center justify-center rounded-ink border-2 border-chalk text-sm font-bold uppercase tracking-[0.04em]">{brand.waitlist.goToLogin}</Link>
                    </div>
                  )}
                  {error && <p role="alert" className="mb-4 whitespace-pre-line break-words text-[13px] font-semibold text-error">{error}</p>}
                  {modalView === 'register' && (
                    <button type="submit" disabled={submitting} className="ink-focus mb-3 min-h-14 w-full rounded-ink bg-yellow text-base font-extrabold uppercase tracking-[0.04em] text-ink transition-[filter] hover:brightness-110 disabled:opacity-60">
                      {submitting ? 'Joining…' : 'Join the waitlist'}
                    </button>
                  )}
                  {modalView === 'register' && (
                    <p data-waitlist-privacy className="mb-3 text-xs text-muted">
                      {brand.legal.waitlistPrivacy[0]}
                      <Link href="/privacy" onClick={closeModal} className="ink-focus font-bold text-yellow underline">{brand.legal.waitlistPrivacy[1]}</Link>
                    </p>
                  )}
                </form>
                <p className="text-xs text-muted">
                  {modalView === 'register' ? brand.waitlist.privacyNote : brand.waitlist.notYet}{' '}
                  <button type="button" onClick={toggleView} className="ink-focus min-h-11 px-1 font-bold text-yellow">{modalView === 'register' ? 'Log in' : 'Join the waitlist'}</button>
                </p>
              </>
            )}
          </div>
        </motion.div>
      </>}
    </AnimatePresence>
  )
}
