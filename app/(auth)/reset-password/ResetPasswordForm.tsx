'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { AuthFrame, FormError, SubmitButton } from '@/components/auth/AuthFrame'
import Input from '@/components/ui/Input'
import OtpInput from '@/components/ui/OtpInput'
import { authApi } from '@/lib/api/client'
import { cn } from '@/lib/cn'

// Reference: AuthReset. Saving signs the account out everywhere (the API revokes every session).

function strength(pw: string) {
  if (pw.length < 8) return { label: 'Too short', width: 20, color: 'bg-error' }
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(pw)).length
  if (pw.length >= 16 || (pw.length >= 12 && variety >= 3)) return { label: 'Strong', width: 100, color: 'bg-money' }
  if (pw.length >= 10 || variety >= 3) return { label: 'Good', width: 66, color: 'bg-yellow' }
  return { label: 'Weak', width: 40, color: 'bg-live' }
}

export default function ResetPasswordForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const s = strength(password)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (password.length < 8) { setError('Too short. Use at least 8 characters.'); return }
    if (password !== confirm) { setError('The passwords do not match.'); return }
    setBusy(true)
    setError(null)
    try {
      await authApi.resetPassword(email.trim(), code, password)
      router.replace('/login?reset=1')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That code did not work.')
      setBusy(false)
    }
  }

  return (
    <AuthFrame title="New password" subtitle="Choose a password you haven't used on KultVibe before." back="/forgot-password">
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {!params.get('email') && <Input label="Email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />}
        <OtpInput value={code} onChange={setCode} label="Reset code" />
        <Input label="New password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
        <div aria-live="polite">
          <div className="h-1.5 bg-line"><div className={cn('h-full transition-all', s.color)} style={{ width: `${s.width}%` }} /></div>
          <p className="mt-1.5 text-xs text-muted">Strength: {s.label.toLowerCase()}</p>
        </div>
        <Input label="Confirm password" type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} />
        <FormError message={error} />
        <SubmitButton busy={busy}>Save password</SubmitButton>
      </form>
      <p className="text-xs text-muted">Saving signs you out on every other device.</p>
    </AuthFrame>
  )
}
