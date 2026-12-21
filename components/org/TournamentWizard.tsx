'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Panel } from '@/components/dashboard/DashKit'
import Button from '@/components/ui/Button'
import Checkbox from '@/components/ui/Checkbox'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { toast } from '@/components/ui/Toast'
import { FormError } from '@/components/auth/AuthFrame'
import { formatLabel } from '@/components/site/Cards'
import { engineApi, type ManageTournament, type SaveOrgTournamentRequest } from '@/lib/api/client'
import { useEnabledFormats, useMe } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { formatLagos, isoToLagosInput, lagosInputToIso } from '@/lib/lagos'
import { Textarea } from './OrgViews'
import { errorText } from './OrgKit'

// G4 create tournament wizard: Game → Format → Rules → Prize → Schedule → Review. Entry is free and
// prizes are text (paid by hand and marked paid) until the wallet ships. Times are Lagos time.

export type TournamentForm = {
  title: string; game: string; entryType: 'Solo' | 'Squad'; platform: string; city: string
  format: string; capacity: string; bracketReset: boolean; groupSize: string; groupAdvance: string; minElo: string
  rules: string; schedule: string; communityLink: string
  prizeDescription: string; prizeBreakdown: string; isFeatured: boolean
  registrationDeadline: string; startsAt: string; checkInWindowMinutes: string; responseWindowMinutes: string; noShowWindowMinutes: string
}

const sizes = ['4', '8', '16', '32', '64', '128']
const formatHelp: Record<string, string> = {
  SingleElimination: 'Lose once and you are out. Fast and simple.',
  DoubleElimination: 'Two losses to go out: a winners and a losers bracket, then a grand final.',
  RoundRobin: 'Everyone plays everyone. Best for small groups (up to 32).',
  GroupStage: 'Groups play round robin, then the top of each group plays a knockout.',
}

export function blankTournament(now = Date.now()): TournamentForm {
  const day = 86400_000
  const at = (offset: number, hour: number) => {
    const d = new Date(now + offset + 3600_000)
    d.setUTCHours(hour, 0, 0, 0)
    return d.toISOString().slice(0, 16)
  }
  return {
    title: '', game: brand.games[0], entryType: 'Solo', platform: '', city: '',
    format: 'SingleElimination', capacity: '16', bracketReset: true, groupSize: '4', groupAdvance: '2', minElo: '',
    rules: '', schedule: '', communityLink: '', prizeDescription: '', prizeBreakdown: '', isFeatured: false,
    registrationDeadline: at(6 * day, 17), startsAt: at(7 * day, 18), checkInWindowMinutes: '30', responseWindowMinutes: '30', noShowWindowMinutes: '15',
  }
}

export function fromManage(m: ManageTournament): TournamentForm {
  const t = m.tournament
  return {
    title: t.title ?? '', game: t.game ?? brand.games[0], entryType: t.entryType === 'Squad' ? 'Squad' : 'Solo', platform: t.platform ?? '', city: t.city ?? '',
    format: t.format ?? 'SingleElimination', capacity: String(t.capacity), bracketReset: t.bracketReset, groupSize: String(t.groupSize || 4), groupAdvance: String(t.groupAdvance || 2),
    minElo: t.minElo != null ? String(t.minElo) : '', rules: t.rules ?? '', schedule: t.schedule ?? '', communityLink: t.communityLink ?? '',
    prizeDescription: t.prizeDescription ?? '', prizeBreakdown: (t.prizeBreakdown ?? []).join('\n'), isFeatured: t.isFeatured,
    registrationDeadline: isoToLagosInput(t.registrationDeadline), startsAt: isoToLagosInput(t.startsAt),
    checkInWindowMinutes: String(t.checkInWindowMinutes), responseWindowMinutes: String(t.responseWindowMinutes), noShowWindowMinutes: String(t.noShowWindowMinutes),
  }
}

export function toTournamentRequest(f: TournamentForm): SaveOrgTournamentRequest {
  const lines = f.prizeBreakdown.split('\n').map(l => l.trim()).filter(Boolean)
  return {
    title: f.title.trim(), game: f.game, format: f.format, entryType: f.entryType, capacity: Number(f.capacity),
    registrationDeadline: lagosInputToIso(f.registrationDeadline), startsAt: lagosInputToIso(f.startsAt),
    checkInWindowMinutes: Number(f.checkInWindowMinutes), responseWindowMinutes: Number(f.responseWindowMinutes), noShowWindowMinutes: Number(f.noShowWindowMinutes),
    bracketReset: f.bracketReset, groupSize: Number(f.groupSize), groupAdvance: Number(f.groupAdvance), minElo: f.minElo ? Number(f.minElo) : null,
    platform: f.platform || null, city: f.city || null, rules: f.rules.trim() || null, schedule: f.schedule.trim() || null,
    prizeDescription: f.prizeDescription.trim() || null, prizeBreakdown: lines.length ? lines : null, communityLink: f.communityLink.trim() || null, isFeatured: f.isFeatured,
  }
}

/** Client checks that mirror the API (it re-checks everything). Returns the first problem per step. */
export function stepProblem(step: number, f: TournamentForm, now = Date.now()): string | null {
  const n = (v: string) => Number(v)
  if (step === 0) {
    if (f.title.trim().length < 3 || f.title.trim().length > 120) return 'Give the tournament a title (3 to 120 characters).'
    if (!f.game) return 'Pick a game.'
  }
  if (step === 1) {
    if (!Number.isInteger(n(f.capacity)) || n(f.capacity) < 2 || n(f.capacity) > 128) return 'Size must be between 2 and 128.'
    if (f.format === 'RoundRobin' && n(f.capacity) > 32) return 'Round robin is limited to 32 entries.'
    if (f.format === 'GroupStage' && (n(f.groupSize) < 3 || n(f.groupSize) > 8)) return 'Group size must be 3 to 8.'
    if (n(f.groupAdvance) < 1 || n(f.groupAdvance) >= n(f.groupSize)) return 'Players advancing per group must be at least 1 and less than the group size.'
    if (f.minElo && (n(f.minElo) < 0 || n(f.minElo) > 4000)) return 'Minimum ELO must be between 0 and 4000.'
  }
  if (step === 2) {
    if (f.communityLink && !/^https:\/\/(chat\.whatsapp\.com|discord\.gg|discord\.com\/invite)\//i.test(f.communityLink.trim())) return 'Group link must be an https WhatsApp group or Discord invite link.'
  }
  if (step === 3) {
    const lines = f.prizeBreakdown.split('\n').map(l => l.trim()).filter(Boolean)
    if (lines.length > 10 || lines.some(l => l.length > 80)) return 'Prize breakdown: up to 10 lines of 80 characters.'
  }
  if (step === 4) {
    const close = Date.parse(lagosInputToIso(f.registrationDeadline))
    const start = Date.parse(lagosInputToIso(f.startsAt))
    if (Number.isNaN(close) || Number.isNaN(start)) return 'Set when registration closes and when the tournament starts.'
    if (close > start) return 'Registration must close before the tournament starts.'
    if (close <= now) return 'Registration must close in the future.'
    if (n(f.checkInWindowMinutes) < 5 || n(f.checkInWindowMinutes) > 240) return 'Check-in window must be 5 to 240 minutes.'
    if (n(f.responseWindowMinutes) < 5 || n(f.responseWindowMinutes) > 240) return 'Response window must be 5 to 240 minutes.'
    if (n(f.noShowWindowMinutes) < 5 || n(f.noShowWindowMinutes) > 120) return 'No-show window must be 5 to 120 minutes.'
  }
  return null
}

type SectionProps = { f: TournamentForm; set: (p: Partial<TournamentForm>) => void; locked?: boolean }
const opts = (values: readonly string[]) => values.map(v => ({ value: v, label: v }))

function GameStep({ f, set, locked }: SectionProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Input label="Title" value={f.title} onChange={e => set({ title: e.target.value })} required minLength={3} maxLength={120} className="md:col-span-2" />
      <Select label="Game" value={f.game} onChange={e => set({ game: e.target.value })} options={opts((brand.games as readonly string[]).includes(f.game) ? brand.games : [...brand.games, f.game])} disabled={locked} />
      <Select label="Entries" value={f.entryType} onChange={e => set({ entryType: e.target.value as 'Solo' | 'Squad' })} disabled={locked}
        options={[{ value: 'Solo', label: 'Solo players' }, { value: 'Squad', label: 'Squads of 4 (captain reports)' }]} />
      <Select label="Platform (optional)" value={f.platform} onChange={e => set({ platform: e.target.value })} placeholder="Any" options={opts(['Mobile', 'Console', 'PC'])} disabled={locked} />
      <Select label="City (optional)" value={f.city} onChange={e => set({ city: e.target.value })} placeholder="Online" options={opts(brand.cities)} disabled={locked} />
    </div>
  )
}

function FormatStep({ f, set, locked }: SectionProps) {
  const enabled = useEnabledFormats()
  const formats = enabled.includes(f.format) ? enabled : [...enabled, f.format]
  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2" disabled={locked}>
        <legend className="mb-1 text-[13px] font-semibold">Format</legend>
        {formats.map(v => (
          <label key={v} className={cn('flex min-h-[56px] cursor-pointer items-start gap-3 border px-4 py-3', f.format === v ? 'border-yellow' : 'border-line', locked && 'cursor-not-allowed opacity-60')}>
            <input type="radio" name="format" value={v} checked={f.format === v} onChange={() => set({ format: v })} className="mt-1 h-5 w-5 accent-[#FFD800]" />
            <span><span className="block font-bold">{formatLabel(v)}</span><span className="block text-sm text-chalk-muted">{formatHelp[v]}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Size (entries)" type="number" inputMode="numeric" min={2} max={f.format === 'RoundRobin' ? 32 : 128} list="kv-sizes" value={f.capacity} onChange={e => set({ capacity: e.target.value })} disabled={locked}
          hint="Byes go to the top seeds when the field is not a power of two." />
        <datalist id="kv-sizes">{sizes.map(s => <option key={s} value={s} />)}</datalist>
        <Input label="Minimum ELO (optional)" type="number" inputMode="numeric" min={0} max={4000} value={f.minElo} onChange={e => set({ minElo: e.target.value })} disabled={locked} />
        {f.format === 'DoubleElimination' && (
          <Checkbox label="Grand final reset (the losers-bracket winner must beat the unbeaten side twice)" checked={f.bracketReset} onChange={e => set({ bracketReset: e.target.checked })} disabled={locked} className="md:col-span-2" />
        )}
        {f.format === 'GroupStage' && (
          <>
            <Input label="Group size" type="number" inputMode="numeric" min={3} max={8} value={f.groupSize} onChange={e => set({ groupSize: e.target.value })} disabled={locked} />
            <Input label="Advance per group" type="number" inputMode="numeric" min={1} max={7} value={f.groupAdvance} onChange={e => set({ groupAdvance: e.target.value })} disabled={locked} />
          </>
        )}
      </div>
      <p className="text-xs text-muted">Seeding is by ELO, ties broken by a stored random draw. Entry is free for now.</p>
    </div>
  )
}

function RulesStep({ f, set }: SectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <Textarea label="Rules" value={f.rules} maxLength={8000} onChange={e => set({ rules: e.target.value })} rows={8} hint="Markdown works: lists, bold, links." />
      <Textarea label="Schedule (optional)" value={f.schedule} maxLength={4000} onChange={e => set({ schedule: e.target.value })} rows={4} />
      <Input label="WhatsApp or Discord group link (optional)" type="url" inputMode="url" placeholder="https://chat.whatsapp.com/…" value={f.communityLink} onChange={e => set({ communityLink: e.target.value })}
        hint="Shown only to registered players." />
    </div>
  )
}

function PrizeStep({ f, set, admin }: SectionProps & { admin: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <Input label="Prize (optional)" value={f.prizeDescription} maxLength={500} onChange={e => set({ prizeDescription: e.target.value })} placeholder="Trophy and ₦500,000" />
      <Textarea label="Prize breakdown (optional)" value={f.prizeBreakdown} onChange={e => set({ prizeBreakdown: e.target.value })} rows={4} hint="One line per place, for example “1st: ₦300,000”. Up to 10 lines." />
      <p className="text-sm text-chalk-muted">Entry is free. KultVibe does not hold or move prize money yet: pay the winners yourself, then mark the prize paid on the tournament.</p>
      {admin && <Checkbox label="Feature on the home page (admins only; replaces the current featured tournament)" checked={f.isFeatured} onChange={e => set({ isFeatured: e.target.checked })} />}
    </div>
  )
}

function ScheduleStep({ f, set, locked }: SectionProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Input label="Registration closes (Lagos time)" type="datetime-local" value={f.registrationDeadline} onChange={e => set({ registrationDeadline: e.target.value })} required disabled={locked} />
      <Input label="Starts (Lagos time)" type="datetime-local" value={f.startsAt} onChange={e => set({ startsAt: e.target.value })} required disabled={locked} />
      <Input label="Check-in opens (minutes before the start)" type="number" inputMode="numeric" min={5} max={240} value={f.checkInWindowMinutes} onChange={e => set({ checkInWindowMinutes: e.target.value })} disabled={locked}
        hint="Check-in closes at the start. Anyone not checked in is removed before the draw." />
      <Input label="Response window (minutes)" type="number" inputMode="numeric" min={5} max={240} value={f.responseWindowMinutes} onChange={e => set({ responseWindowMinutes: e.target.value })}
        hint="An unanswered score report confirms after this long." />
      <Input label="No-show window (minutes)" type="number" inputMode="numeric" min={5} max={120} value={f.noShowWindowMinutes} onChange={e => set({ noShowWindowMinutes: e.target.value })}
        hint="After this long without both sides ready, you are alerted to award a walkover." />
    </div>
  )
}

function Review({ f }: { f: TournamentForm }) {
  const rows: [string, ReactNode][] = [
    ['Title', f.title], ['Game', [f.game, f.platform, f.city].filter(Boolean).join(' · ')], ['Entries', f.entryType === 'Squad' ? 'Squads of 4' : 'Solo'],
    ['Format', `${formatLabel(f.format)}${f.format === 'DoubleElimination' && f.bracketReset ? ' with grand final reset' : ''}${f.format === 'GroupStage' ? `, groups of ${f.groupSize}, top ${f.groupAdvance} advance` : ''}`],
    ['Size', `${f.capacity} entries${f.minElo ? `, ${f.minElo}+ ELO` : ''}`], ['Prize', f.prizeDescription || 'None listed'],
    ['Registration closes', formatLagos(lagosInputToIso(f.registrationDeadline))], ['Starts', formatLagos(lagosInputToIso(f.startsAt))],
    ['Windows', `Check-in ${f.checkInWindowMinutes} min · response ${f.responseWindowMinutes} min · no-show ${f.noShowWindowMinutes} min`],
    ['Featured', f.isFeatured ? 'Yes' : 'No'],
  ]
  return (
    <dl className="tabular grid gap-x-6 gap-y-3 sm:grid-cols-[180px_1fr]">
      {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-xs font-bold uppercase tracking-[0.1em] text-muted sm:pt-0.5">{k}</dt><dd className="break-words text-sm">{v}</dd></div>)}
    </dl>
  )
}

const steps = ['Game', 'Format', 'Rules', 'Prize', 'Schedule', 'Review']

/** G4 /org/[slug]/tournaments/new. Saves a draft; the organiser publishes from the console. */
export default function TournamentWizard({ slug }: { slug: string }) {
  const router = useRouter()
  const client = useQueryClient()
  const { data: me } = useMe()
  const admin = !!me?.roles?.includes('Admin')
  const [step, setStep] = useState(0)
  const [f, setF] = useState<TournamentForm>(() => blankTournament())
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (p: Partial<TournamentForm>) => setF(x => ({ ...x, ...p }))

  function next(e: FormEvent) {
    e.preventDefault()
    const problem = stepProblem(step, f)
    setError(problem)
    if (problem) return
    if (step < steps.length - 1) { setStep(step + 1); window.scrollTo({ top: 0 }) }
    else void create()
  }
  async function create() {
    for (let s = 0; s < 5; s++) { const p = stepProblem(s, f); if (p) { setStep(s); setError(p); return } }
    setBusy(true)
    try {
      const m = await engineApi.orgs.createTournament(slug, toTournamentRequest(f))
      await client.invalidateQueries({ queryKey: ['org', slug] })
      toast({ title: 'Draft saved', description: 'Publish it from the console when you are ready.' })
      router.push(`/org/${slug}/tournaments/${m.tournament.id}`)
    } catch (err) { setError(errorText(err)) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={next} className="mx-auto flex max-w-[760px] flex-col gap-5" noValidate>
      <div>
        <h1 className="ink-display text-[36px] lg:text-[48px]">Create tournament</h1>
        <p className="tabular text-sm text-muted">Step {step + 1} of {steps.length}</p>
        <ol className="no-scrollbar mt-3 flex gap-1 overflow-x-auto" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s} className="flex-none">
              <button type="button" disabled={i > step} onClick={() => { setError(null); setStep(i) }} aria-current={i === step ? 'step' : undefined}
                className={cn('ink-focus min-h-11 border-b-2 px-3 text-xs font-bold uppercase tracking-[0.04em]', i === step ? 'border-yellow text-chalk' : i < step ? 'border-line text-chalk-muted' : 'border-transparent text-faint')}>
                {i + 1}. {s}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <Panel title={steps[step]}>
        {step === 0 && <GameStep f={f} set={set} />}
        {step === 1 && <FormatStep f={f} set={set} />}
        {step === 2 && <RulesStep f={f} set={set} />}
        {step === 3 && <PrizeStep f={f} set={set} admin={admin} />}
        {step === 4 && <ScheduleStep f={f} set={set} />}
        {step === 5 && <Review f={f} />}
      </Panel>
      <FormError message={error} />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" disabled={step === 0 || busy} onClick={() => { setError(null); setStep(s => Math.max(0, s - 1)) }}>Back</Button>
        <Button type="submit" loading={busy} loadingLabel="Saving">{step === steps.length - 1 ? 'Save draft' : `Continue to ${steps[step + 1].toLowerCase()}`}</Button>
      </div>
    </form>
  )
}

/**
 * Console edit form. Format, size and times lock once registration closes (the draw depends on them);
 * format and entry type also lock once anyone has registered. The API enforces the same rules.
 */
export function TournamentEditor({ slug, manage, onSaved }: { slug: string; manage: ManageTournament; onSaved?: () => void }) {
  const client = useQueryClient()
  const { data: me } = useMe()
  const admin = !!me?.roles?.includes('Admin')
  const [f, setF] = useState<TournamentForm>(() => fromManage(manage))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (p: Partial<TournamentForm>) => setF(x => ({ ...x, ...p }))
  const stage = manage.stage ?? 'Draft'
  const structureLocked = !(stage === 'Draft' || stage === 'Published')
  const typeLocked = structureLocked || manage.tournament.registeredCount > 0

  async function save(e: FormEvent) {
    e.preventDefault()
    const problem = [0, 1, 2, 3].map(s => stepProblem(s, f)).find(Boolean) ?? (structureLocked ? null : stepProblem(4, f))
    setError(problem ?? null)
    if (problem) return
    setBusy(true)
    try {
      await engineApi.orgs.updateTournament(slug, manage.tournament.id, toTournamentRequest(f))
      await client.invalidateQueries({ queryKey: ['org', slug] })
      toast({ title: 'Saved' })
      onSaved?.()
    } catch (err) { setError(errorText(err)) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5" noValidate>
      {structureLocked && <p className="text-sm text-chalk-muted">Registration has closed: only the title, rules, schedule, prize, group link and the response and no-show windows can change.</p>}
      {!structureLocked && typeLocked && <p className="text-sm text-chalk-muted">Players have registered, so the game, format and entry type are locked.</p>}
      <Panel title="Game"><GameStep f={f} set={set} locked={typeLocked} /></Panel>
      <Panel title="Format"><FormatStep f={f} set={set} locked={typeLocked} /></Panel>
      <Panel title="Rules"><RulesStep f={f} set={set} /></Panel>
      <Panel title="Prize"><PrizeStep f={f} set={set} admin={admin} /></Panel>
      <Panel title="Schedule"><ScheduleStep f={f} set={set} locked={structureLocked} /></Panel>
      <FormError message={error} />
      <Button type="submit" loading={busy} className="sm:w-fit">Save changes</Button>
    </form>
  )
}
