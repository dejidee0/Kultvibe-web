'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Panel } from '@/components/dashboard/DashKit'
import BracketView from '@/components/compete/Bracket'
import Countdown from '@/components/compete/Countdown'
import Button from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import Tabs from '@/components/ui/Tabs'
import { toast } from '@/components/ui/Toast'
import { formatLabel } from '@/components/site/Cards'
import { engineApi, type ManageTournament } from '@/lib/api/client'
import { useManageTournament } from '@/lib/api/queries'
import { useRealtimeGroup } from '@/lib/api/realtime'
import { formatLagos } from '@/lib/lagos'
import { DisputeList, Textarea } from './OrgViews'
import { Figure, StageChip, errorText, isMissing } from './OrgKit'
import { TournamentEditor } from './TournamentWizard'

// G5 run-day console: publish, close registration, open check-in, go live, handle no-shows
// (walkover or double disqualification), force check-ins, cancel with a reason, mark the prize paid.
// The bracket and disputes update live (tournament group) and every 30 seconds.

type RunAction = 'publish' | 'close-registration' | 'check-in/open' | 'go-live' | 'prize-paid'
const actionMap: Record<string, { action: RunAction; label: string; done: string }> = {
  Publish: { action: 'publish', label: 'Publish', done: 'Published: registration is open' },
  CloseRegistration: { action: 'close-registration', label: 'Close registration', done: 'Registration closed' },
  OpenCheckIn: { action: 'check-in/open', label: 'Start check-in', done: 'Check-in is open' },
  GoLive: { action: 'go-live', label: 'Go live', done: 'Live: the bracket is drawn' },
  MarkPrizePaid: { action: 'prize-paid', label: 'Mark prize paid', done: 'Prize marked paid' },
}

export default function RunDayConsole({ slug, id }: { slug: string; id: string }) {
  const { data: m, isLoading, isError, error, refetch } = useManageTournament(slug, id)
  useRealtimeGroup('Tournament', id, !!m)
  if (isLoading) return <div className="flex flex-col gap-4"><Skeleton className="h-12 w-2/3" label="Loading the tournament" /><Skeleton className="h-40" /></div>
  if (isError || !m) {
    return isMissing(error)
      ? <EmptyState title="Tournament not found" body="It may belong to another organisation." action={{ label: 'All tournaments', href: `/org/${slug}/tournaments` }} />
      : <ErrorState body="We could not load this tournament." action={{ label: 'Try again', onClick: () => void refetch() }} />
  }
  return <Console slug={slug} m={m} />
}

function Console({ slug, m }: { slug: string; m: ManageTournament }) {
  const client = useQueryClient()
  const t = m.tournament
  const [busy, setBusy] = useState<string | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [confirmLive, setConfirmLive] = useState(false)
  const [tab, setTab] = useState(m.stage === 'Live' || m.stage === 'Completed' ? 'bracket' : 'entries')
  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: ['org', slug] }), client.invalidateQueries({ queryKey: ['bracket', t.id] })])

  async function run(key: string, fn: () => Promise<unknown>, done: string) {
    setBusy(key)
    try { await fn(); await refresh(); toast({ title: done }) }
    catch (err) { toast({ title: errorText(err), variant: 'error' }) }
    finally { setBusy(null) }
  }

  const notCheckedIn = m.entries.filter(e => !e.entry.checkedIn && e.entry.status !== 'Removed').length
  const overdue = m.noShows.filter(n => n.overdue)
  const openDisputes = m.disputes.filter(d => d.status === 'Open' || d.status === 'Claimed')
  const actions = m.actions.filter(a => a !== 'Cancel' && actionMap[a])
  const played = m.bracket.matches.filter(x => ['Confirmed', 'Ruled', 'Walkover', 'DoubleDisqualified'].includes(x.status ?? '')).length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><StageChip stage={m.stage} />{t.isFeatured && <Chip tone="brand">Featured</Chip>}{m.prizePaidAt && <Chip>Prize paid</Chip>}</div>
          <h1 className="ink-display mt-2 break-words text-[32px] leading-none lg:text-[48px]">{t.title}</h1>
          <p className="tabular mt-1 text-sm text-chalk-muted">{t.game} · {formatLabel(t.format)} · {t.entryType === 'Squad' ? 'Squads of 4' : 'Solo'} · Starts {formatLagos(t.startsAt)}</p>
          {t.prizeDescription && <p className="tabular mt-1 break-words text-sm font-bold">{t.prizeDescription}</p>}
        </div>
        <Link href={`/compete/${t.id}`} className="ink-focus flex min-h-11 flex-none items-center justify-center rounded-ink border border-line px-4 text-xs font-bold uppercase">Public page</Link>
      </div>

      {!m.formatEnabled && <p role="alert" className="border border-error px-4 py-3 text-sm">{formatLabel(t.format)} is switched off for now, so this tournament cannot go live. Edit it to another format or contact KultVibe.</p>}
      {m.stage === 'Cancelled' && <p className="border border-line bg-graphite px-4 py-3 text-sm text-chalk-muted">Cancelled{m.cancelReason ? `: ${m.cancelReason}` : '.'}</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label="Registered" value={`${t.registeredCount}/${t.capacity}`} />
        <Figure label="Checked in" value={m.checkedIn} note={m.checkInOpensAt && m.stage !== 'Live' && m.stage !== 'Completed' ? `opens ${formatLagos(m.checkInOpensAt)}` : undefined} />
        <Figure label="Matches played" value={`${played}/${m.bracket.matches.length}`} />
        <Figure label="Needs action" value={overdue.length + openDisputes.length} note={`${openDisputes.length} disputes · ${overdue.length} no-shows`} tone={overdue.length + openDisputes.length > 0 ? 'error' : undefined} />
      </div>

      {(actions.length > 0 || m.actions.includes('Cancel')) && (
        <Panel title="Run the tournament">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {actions.map((a, i) => {
              const spec = actionMap[a]
              if (a === 'GoLive' && !confirmLive) return <Button key={a} variant={i === 0 ? 'primary' : 'secondary'} disabled={!m.formatEnabled} onClick={() => setConfirmLive(true)}>Go live</Button>
              return (
                <Button key={a} variant={i === 0 ? 'primary' : 'secondary'} loading={busy === a} disabled={!!busy || (a === 'GoLive' && !m.formatEnabled)}
                  onClick={() => void run(a, () => engineApi.orgs.run(slug, t.id, spec.action), spec.done).then(() => setConfirmLive(false))}>
                  {a === 'GoLive' ? `Draw and go live (${m.checkedIn} in)` : spec.label}
                </Button>
              )
            })}
            {m.actions.includes('Cancel') && <Button variant="ghost" disabled={!!busy} onClick={() => setCancelOpen(o => !o)}>Cancel tournament</Button>}
          </div>
          {confirmLive && <p className="mt-3 text-sm text-chalk-muted">{notCheckedIn > 0 ? `${notCheckedIn} ${notCheckedIn === 1 ? 'entry has' : 'entries have'} not checked in and will be removed before the draw. ` : ''}Seeding is by ELO. This cannot be undone.</p>}
          {cancelOpen && (
            <form className="mt-4 flex flex-col gap-3" onSubmit={e => {
              e.preventDefault()
              if (reason.trim().length < 3) { toast({ title: 'Give players a reason (3 to 300 characters).', variant: 'error' }); return }
              void run('Cancel', () => engineApi.orgs.cancel(slug, t.id, reason.trim()), 'Tournament cancelled').then(() => setCancelOpen(false))
            }}>
              <Textarea label="Reason (sent to every registered player)" value={reason} onChange={e => setReason(e.target.value)} maxLength={300} rows={3} required />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="secondary" loading={busy === 'Cancel'}>Cancel the tournament</Button>
                <Button variant="ghost" onClick={() => setCancelOpen(false)}>Keep it</Button>
              </div>
            </form>
          )}
        </Panel>
      )}

      {m.noShows.length > 0 && (
        <Panel title="Waiting for players">
          <ul className="flex flex-col">
            {m.noShows.map(n => (
              <li key={n.matchId} className="flex flex-col gap-2 border-b border-line py-3 last:border-b-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 font-bold">{n.roundLabel}: {n.a?.name ?? 'TBD'} vs {n.b?.name ?? 'TBD'}</span>
                  <span className="tabular text-xs text-muted">{n.overdue ? 'No-show window passed' : <>Window closes in <Countdown to={n.deadline} className="font-bold text-chalk" /></>}</span>
                </div>
                <div className="tabular text-xs text-chalk-muted">{n.a?.name}: {n.aReady ? 'ready' : 'not ready'} · {n.b?.name}: {n.bReady ? 'ready' : 'not ready'}</div>
                {n.overdue && (
                  <div className="flex flex-wrap gap-2">
                    {n.a && <Button size={40} variant="secondary" loading={busy === `wo-${n.matchId}-a`} disabled={!!busy}
                      onClick={() => void run(`wo-${n.matchId}-a`, () => engineApi.orgs.walkover(slug, t.id, n.matchId, n.a!.id), `Walkover to ${n.a!.name}`)}>Walkover to {n.a.name}</Button>}
                    {n.b && <Button size={40} variant="secondary" loading={busy === `wo-${n.matchId}-b`} disabled={!!busy}
                      onClick={() => void run(`wo-${n.matchId}-b`, () => engineApi.orgs.walkover(slug, t.id, n.matchId, n.b!.id), `Walkover to ${n.b!.name}`)}>Walkover to {n.b.name}</Button>}
                    <Button size={40} variant="ghost" loading={busy === `dq-${n.matchId}`} disabled={!!busy}
                      onClick={() => void run(`dq-${n.matchId}`, () => engineApi.orgs.doubleDisqualify(slug, t.id, n.matchId), 'Both sides disqualified')}>Disqualify both</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">Walkovers never change ELO.</p>
        </Panel>
      )}

      <Tabs label="Tournament sections" value={tab} onChange={setTab} tabs={[
        { value: 'entries', label: `Entries (${m.entries.length})`, content: (
          <Panel>
            {m.entries.length === 0 ? <p className="text-sm text-chalk-muted">No one has registered yet.</p> : (
              <ul className="flex flex-col">
                {m.entries.map(e => (
                  <li key={e.entry.id} className="flex min-h-[52px] items-center justify-between gap-3 border-b border-line py-2 last:border-b-0">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{e.entry.name}</span>
                      <span className="tabular block text-xs text-muted">{e.entry.seed ? `Seed ${e.entry.seed} · ` : ''}{e.entry.seedElo} ELO · {e.entry.checkedIn ? `checked in${e.forcedCheckIn ? ' (by organiser)' : ''}` : e.entry.status === 'Removed' ? 'removed (no check-in)' : 'not checked in'}</span>
                    </span>
                    {m.stage === 'CheckIn' && !e.entry.checkedIn && e.entry.status !== 'Removed' && (
                      <Button size={40} variant="secondary" loading={busy === `ci-${e.entry.id}`} disabled={!!busy}
                        onClick={() => void run(`ci-${e.entry.id}`, () => engineApi.orgs.forceCheckIn(slug, t.id, e.entry.id), `${e.entry.name} checked in`)}>Check in</Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        ) },
        { value: 'bracket', label: 'Bracket', content: m.bracket.matches.length ? <BracketView bracket={m.bracket} /> : <Panel><p className="text-sm text-chalk-muted">The bracket is drawn when the tournament goes live.</p></Panel> },
        { value: 'disputes', label: `Disputes (${m.disputes.length})`, content: <Panel><DisputeList rows={m.disputes} empty="No disputes." /></Panel> },
        ...(m.stage === 'Completed' || m.stage === 'Cancelled' ? [] : [{ value: 'edit', label: 'Edit', content: <TournamentEditor key={t.id} slug={slug} manage={m} onSaved={() => setTab('entries')} /> }]),
      ]} />
    </div>
  )
}
