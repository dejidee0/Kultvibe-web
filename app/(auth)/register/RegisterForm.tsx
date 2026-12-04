'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { AuthFrame, FormError, SubmitButton } from '@/components/auth/AuthFrame'
import OAuthButtons from '@/components/auth/OAuthButtons'
import Input from '@/components/ui/Input'
import { ApiError, authApi } from '@/lib/api/client'
import { safeReturnTo } from '@/lib/auth/flags'
import { attribution } from '@/lib/referral'

// Reference: AuthRegister / AuthDesktop. Email + password only; handle and account type
// are set during onboarding. Minimum length 8, no other rules (TDD section 9).

export default function RegisterForm() {
  const router = useRouter()
  const returnTo = safeReturnTo(useSearchParams().get('returnTo'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const local: typeof fieldErrors = {}
    if (password.length < 8) local.password = 'Password must be at least 8 characters'
    if (!email.includes('@')) local.email = 'Please enter a valid email address'
    setFieldErrors(local)
    if (Object.keys(local).length) return
    setBusy(true)
    setError(null)
    try {
      await authApi.register({ email: email.trim(), password, ...attribution() })
      router.push(`/verify?email=${encodeURIComponent(email.trim())}&returnTo=${encodeURIComponent(returnTo)}`)
    } catch (e) {
      if (e instanceof ApiError && e.errors.length) {
        setFieldErrors({ email: e.errors.find(m => /email/i.test(m)), password: e.errors.find(m => /password/i.test(m)) })
      }
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  return (
    <AuthFrame title="Create your account" subtitle="Compete, stream and earn. Free to join." back="/">
      <OAuthButtons returnTo={returnTo} />
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" error={fieldErrors.email} />
        <Input label="Password" type="password" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" hint="At least 8 characters. A long passphrase works well." error={fieldErrors.password} />
        <FormError message={error} />
        <SubmitButton busy={busy}>Create account</SubmitButton>
      </form>
      <p className="text-xs text-muted">By continuing you accept the KultVibe terms and privacy policy.</p>
      <p className="text-sm">Have an account? <Link href={`/login?returnTo=${encodeURIComponent(returnTo)}`} className="ink-focus font-bold text-yellow">Log in</Link></p>
    </AuthFrame>
  )
}
