'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AuthFrame, FormError, SubmitButton } from '@/components/auth/AuthFrame'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { FoundingBadge } from '@/components/site/Player'
import { safeReturnTo } from '@/lib/auth/flags'
import { useMe, useSession, useUpdateProfile } from '@/lib/auth/session'
import { brand, type UserType } from '@/lib/brand'
import { cn } from '@/lib/cn'

// Reference: OnbType (step 1), OnbProfile (step 2), OnbReady (step 3).

const types: { value: UserType; title: string; body: string }[] = [
  { value: 'Gamer', title: 'Gamer', body: 'Enter tournaments, climb ranks, watch and gift.' },
  { value: 'Creator', title: 'Creator', body: 'Stream, get gifted and take brand deals.' },
  { value: 'Brand', title: 'Brand', body: 'Sponsor tournaments and book creators. Needs verification.' },
]
const gameOptions = brand.games

export default function OnboardingForm() {
  const router = useRouter()
  const returnTo = safeReturnTo(useSearchParams().get('returnTo'))
  const { status } = useSession()
  const { data: me } = useMe()
  const update = useUpdateProfile()
  const [step, setStep] = useState<number | 'founding'>(1)
  const [userType, setUserType] = useState<UserType>('Gamer')
  const [handle, setHandle] = useState('')
  const [company, setCompany] = useState('')
  const [games, setGames] = useState<string[]>([])
  const [city, setCity] = useState('')
  const [error, setError] = useState<string | null>(null)
  const founding = !!me?.isFoundingMember

  useEffect(() => {
    if (status === 'signed-out') router.replace(`/login?returnTo=${encodeURIComponent('/onboarding')}`)
  }, [status, router])

  useEffect(() => {
    if (!me) return
    if (me.userType) setUserType(me.userType as UserType)
    if (me.handle) setHandle(me.handle)
    if (me.city) setCity(me.city)
    if (me.games?.length) setGames(me.games)
    if (me.companyName) setCompany(me.companyName)
  }, [me])

  async function save(next: number, complete = false) {
    setError(null)
    try {
      await update.mutateAsync(step === 1
        ? { userType }
        : { handle: handle.trim(), games, city: city || undefined, mainGame: games[0], companyName: userType === 'Brand' ? company.trim() : undefined, completeOnboarding: complete })
      if (complete) router.replace(returnTo)
      else setStep(next === 3 && founding ? 'founding' : next)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'We could not save that. Try again.')
    }
  }

  const total = founding ? 4 : 3
  const stepNumber = step === 'founding' ? 3 : step === 3 && founding ? 4 : step
  const stepLabel = <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Step {stepNumber} of {total}</div>

  if (step === 'founding') {
    return (
      <AuthFrame title={brand.founding.welcomeTitle(me?.foundingNumber)} subtitle={brand.founding.welcomeBody}>
        {stepLabel}
        <div className="flex flex-col items-center gap-4 border border-yellow bg-yellow-tint px-5 py-8 text-center">
          <svg aria-hidden width="56" height="56" viewBox="0 0 24 24" fill="#FFD800"><path d="M12 2l3 6.5 7 .9-5.1 4.8 1.3 7L12 17.8 5.8 21.2l1.3-7L2 9.4l7-.9z" /></svg>
          <div className="ink-display text-[40px] leading-none">{handle || 'Player'}</div>
          <FoundingBadge number={me?.foundingNumber} />
        </div>
        <button type="button" onClick={() => setStep(3)} className="ink-focus min-h-14 w-full rounded-ink bg-yellow text-base font-extrabold uppercase tracking-[0.04em] text-ink">Continue</button>
      </AuthFrame>
    )
  }

  if (step === 1) {
    return (
      <AuthFrame title="How will you use KultVibe?" subtitle="You can add creator features later.">
        {stepLabel}
        <form onSubmit={e => { e.preventDefault(); void save(2) }} className="flex flex-col gap-3">
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">Account type</legend>
            {types.map(t => (
              <label key={t.value} className={cn('flex min-h-[72px] cursor-pointer flex-col justify-center gap-1 rounded-ink border-2 px-4 py-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-yellow',
                userType === t.value ? 'border-yellow bg-yellow-tint' : 'border-line bg-graphite')}>
                <input type="radio" name="type" value={t.value} checked={userType === t.value} onChange={() => setUserType(t.value)} className="sr-only" />
                <span className="ink-display text-2xl">{t.title}</span>
                <span className="text-sm text-chalk-muted">{t.body}</span>
              </label>
            ))}
          </fieldset>
          <FormError message={error} />
          <SubmitButton busy={update.isPending}>Continue</SubmitButton>
        </form>
      </AuthFrame>
    )
  }

  if (step === 2) {
    return (
      <AuthFrame title="Set up your profile" subtitle="Your handle is your name on brackets, chat and leaderboards.">
        {stepLabel}
        <form onSubmit={e => { e.preventDefault(); void save(3, false) }} className="flex flex-col gap-4">
          <Input label={userType === 'Gamer' ? 'Gamer handle' : 'Handle'} value={handle} onChange={e => setHandle(e.target.value)} required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" hint="3 to 20 letters, numbers or underscores" autoComplete="username" />
          {userType === 'Brand' && <Input label="Company name" value={company} onChange={e => setCompany(e.target.value)} required maxLength={150} autoComplete="organization" />}
          {userType !== 'Brand' && (
            <fieldset>
              <legend className="mb-2 text-[13px] font-semibold">Games you play</legend>
              <div className="flex flex-wrap gap-2">
                {gameOptions.map(g => {
                  const on = games.includes(g)
                  return <button key={g} type="button" aria-pressed={on} onClick={() => setGames(v => on ? v.filter(x => x !== g) : [...v, g])}
                    className={cn('ink-focus min-h-touch rounded-ink px-3.5 text-[13px]', on ? 'bg-chalk font-bold text-ink' : 'border border-line font-semibold')}>{g}</button>
                })}
              </div>
            </fieldset>
          )}
          <Select label="City" value={city} onChange={e => setCity(e.target.value)} placeholder="Choose your city" options={brand.cities.map(c => ({ value: c, label: c }))} hint="Your wins count for your city on the rivalry board." />
          <FormError message={error} />
          <SubmitButton busy={update.isPending}>Continue</SubmitButton>
          <button type="button" onClick={() => setStep(1)} className="ink-focus min-h-touch text-sm font-semibold text-muted">Back</button>
        </form>
      </AuthFrame>
    )
  }

  return (
    <AuthFrame title={`You're in, ${handle || 'player'}`} subtitle="You start at Gravel, 1,000 ELO. Win ranked matches to climb.">
      {stepLabel}
      <div className="text-xs font-bold uppercase tracking-[0.14em]">Start here</div>
      <ul className="flex flex-col gap-2">
        {[['/compete', 'Join your first tournament', 'Free and paid events open'], ['/creators', 'Follow creators', 'Get notified when they go live'], ['/leaderboards', 'See the leaderboards', 'Where you will climb from Gravel']].map(([href, title, body]) => (
          <li key={href}><Link href={href} className="ink-focus flex min-h-16 flex-col justify-center border border-line bg-graphite px-4 py-3"><span className="font-bold">{title}</span><span className="text-sm text-muted">{body}</span></Link></li>
        ))}
      </ul>
      <FormError message={error} />
      <button type="button" onClick={() => void save(3, true)} disabled={update.isPending}
        className="ink-focus min-h-14 w-full rounded-ink bg-yellow text-base font-extrabold uppercase tracking-[0.04em] text-ink disabled:opacity-60">
        {update.isPending ? 'Please wait…' : 'Go to dashboard'}
      </button>
      <p className="text-xs text-faint">{brand.name} · {brand.location}</p>
    </AuthFrame>
  )
}
