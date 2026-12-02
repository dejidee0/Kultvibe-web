'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { AuthFrame, FormError, SubmitButton } from '@/components/auth/AuthFrame'
import Input from '@/components/ui/Input'
import { authApi } from '@/lib/api/client'

// Reference: AuthForgot. Same message whether or not the email has an account.

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState(useSearchParams().get('email') ?? '')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const result = await authApi.forgotPassword(email.trim())
      setSent(result?.message ?? 'If that email has a KultVibe account, we sent a reset code to it.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally { setBusy(false) }
  }

  return (
    <AuthFrame title="Reset password" subtitle="Enter your account email and we'll send a reset code." back="/login">
      {sent ? (
        <div className="flex flex-col gap-4">
          <p role="status" className="text-[15px] text-chalk-muted">{sent}</p>
          <Link href={`/reset-password?email=${encodeURIComponent(email.trim())}`} className="ink-focus flex min-h-14 items-center justify-center rounded-ink bg-yellow text-base font-extrabold uppercase tracking-[0.04em] text-ink">Enter reset code</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Input label="Email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" />
          <FormError message={error} />
          <SubmitButton busy={busy}>Send reset code</SubmitButton>
        </form>
      )}
      <p className="text-xs leading-normal text-muted">For your security we show this same message whether or not the email has an account.</p>
    </AuthFrame>
  )
}
