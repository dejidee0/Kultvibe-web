'use client'

import { useState } from 'react'
import Input from '@/components/ui/Input'
import { toast } from '@/components/ui/Toast'
import { FormError } from '@/components/auth/AuthFrame'
import { authApi, setSession } from '@/lib/api/client'

// Prompt 5 (A5): change the password (signs out every device, this one included) and sign out
// of every device. Both end every session on the API at once, not when tokens expire.

const btn = 'ink-focus min-h-12 rounded-ink px-5 text-sm font-bold uppercase disabled:opacity-60'

function leave() {
  setSession(null)
  window.location.href = '/login'
}

export function ChangePasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  return (
    <form className="flex flex-col gap-3" onSubmit={async e => {
      e.preventDefault()
      setBusy(true); setError(null)
      try {
        await authApi.changePassword(current, next)
        toast({ title: 'Password changed. Sign in again with the new one.' })
        leave()
      } catch (err) { setError(err instanceof Error ? err.message : 'We could not change the password.'); setBusy(false) }
    }}>
      <Input label="Current password" type="password" autoComplete="current-password" value={current} onChange={e => setCurrent(e.target.value)} required />
      <Input label="New password" type="password" autoComplete="new-password" value={next} onChange={e => setNext(e.target.value)} required minLength={8} />
      <FormError message={error} />
      <p className="text-xs text-muted">Changing it signs you out on every device, this one included.</p>
      <button type="submit" disabled={busy} className={`${btn} w-fit bg-yellow text-ink`}>Change password</button>
    </form>
  )
}

export function SignOutEverywhere() {
  const [busy, setBusy] = useState(false)
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-chalk-muted">Lost a phone or used a shared computer? This signs you out everywhere at once, this device included.</p>
      <button type="button" disabled={busy} className={`${btn} w-fit border-2 border-chalk`} onClick={async () => {
        if (!window.confirm('Sign out of every device now?')) return
        setBusy(true)
        try { await authApi.signOutEverywhere(); leave() }
        catch (err) { toast({ title: err instanceof Error ? err.message : 'That did not work. Try again.', variant: 'error' }); setBusy(false) }
      }}>Sign out all devices</button>
    </div>
  )
}
