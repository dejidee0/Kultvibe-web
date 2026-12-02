'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AuthFrame, FormError, SubmitButton } from '@/components/auth/AuthFrame'
import OtpInput from '@/components/ui/OtpInput'
import { authApi } from '@/lib/api/client'
import { safeReturnTo } from '@/lib/auth/flags'
import { useSession } from '@/lib/auth/session'

// Reference: AuthOtp. The resend countdown mirrors the API's one-code-per-minute limit.

export default function VerifyForm() {
  const router = useRouter()
  const params = useSearchParams()
  const { signIn } = useSession()
  const email = params.get('email') ?? ''
  const returnTo = safeReturnTo(params.get('returnTo'))
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [wait, setWait] = useState(60)

  useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait(w => w - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function verify(value = code) {
    if (value.length !== 6) { setError('Enter the 6-digit code'); return }
    setBusy(true)
    setError(null)
    try {
      const session = await authApi.verifyOtp(email, value)
      signIn(session)
      router.replace(session.user?.onboarded ? returnTo : `/onboarding?returnTo=${encodeURIComponent(returnTo)}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That code did not work.')
      setBusy(false)
    }
  }

  async function resend() {
    setError(null)
    try {
      const result = await authApi.resendOtp(email)
      setInfo(result?.message ?? 'We sent a new code.')
      setWait(60)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please wait a minute and try again.')
    }
  }

  return (
    <AuthFrame title="Check your email" back="/register"
      subtitle={<>We sent a 6-digit code to <b className="text-chalk">{email || 'your email'}</b>. It expires in 10 minutes.</>}>
      <form onSubmit={e => { e.preventDefault(); void verify() }} className="flex flex-col gap-4">
        <OtpInput value={code} onChange={setCode} onComplete={v => void verify(v)} label="6-digit code" error={error ?? undefined} />
        {info && <p role="status" className="text-sm text-money">{info}</p>}
        <SubmitButton busy={busy}>Verify</SubmitButton>
      </form>
      {wait > 0
        ? <p className="tabular text-sm text-muted">Resend code in 0:{String(wait).padStart(2, '0')}</p>
        : <button type="button" onClick={() => void resend()} className="ink-focus min-h-touch w-fit text-sm font-bold text-yellow">Resend code</button>}
      <p className="text-sm text-muted">Wrong email? <Link href="/register" className="ink-focus font-bold text-yellow">Change it</Link></p>
      <FormError message={null} />
    </AuthFrame>
  )
}
