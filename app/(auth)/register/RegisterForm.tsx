'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { AuthFrame, FormError, SubmitButton } from '@/components/auth/AuthFrame'
import OAuthButtons from '@/components/auth/OAuthButtons'
import Checkbox from '@/components/ui/Checkbox'
import Input from '@/components/ui/Input'
import { WaitlistButton } from '@/components/site/GetInEarly'
import { ApiError, authApi } from '@/lib/api/client'
import { safeReturnTo } from '@/lib/auth/flags'
import { useAccountsMode } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { attribution } from '@/lib/referral'

// Reference: AuthRegister / AuthDesktop. Email + password only; handle and account type
// are set during onboarding. Minimum length 8, no other rules (TDD section 9).
// Consent (Prompt 4): a required 18+ / Terms / Privacy box and a separate, unticked marketing box.
// In Preview mode only invited emails get in; everyone else is pointed at the waitlist.

export default function RegisterForm() {
  const router = useRouter()
  const returnTo = safeReturnTo(useSearchParams().get('returnTo'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; terms?: string }>({})
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [notInvited, setNotInvited] = useState(false)
  const { mode } = useAccountsMode()

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const local: typeof fieldErrors = {}
    if (password.length < 8) local.password = 'Password must be at least 8 characters'
    if (!email.includes('@')) local.email = 'Please enter a valid email address'
    if (!acceptTerms) local.terms = brand.legal.consentRequired
    setFieldErrors(local)
    if (Object.keys(local).length) return
    setBusy(true)
    setError(null)
    setNotInvited(false)
    try {
      await authApi.register({ email: email.trim(), password, acceptTerms, marketingConsent: marketing, ...attribution() })
      router.push(`/verify?email=${encodeURIComponent(email.trim())}&returnTo=${encodeURIComponent(returnTo)}`)
    } catch (e) {
      // Preview: an email that is not invited gets the same 404 as "accounts closed".
      if (e instanceof ApiError && e.status === 404) { setNotInvited(true); setBusy(false); return }
      if (e instanceof ApiError && e.errors.length) {
        setFieldErrors({ email: e.errors.find(m => /email/i.test(m)), password: e.errors.find(m => /password/i.test(m)), terms: e.errors.find(m => /terms/i.test(m)) })
      }
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  return (
    <AuthFrame title="Create your account" subtitle="Compete, stream and earn. Free to join." back="/">
      {mode === 'Preview' && (
        <p className="rounded-ink border border-yellow/40 bg-yellow/10 px-4 py-3 text-sm">
          {brand.preview.registerNote} <WaitlistButton variant="link">{brand.preview.registerNoteCta}</WaitlistButton>
        </p>
      )}
      <OAuthButtons returnTo={returnTo} />
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" error={fieldErrors.email} />
        <Input label="Password" type="password" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" hint="At least 8 characters. A long passphrase works well." error={fieldErrors.password} />
        <Checkbox checked={acceptTerms} onChange={e => setAcceptTerms(e.target.checked)} required error={fieldErrors.terms}
          label={<>{brand.legal.consentLabel[0]}<Link href="/terms" target="_blank" className="ink-focus font-bold text-yellow underline">{brand.legal.consentLabel[1]}</Link>{brand.legal.consentLabel[2]}<Link href="/privacy" target="_blank" className="ink-focus font-bold text-yellow underline">{brand.legal.consentLabel[3]}</Link></>} />
        <Checkbox checked={marketing} onChange={e => setMarketing(e.target.checked)} label={brand.legal.marketingLabel} />
        {notInvited ? (
          <div role="alert" className="flex flex-col gap-3 rounded-ink border border-line bg-graphite p-4 text-sm">
            <p>{brand.preview.notOnList}</p>
            <WaitlistButton>{brand.cta.joinWaitlist}</WaitlistButton>
          </div>
        ) : <FormError message={error} />}
        <SubmitButton busy={busy}>Create account</SubmitButton>
      </form>
      <p className="text-sm">Have an account? <Link href={`/login?returnTo=${encodeURIComponent(returnTo)}`} className="ink-focus font-bold text-yellow">Log in</Link></p>
    </AuthFrame>
  )
}
