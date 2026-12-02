'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { AuthFrame, FormError, SubmitButton } from '@/components/auth/AuthFrame'
import OAuthButtons from '@/components/auth/OAuthButtons'
import Input from '@/components/ui/Input'
import { ApiError, authApi } from '@/lib/api/client'
import { safeReturnTo } from '@/lib/auth/flags'
import { useSession } from '@/lib/auth/session'

// Reference: AuthLogin / AuthDesktop. Also completes Google/Discord sign-in: the API
// redirects here with a one-time ?oauth_code that is exchanged by POST.

export default function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const { signIn } = useSession()
  const returnTo = safeReturnTo(params.get('returnTo'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(params.get('oauth_error') ? 'That sign-in did not work. Try again or use your email.' : null)
  const exchanged = useRef(false)

  const finish = (session: Awaited<ReturnType<typeof authApi.login>>) => {
    signIn(session)
    router.replace(session.user?.onboarded ? returnTo : `/onboarding?returnTo=${encodeURIComponent(returnTo)}`)
  }

  useEffect(() => {
    const code = params.get('oauth_code')
    if (!code || exchanged.current) return
    exchanged.current = true
    setBusy(true)
    authApi.oauthExchange(code).then(finish).catch(() => { setError('That sign-in link expired. Please try again.'); setBusy(false) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      finish(await authApi.login(email.trim(), password))
    } catch (e) {
      if (e instanceof ApiError && e.emailNotVerified) {
        router.push(`/verify?email=${encodeURIComponent(email.trim())}&returnTo=${encodeURIComponent(returnTo)}`)
        return
      }
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  return (
    <AuthFrame title="Welcome back" subtitle="Log in to your KultVibe account." back="/">
      {params.get('reset') && <p role="status" className="text-sm font-semibold text-money">Password updated. Log in with your new password.</p>}
      <OAuthButtons returnTo={returnTo} />
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" />
        <Input label="Password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
        <Link href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ''}`} className="ink-focus -mt-1 flex min-h-touch w-fit items-center text-sm font-bold text-yellow">Forgot password?</Link>
        <FormError message={error} />
        <SubmitButton busy={busy}>Log in</SubmitButton>
      </form>
      <p className="text-sm">New here? <Link href={`/register?returnTo=${encodeURIComponent(returnTo)}`} className="ink-focus font-bold text-yellow">Create an account</Link></p>
    </AuthFrame>
  )
}
