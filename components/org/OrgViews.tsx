'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ComponentPropsWithRef, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AccountGate, DashTitle, Panel } from '@/components/dashboard/DashKit'
import Button from '@/components/ui/Button'
import Checkbox from '@/components/ui/Checkbox'
import { Chip } from '@/components/ui/Chip'
import Input, { Field, controlClass } from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { FormError } from '@/components/auth/AuthFrame'
import { PlayerName, formatDate } from '@/components/site/Player'
import Countdown from '@/components/compete/Countdown'
import { engineApi, uploadSigned, type DisputeRow, type Organisation, type SaveOrganisationRequest } from '@/lib/api/client'
import { useApiMutation, useMyOrgs, useOrgAnalytics, useOrgDisputes, useOrgHome, useOrgMembers, useOrgTournaments } from '@/lib/api/queries'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { Figure, StageChip, errorText } from './OrgKit'

// G1 apply, G2 home, G3 roster, G6 disputes, G7 analytics, G8 settings. No money on these screens:
// prizes are text and paid by hand until the wallet ships.

export function Textarea({ label, hint, error, maxLength, value, ...rest }: Omit<ComponentPropsWithRef<'textarea'>, 'id'> & { label: string; hint?: string; error?: string }) {
  const count = typeof value === 'string' ? value.length : 0
  return (
    <Field label={label} error={error} hint={maxLength ? `${hint ? `${hint} ` : ''}${count} / ${maxLength}` : hint}>
      {({ id, describedBy, invalid }) => (
        <textarea id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined} maxLength={maxLength} value={value}
          className={cn(controlClass(invalid), 'min-h-28 py-3 leading-normal')} {...rest} />
      )}
    </Field>
  )
}

const cityOptions = brand.cities.map(c => ({ value: c, label: c }))
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-').slice(0, 30)

type OrgForm = { name: string; slug: string; contactEmail: string; city: string; bio: string; website: string; xHandle: string; instagram: string; discord: string; verificationRequested: boolean }
const toForm = (o?: Organisation | null): OrgForm => ({
  name: o?.name ?? '', slug: o?.slug ?? '', contactEmail: o?.contactEmail ?? '', city: o?.city ?? '', bio: o?.bio ?? '', website: o?.website ?? '',
  xHandle: o?.xHandle ?? '', instagram: o?.instagram ?? '', discord: o?.discord ?? '', verificationRequested: o?.verificationRequested ?? false,
})
const toRequest = (f: OrgForm): SaveOrganisationRequest => ({
  name: f.name.trim(), slug: f.slug.trim(), contactEmail: f.contactEmail.trim(), city: f.city || null, bio: f.bio.trim() || null, website: f.website.trim() || null,
  xHandle: f.xHandle.trim() || null, instagram: f.instagram.trim() || null, discord: f.discord.trim() || null, verificationRequested: f.verificationRequested,
})

function OrgFields({ f, set, creating }: { f: OrgForm; set: (p: Partial<OrgForm>) => void; creating: boolean }) {
  const [slugTouched, setSlugTouched] = useState(!creating)
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Input label="Organisation name" value={f.name} required minLength={3} maxLength={60} autoComplete="organization"
        onChange={e => set({ name: e.target.value, ...(creating && !slugTouched ? { slug: slugify(e.target.value) } : {}) })} />
      {creating
        ? <Input label="Web address" value={f.slug} required minLength={3} maxLength={30} pattern="[a-z0-9]+(-[a-z0-9]+)*" hint={`kultvibe.com/org/${f.slug || 'your-name'}`}
            onChange={e => { setSlugTouched(true); set({ slug: e.target.value.toLowerCase() }) }} />
        : <Input label="Web address" value={`/org/${f.slug}`} disabled hint="The address cannot change." />}
      <Input label="Contact email" type="email" value={f.contactEmail} required maxLength={254} autoComplete="email" onChange={e => set({ contactEmail: e.target.value })} />
      <Select label="City (optional)" value={f.city} onChange={e => set({ city: e.target.value })} placeholder="Choose a city" options={cityOptions} />
      <Textarea label="About (optional)" className="md:col-span-2" value={f.bio} maxLength={500} onChange={e => set({ bio: e.target.value })} />
      <Input label="Website (optional)" type="url" inputMode="url" placeholder="https://" value={f.website} maxLength={200} onChange={e => set({ website: e.target.value })} />
      <Input label="Discord invite (optional)" type="url" inputMode="url" placeholder="https://discord.gg/" value={f.discord} onChange={e => set({ discord: e.target.value })} />
      <Input label="X handle (optional)" value={f.xHandle} maxLength={30} onChange={e => set({ xHandle: e.target.value })} />
      <Input label="Instagram handle (optional)" value={f.instagram} maxLength={30} onChange={e => set({ instagram: e.target.value })} />
      <Checkbox label="Request the verified badge (KultVibe checks who runs the organisation)" checked={f.verificationRequested} onChange={e => set({ verificationRequested: e.target.checked })} className="md:col-span-2" />
    </div>
  )
}

/** /org: the organisations I belong to. */
export function OrgListView() {
  return <AccountGate title="Organiser"><OrgList /></AccountGate>
}

function OrgList() {
  const { data, isLoading, isError, refetch } = useMyOrgs()
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard" aside={<Link href="/org/new" className="ink-focus flex min-h-11 flex-none items-center rounded-ink bg-yellow px-4 text-sm font-bold uppercase text-ink">Apply</Link>}>Organiser</DashTitle>
      {isLoading ? <Skeleton className="h-40" label="Loading your organisations" />
        : isError ? <ErrorState body="We could not load your organisations." action={{ label: 'Try again', onClick: () => void refetch() }} />
        : !data?.length ? <EmptyState title="Run your own tournaments" body="Apply for an organisation. Once KultVibe approves it you can publish tournaments, run check-in and settle results from your phone." action={{ label: 'Apply for an organisation', href: '/org/new' }} />
        : (
          <ul className="flex flex-col gap-3">
            {data.map(o => (
              <li key={o.id}>
                <Link href={`/org/${o.slug}`} className="ink-focus flex min-h-[64px] items-center justify-between gap-3 border border-line bg-graphite px-4 py-3">
                  <span className="min-w-0"><span className="block truncate font-bold">{o.name}</span><span className="block text-xs text-muted">{o.myRole === 'TournamentAdmin' ? 'Tournament admin' : o.myRole}</span></span>
                  <Chip tone={o.status === 'Approved' ? 'brand' : o.status === 'Rejected' ? 'error' : 'neutral'}>{o.status}</Chip>
                </Link>
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}

/** G1 /org/new: apply for an organisation (admin approval). */
export function OrgApplyView() {
  return <AccountGate title="Apply"><OrgApply /></AccountGate>
}

function OrgApply() {
  const router = useRouter()
  const client = useQueryClient()
  const [f, setF] = useState<OrgForm>(toForm())
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null); setBusy(true)
    try {
      const org = await engineApi.orgs.apply(toRequest(f))
      await client.invalidateQueries({ queryKey: ['me', 'orgs'] })
      toast({ title: 'Application sent', description: 'We will email you when KultVibe has reviewed it.' })
      router.push(`/org/${org.slug}`)
    } catch (err) { setError(errorText(err)) } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/org">Apply for an organisation</DashTitle>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Panel><OrgFields f={f} set={p => setF(x => ({ ...x, ...p }))} creating /></Panel>
        <p className="text-sm text-chalk-muted">KultVibe reviews every organisation before its tournaments go public. You can draft tournaments while you wait.</p>
        <FormError message={error} />
        <Button type="submit" loading={busy} loadingLabel="Sending" className="sm:w-fit">Send application</Button>
      </form>
    </div>
  )
}

/** G2 /org/[slug]: what is running and what needs the organiser. */
export function OrgHomeView({ slug }: { slug: string }) {
  const { data } = useOrgHome(slug)
  if (!data) return null
  const rows = data.tournaments.filter(t => t.stage !== 'Completed' && t.stage !== 'Cancelled')
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label="Running now" value={data.runningNow} note={data.liveMatches === 1 ? '1 match live' : `${data.liveMatches} matches live`} tone={data.liveMatches > 0 ? 'live' : undefined} />
        <Figure label="Players this month" value={data.playersThisMonth} />
        <Figure label="Needs action" value={data.needsAction} note={`${data.openDisputes} disputes · ${data.noShows} no-shows`} tone={data.needsAction > 0 ? 'error' : undefined} />
        <Link href={`/org/${slug}/tournaments/new`} className="ink-focus flex min-h-[96px] items-center justify-center bg-yellow p-4 text-center text-sm font-bold uppercase tracking-[0.04em] text-ink">Create tournament</Link>
      </div>
      <Panel title="Tournaments" action={<Link href={`/org/${slug}/tournaments`} className="ink-focus flex min-h-touch items-center text-xs font-bold uppercase text-yellow">All</Link>}>
        {rows.length === 0 ? <p className="text-sm text-chalk-muted">Nothing running. Create a tournament to get started.</p> : (
          <ul className="flex flex-col">
            {rows.map(t => (
              <li key={t.id} className="flex flex-col gap-2 border-b border-line py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><StageChip stage={t.stage} /><span className="truncate font-bold">{t.title}</span></div>
                  <div className="tabular mt-1 text-xs text-chalk-muted">
                    {t.game} · {t.stage === 'Live' ? `${t.matchesPlayed} of ${t.matchesTotal} matches played` : `${t.registeredCount} of ${t.capacity} registered`}{t.prizeDescription ? ` · ${t.prizeDescription}` : ''}
                  </div>
                </div>
                <Link href={`/org/${slug}/tournaments/${t.id}`} className="ink-focus flex min-h-11 flex-none items-center justify-center rounded-ink border border-line px-4 text-xs font-bold uppercase">Manage</Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title="Needs your attention">
        {data.attention.length === 0 ? <p className="text-sm text-chalk-muted">All clear.</p> : (
          <ul className="flex flex-col">
            {data.attention.map((a, i) => (
              <li key={`${a.kind}-${i}`} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
                <div className="min-w-0">
                  <Chip tone={a.kind === 'NoShow' ? 'neutral' : 'error'} className="text-[10px]">{a.kind === 'NoShow' ? 'No-show' : a.kind === 'MissedSla' ? 'Missed SLA' : a.kind}</Chip>
                  <div className="mt-1 truncate text-sm font-semibold">{a.title}</div>
                  {a.detail && <div className="truncate text-xs text-muted">{a.detail}</div>}
                </div>
                {a.link && <Link href={a.link} className="ink-focus flex min-h-11 flex-none items-center rounded-ink border border-line px-4 text-xs font-bold uppercase">Review</Link>}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

/** /org/[slug]/tournaments: every tournament this organisation has created. */
export function OrgTournamentsView({ slug }: { slug: string }) {
  const { data, isLoading, isError, refetch } = useOrgTournaments(slug)
  if (isLoading) return <Skeleton className="h-40" label="Loading tournaments" />
  if (isError || !data) return <ErrorState body="We could not load the tournaments." action={{ label: 'Try again', onClick: () => void refetch() }} />
  if (!data.length) return <EmptyState title="No tournaments yet" body="Create one: pick the game and format, write the rules, set the schedule." action={{ label: 'Create tournament', href: `/org/${slug}/tournaments/new` }} />
  return (
    <ul className="flex flex-col gap-3">
      {data.map(t => (
        <li key={t.id}>
          <Link href={`/org/${slug}/tournaments/${t.id}`} className="ink-focus flex flex-col gap-1.5 border border-line bg-graphite px-4 py-3">
            <div className="flex flex-wrap items-center gap-2"><StageChip stage={t.stage} />{t.isFeatured && <Chip tone="brand">Featured</Chip>}{t.prizePaid && <Chip>Prize paid</Chip>}</div>
            <div className="break-words font-bold">{t.title}</div>
            <div className="tabular text-xs text-chalk-muted">{t.game} · {t.entryType === 'Squad' ? 'Squads' : 'Solo'} · {t.registeredCount} / {t.capacity} · Starts {formatDate(t.startsAt, true)}</div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** G3 /org/[slug]/roster: who helps run the organisation. */
export function RosterView({ slug }: { slug: string }) {
  const { data: home } = useOrgHome(slug)
  const { data, isLoading, isError, refetch } = useOrgMembers(slug)
  const [handle, setHandle] = useState('')
  const [role, setRole] = useState('TournamentAdmin')
  const keys = [['org', slug, 'members']]
  const add = useApiMutation((a: { handle: string; role: string }) => engineApi.orgs.addMember(slug, a.handle, a.role), keys)
  const remove = useApiMutation((userId: string) => engineApi.orgs.removeMember(slug, userId), keys)
  const owner = home?.organisation.myRole === 'Owner' || home?.organisation.myRole === 'PlatformAdmin'
  if (isLoading) return <Skeleton className="h-40" label="Loading the roster" />
  if (isError || !data) return <ErrorState body="We could not load the roster." action={{ label: 'Try again', onClick: () => void refetch() }} />
  const roleLabel = (r: string | null) => r === 'TournamentAdmin' ? 'Tournament admin' : r ?? ''
  return (
    <div className="flex flex-col gap-5">
      <Panel title={`Roster (${data.length})`}>
        <ul className="flex flex-col">
          {data.map(m => (
            <li key={m.userId} className="flex min-h-[56px] items-center justify-between gap-3 border-b border-line py-2 last:border-b-0">
              <span className="min-w-0"><PlayerName player={m.player} /><span className="block text-xs text-muted">{roleLabel(m.role)} · added {formatDate(m.addedAt)}</span></span>
              {owner && m.role !== 'Owner' && (
                <Button variant="ghost" size={40} loading={remove.isPending && remove.variables === m.userId}
                  onClick={() => remove.mutate(m.userId, { onSuccess: () => toast({ title: 'Removed from the roster' }), onError: e => toast({ title: errorText(e), variant: 'error' }) })}>Remove</Button>
              )}
            </li>
          ))}
        </ul>
      </Panel>
      {owner && (
        <Panel title="Add someone">
          <form className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end" onSubmit={e => {
            e.preventDefault()
            add.mutate({ handle: handle.trim().replace(/^@/, ''), role }, {
              onSuccess: () => { setHandle(''); toast({ title: 'Added to the roster' }) },
              onError: err => toast({ title: errorText(err), variant: 'error' }),
            })
          }}>
            <Input label="Player handle" value={handle} onChange={e => setHandle(e.target.value)} required autoCapitalize="none" autoCorrect="off" />
            <Select label="Role" value={role} onChange={e => setRole(e.target.value)} options={[{ value: 'TournamentAdmin', label: 'Tournament admin' }, { value: 'Caster', label: 'Caster' }]} />
            <Button type="submit" loading={add.isPending}>Add</Button>
          </form>
          <p className="mt-3 text-xs text-muted">Tournament admins create and run tournaments. Casters are listed on the roster only.</p>
        </Panel>
      )}
    </div>
  )
}

export function DisputeList({ rows, hrefFor, empty }: { rows: DisputeRow[]; hrefFor?: (d: DisputeRow) => string | null; empty: string }) {
  if (!rows.length) return <p className="text-sm text-chalk-muted">{empty}</p>
  return (
    <ul className="flex flex-col">
      {rows.map(d => {
        const open = d.status === 'Open' || d.status === 'Claimed'
        const href = hrefFor?.(d)
        const body = (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone={open ? (d.overdue ? 'error' : 'brand') : 'neutral'} className="text-[10px]">{d.status === 'Claimed' ? 'With referee' : d.status}</Chip>
              {d.missedSla && <Chip tone="error" className="text-[10px]">Missed SLA</Chip>}
              {d.flagCount > 0 && <Chip className="text-[10px]">{d.flagCount === 1 ? '1 flag' : `${d.flagCount} flags`}</Chip>}
            </div>
            <div className="mt-1 break-words font-bold">{d.matchLabel}</div>
            <div className="tabular text-xs text-chalk-muted">{d.tournamentTitle} · {d.roundLabel} · {d.game}</div>
            <div className="tabular mt-1 text-xs text-muted">
              {open ? <>Rule within <Countdown to={d.slaDeadline} className={cn('font-bold', d.overdue ? 'text-error' : 'text-chalk')} /></> : d.ruling ? `Ruling: ${d.ruling}` : 'Closed'}
              {d.referee ? ` · Referee ${d.referee.handle}` : ''}
            </div>
          </>
        )
        return (
          <li key={d.id} className="border-b border-line last:border-b-0">
            {href ? <Link href={href} className="ink-focus block py-3">{body}</Link> : <div className="py-3">{body}</div>}
          </li>
        )
      })}
    </ul>
  )
}

/** G6 /org/[slug]/disputes: the organiser watches; referees rule. */
export function OrgDisputesView({ slug }: { slug: string }) {
  const { data, isLoading, isError, refetch } = useOrgDisputes(slug)
  if (isLoading) return <Skeleton className="h-40" label="Loading disputes" />
  if (isError || !data) return <ErrorState body="We could not load the disputes." action={{ label: 'Try again', onClick: () => void refetch() }} />
  return (
    <Panel title={`Disputes (${data.total})`}>
      <DisputeList rows={data.items} empty="No disputes. Matching scores confirm on their own." />
      <p className="mt-3 text-xs text-muted">KultVibe referees rule every dispute within 2 hours. Organisers can see them but do not rule on them.</p>
    </Panel>
  )
}

/** G7 /org/[slug]/analytics: participation only (no money until the wallet ships). */
export function OrgAnalyticsView({ slug }: { slug: string }) {
  const { data, isLoading, isError, refetch } = useOrgAnalytics(slug)
  if (isLoading) return <Skeleton className="h-40" label="Loading analytics" />
  if (isError || !data) return <ErrorState body="We could not load the analytics." action={{ label: 'Try again', onClick: () => void refetch() }} />
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label="Tournaments" value={data.tournaments} note={`${data.completed} completed`} />
        <Figure label="Entries" value={data.entries} />
        <Figure label="Players" value={data.uniquePlayers} note={`${data.repeatPlayerPercent}% came back`} />
        <Figure label="Disputes" value={data.disputes} note={data.averageMinutesToRule != null ? `ruled in ${Math.round(data.averageMinutesToRule)} min on average` : undefined} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Entries per month">
          {data.entriesPerMonth.length === 0 ? <p className="text-sm text-chalk-muted">No entries yet.</p> : (
            <table className="tabular w-full text-sm"><tbody>
              {data.entriesPerMonth.map(m => <tr key={m.month} className="border-b border-line last:border-b-0"><th scope="row" className="py-2 text-left font-semibold">{m.month}</th><td className="py-2 text-right">{m.count}</td></tr>)}
            </tbody></table>
          )}
        </Panel>
        <Panel title="Top games">
          {data.topGames.length === 0 ? <p className="text-sm text-chalk-muted">No entries yet.</p> : (
            <table className="tabular w-full text-sm"><tbody>
              {data.topGames.map(g => <tr key={g.game} className="border-b border-line last:border-b-0"><th scope="row" className="py-2 text-left font-semibold">{g.game}</th><td className="py-2 text-right">{g.entries}</td><td className="w-16 py-2 text-right text-muted">{g.percent}%</td></tr>)}
            </tbody></table>
          )}
        </Panel>
      </div>
    </div>
  )
}

/** G8 /org/[slug]/settings: profile, logo, archive. Payout details arrive with the wallet. */
export function OrgSettingsView({ slug }: { slug: string }) {
  const { data } = useOrgHome(slug)
  const client = useQueryClient()
  const router = useRouter()
  const org = data?.organisation
  const [f, setF] = useState<OrgForm>(toForm(org))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [logoBusy, setLogoBusy] = useState(false)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => { if (org) setF(toForm(org)) }, [org])
  if (!org) return null
  const owner = org.myRole === 'Owner' || org.myRole === 'PlatformAdmin'
  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: ['org', slug] }), client.invalidateQueries({ queryKey: ['me', 'orgs'] })])

  async function save(e: FormEvent) {
    e.preventDefault()
    setError(null); setBusy(true)
    try { await engineApi.orgs.update(slug, toRequest(f)); await refresh(); toast({ title: 'Saved' }) }
    catch (err) { setError(errorText(err)) } finally { setBusy(false) }
  }
  async function logo(picked: File | undefined) {
    if (!picked) return
    setLogoBusy(true)
    try {
      const sig = await engineApi.orgs.logoSignature(slug)
      const publicId = await uploadSigned(picked, sig)
      await engineApi.orgs.confirmLogo(slug, publicId)
      await refresh()
      toast({ title: 'Logo updated' })
    } catch (err) { toast({ title: errorText(err), variant: 'error' }) } finally { setLogoBusy(false); if (file.current) file.current.value = '' }
  }
  async function archive() {
    try { await engineApi.orgs.archive(slug); await refresh(); toast({ title: 'Organisation archived' }); router.push('/org') }
    catch (err) { toast({ title: errorText(err), variant: 'error' }) }
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={save} className="flex flex-col gap-4">
        <Panel title="Profile"><OrgFields f={f} set={p => setF(x => ({ ...x, ...p }))} creating={false} /></Panel>
        <FormError message={error} />
        <Button type="submit" loading={busy} disabled={!owner} className="sm:w-fit">Save changes</Button>
        {!owner && <p className="text-xs text-muted">Only the owner can change the profile.</p>}
      </form>
      <Panel title="Logo">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-ink border border-line bg-ink text-xl font-bold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {org.logoUrl ? <img src={org.logoUrl} alt={`${org.name} logo`} className="h-full w-full object-cover" /> : (org.name ?? '?').slice(0, 1).toUpperCase()}
          </div>
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="org-logo" onChange={e => void logo(e.target.files?.[0])} disabled={!owner || logoBusy} />
          <label htmlFor="org-logo" aria-disabled={!owner || logoBusy} className={cn('ink-focus flex min-h-12 cursor-pointer items-center rounded-ink border-2 border-chalk px-5 text-sm font-bold uppercase', (!owner || logoBusy) && 'pointer-events-none opacity-50')}>
            {logoBusy ? 'Uploading' : 'Upload logo'}
          </label>
          <p className="text-xs text-muted">Square JPG, PNG or WebP.</p>
        </div>
      </Panel>
      <Panel title="Payouts">
        <p className="text-sm text-chalk-muted">Prizes are paid by hand for now: mark them paid on the tournament once the winners have them. Payout details arrive with the wallet.</p>
      </Panel>
      {owner && org.status !== 'Archived' && (
        <Panel title="Archive">
          <p className="text-sm text-chalk-muted">Archiving hides the organisation and stops new tournaments. Finished tournaments stay public.</p>
          {confirmArchive
            ? <div className="mt-3 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => void archive()}>Yes, archive {org.name}</Button><Button variant="ghost" onClick={() => setConfirmArchive(false)}>Keep it</Button></div>
            : <Button variant="secondary" className="mt-3" onClick={() => setConfirmArchive(true)}>Archive organisation</Button>}
        </Panel>
      )}
    </div>
  )
}
