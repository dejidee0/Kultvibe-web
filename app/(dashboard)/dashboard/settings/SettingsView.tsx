'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import Tabs from '@/components/ui/Tabs'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { toast } from '@/components/ui/Toast'
import { AccountGate, DashTitle, Panel } from '@/components/dashboard/DashKit'
import { FoundingBadge, PlayerAvatar } from '@/components/site/Player'
import { FormError } from '@/components/auth/AuthFrame'
import { api, ApiError } from '@/lib/api/client'
import { phoneVerificationEnabled } from '@/lib/auth/flags'
import { useMe, useSession, useUpdateProfile } from '@/lib/auth/session'
import { brand } from '@/lib/brand'

// C7 Settings: profile edit (handle, avatar, bio, city, region, main game), security
// (email, password, phone when enabled), and your data (export, delete).

const btn = 'ink-focus min-h-12 rounded-ink px-5 text-sm font-bold uppercase disabled:opacity-60'
const options = (values: readonly string[]) => values.map(v => ({ value: v, label: v }))

function AvatarField() {
  const { data: me } = useMe()
  const client = useQueryClient()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const refresh = () => client.invalidateQueries({ queryKey: ['me'] })

  async function upload(file: File) {
    setBusy(true)
    try {
      const sig = await api.avatarSignature()
      const formats = (sig.allowedFormats ?? 'jpg,jpeg,png,webp').split(',')
      const ext = file.type.split('/')[1]?.replace('jpeg', 'jpg') ?? ''
      if (!formats.includes(ext) && !(ext === 'jpg' && formats.includes('jpeg'))) throw new Error('Use a JPG, PNG or WebP image.')
      if (file.size > sig.maxBytes) throw new Error(`That image is too big. The limit is ${Math.round(sig.maxBytes / 1024 / 1024)} MB.`)
      const form = new FormData()
      form.set('file', file)
      form.set('api_key', sig.apiKey ?? '')
      form.set('timestamp', String(sig.timestamp))
      form.set('signature', sig.signature ?? '')
      form.set('folder', sig.folder ?? '')
      form.set('public_id', sig.publicId ?? '')
      form.set('allowed_formats', sig.allowedFormats ?? '')
      const uploaded = await fetch(sig.uploadUrl ?? '', { method: 'POST', body: form })
      if (!uploaded.ok) throw new Error('The upload did not go through. Try another image.')
      const result = await uploaded.json() as { public_id?: string }
      await api.confirmAvatar(result.public_id ?? `${sig.folder}/${sig.publicId}`)
      await refresh()
      toast({ title: 'Profile photo updated' })
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'The upload did not go through.', variant: 'error' })
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  async function remove() {
    setBusy(true)
    try { await api.removeAvatar(); await refresh(); toast({ title: 'Profile photo removed', variant: 'info' }) }
    catch (e) { toast({ title: e instanceof Error ? e.message : 'That did not save.', variant: 'error' }) }
    finally { setBusy(false) }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <PlayerAvatar player={{ handle: me?.handle ?? me?.email ?? '?', avatarUrl: me?.avatarUrl ?? null }} size={72} />
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="avatar-file" onChange={e => { const f = e.target.files?.[0]; if (f) void upload(f) }} />
        <label htmlFor="avatar-file" className={`${btn} flex cursor-pointer items-center border border-line ${busy ? 'pointer-events-none opacity-60' : ''}`}>{busy ? 'Uploading…' : me?.avatarUrl ? 'Change photo' : 'Add photo'}</label>
        {me?.avatarUrl && <button type="button" disabled={busy} onClick={() => void remove()} className={`${btn} border border-line`}>Remove</button>}
      </div>
      <p className="w-full text-xs text-muted">JPG, PNG or WebP. Shown on your profile, leaderboards and brackets.</p>
    </div>
  )
}

function ProfileForm() {
  const { data: me } = useMe()
  const update = useUpdateProfile()
  const [form, setForm] = useState({ handle: '', bio: '', city: '', region: '', mainGame: '' })
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (me) setForm({ handle: me.handle ?? '', bio: me.bio ?? '', city: me.city ?? '', region: me.region ?? '', mainGame: me.mainGame ?? '' })
  }, [me])
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value }))

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      await update.mutateAsync({ handle: form.handle.trim(), bio: form.bio.trim(), city: form.city || undefined, region: form.region || undefined, mainGame: form.mainGame || undefined })
      toast({ title: 'Profile saved' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not save that. Try again.')
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <AvatarField />
      <Input label="Handle" value={form.handle} onChange={set('handle')} required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" hint="3 to 20 letters, numbers or underscores" autoComplete="username" />
      <div className="flex flex-col gap-2 font-inter">
        <label htmlFor="bio" className="text-[13px] font-semibold">Bio</label>
        <textarea id="bio" value={form.bio} onChange={set('bio')} maxLength={280} rows={3} className="rounded-ink border-2 border-line bg-ink px-3.5 py-3 text-base text-chalk focus:border-yellow focus:outline-none" />
        <p className="tabular text-xs text-muted">{form.bio.length} / 280</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="City" value={form.city} onChange={set('city')} placeholder="Choose a city" options={options(brand.cities)} />
        <Select label="Region" value={form.region} onChange={set('region')} placeholder="Choose a region" options={options(brand.regions)} />
      </div>
      <Select label="Main game" value={form.mainGame} onChange={set('mainGame')} placeholder="Choose a game" options={options(brand.games)} />
      <FormError message={error} />
      <button type="submit" disabled={update.isPending} className={`${btn} bg-yellow text-ink`}>{update.isPending ? 'Saving…' : 'Save profile'}</button>
      {me?.handle && <Link href={`/players/${encodeURIComponent(me.handle)}`} className="ink-focus flex min-h-touch w-fit items-center text-sm font-bold text-yellow">View your public profile</Link>}
    </form>
  )
}

function PhoneSection() {
  const { data: me } = useMe()
  const client = useQueryClient()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (me?.phoneVerified) return <p className="text-sm text-chalk-muted">{me.phoneMasked} <span className="text-yellow">· Verified</span></p>

  async function run(step: () => Promise<unknown>, after: () => void) {
    setBusy(true); setError(null)
    try { await step(); after() } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.') } finally { setBusy(false) }
  }
  return sent ? (
    <form className="flex flex-col gap-3" onSubmit={e => { e.preventDefault(); void run(() => api.confirmPhone(code.trim()), () => { void client.invalidateQueries({ queryKey: ['me'] }); toast({ title: 'Phone verified' }) }) }}>
      <Input label="6-digit code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value)} maxLength={6} required />
      <FormError message={error} />
      <button type="submit" disabled={busy} className={`${btn} bg-yellow text-ink`}>{busy ? 'Checking…' : 'Verify phone'}</button>
      <button type="button" onClick={() => setSent(false)} className="ink-focus min-h-touch text-sm font-semibold text-muted">Use another number</button>
    </form>
  ) : (
    <form className="flex flex-col gap-3" onSubmit={e => { e.preventDefault(); void run(() => api.startPhone(phone.trim()), () => setSent(true)) }}>
      <Input label="Phone number" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 123 4567" value={phone} onChange={e => setPhone(e.target.value)} required hint="Nigerian numbers only. We text you a code." />
      <FormError message={error} />
      <button type="submit" disabled={busy} className={`${btn} bg-yellow text-ink`}>{busy ? 'Sending…' : 'Send code'}</button>
    </form>
  )
}

function DataSection() {
  const { data: me } = useMe()
  const { signOut } = useSession()
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const word = me?.handle ?? 'DELETE'

  async function exportData() {
    setBusy(true)
    try {
      const data = await api.exportData()
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url; a.download = 'kultvibe-data.json'; a.click()
      URL.revokeObjectURL(url)
    } catch (e) { toast({ title: e instanceof Error ? e.message : 'Export failed.', variant: 'error' }) }
    finally { setBusy(false) }
  }

  async function deleteAccount() {
    setBusy(true)
    try {
      await api.deleteAccount()
      await signOut()
      window.location.href = '/'
    } catch (e) { toast({ title: e instanceof ApiError ? e.message : 'We could not delete the account.', variant: 'error' }); setBusy(false) }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">Download your data</h3>
        <p className="text-sm text-chalk-muted">Your profile, ratings, matches, tournaments, notifications and referrals as a JSON file.</p>
        <button type="button" disabled={busy} onClick={() => void exportData()} className={`${btn} w-fit border border-line`}>Download</button>
      </div>
      <div className="flex flex-col gap-2 border border-live/60 p-4">
        <h3 className="font-bold">Delete your account</h3>
        <p className="text-sm text-chalk-muted">Your email, name, photo, bio and phone are erased and you are signed out everywhere. Match results stay on brackets as a deleted player. This cannot be undone.</p>
        <Input label={`Type ${word} to confirm`} value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="off" />
        <button type="button" disabled={busy || confirm.trim() !== word} onClick={() => void deleteAccount()} className={`${btn} w-fit border-2 border-live text-live`}>Delete account</button>
      </div>
    </div>
  )
}

function Settings() {
  const { signOut } = useSession()
  const { data: me } = useMe()
  const [tab, setTab] = useState('profile')
  const row = (label: string, value: React.ReactNode, action?: React.ReactNode) => (
    <li className="flex min-h-14 items-center justify-between gap-3 border-b border-line last:border-b-0">
      <div className="min-w-0"><div className="text-sm font-bold">{label}</div><div className="truncate text-xs text-muted">{value}</div></div>{action}
    </li>
  )
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">Settings</DashTitle>
      {me?.isFoundingMember && <div className="mb-4"><FoundingBadge number={me.foundingNumber} /></div>}
      <Tabs label="Settings" value={tab} onChange={setTab} tabs={[
        { value: 'profile', label: 'Profile', content: <ProfileForm /> },
        { value: 'security', label: 'Security', content: (
          <div className="flex flex-col gap-4">
            <ul>
              {row('Email', <>{me?.email} {me?.emailVerified && <span className="text-yellow">· Verified</span>}</>)}
              {row('Password', 'Change it with a reset code', <Link href="/forgot-password" className="ink-focus flex min-h-touch items-center text-sm font-bold text-yellow">Change</Link>)}
              {row('Account type', me?.userType ?? '—')}
            </ul>
            {phoneVerificationEnabled() && <Panel title="Phone">{<PhoneSection />}</Panel>}
          </div>
        ) },
        { value: 'data', label: 'Your data', content: <DataSection /> },
      ]} />
      <div className="mt-6">
        <button type="button" onClick={() => void signOut().then(() => { window.location.href = '/login' })} className="ink-focus min-h-12 w-full rounded-ink border-2 border-chalk text-sm font-bold uppercase">Sign out</button>
      </div>
    </div>
  )
}

export default function SettingsView() {
  return <AccountGate title="Settings"><Settings /></AccountGate>
}
