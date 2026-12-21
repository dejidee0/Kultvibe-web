'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AccountGate, Panel } from '@/components/dashboard/DashKit'
import MfaGate from '@/components/dashboard/MfaGate'
import Countdown from '@/components/compete/Countdown'
import Button from '@/components/ui/Button'
import { Chip, FilterChips } from '@/components/ui/Chip'
import Input from '@/components/ui/Input'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { FormError } from '@/components/auth/AuthFrame'
import { DisputeList, Textarea } from '@/components/org/OrgViews'
import { Figure, errorText, isMissing } from '@/components/org/OrgKit'
import { engineApi, type DisputeDetail, type EntryRef } from '@/lib/api/client'
import { useDisputeDetail, useRefereeCases, useRefereeHistory, useRefereeQueue } from '@/lib/api/queries'
import { useRealtimeGroup } from '@/lib/api/realtime'
import { useMe } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { formatLagos } from '@/lib/lagos'

// Referee desk (H-series boards). Referee role plus MFA; the API also refuses rulings on a
// referee's own or a teammate's match, and anti-cheat flags are shown here only.

const nav = [
  { href: '/referee', label: 'Queue' },
  { href: '/referee/cases', label: 'My cases' },
  { href: '/referee/history', label: 'History' },
]

function Desk({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? ''
  const { data: me, isLoading } = useMe()
  useRealtimeGroup('Referees', null, !!me?.roles?.some(r => r === 'Referee' || r === 'Admin'))
  if (isLoading) return <Skeleton className="h-40" label="Loading" />
  if (!me?.roles?.some(r => r === 'Referee' || r === 'Admin')) {
    return <div className="mx-auto max-w-[640px]"><EmptyState title="Referees only" body="KultVibe grants referee access to trusted players. Ask an admin if you should have it." action={{ label: 'Back to dashboard', href: '/dashboard' }} /></div>
  }
  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="mb-4">
        <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Referee</div>
        <div className="text-lg font-bold">{me.handle}</div>
      </div>
      <nav aria-label="Referee sections" className="no-scrollbar -mx-5 mb-5 flex gap-1 overflow-x-auto border-b border-line px-5 md:mx-0 md:px-0">
        {nav.map(n => {
          const active = n.href === '/referee' ? pathname === '/referee' || pathname.startsWith('/referee/disputes') : pathname.startsWith(n.href)
          return (
            <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined}
              className={cn('ink-focus flex min-h-11 flex-none items-center border-b-2 px-3 text-sm font-bold uppercase tracking-[0.04em]', active ? 'border-yellow text-chalk' : 'border-transparent text-muted hover:text-chalk')}>
              {n.label}
            </Link>
          )
        })}
      </nav>
      <MfaGate>{children}</MfaGate>
    </div>
  )
}

export function RefereeFrame({ children }: { children: ReactNode }) {
  return <AccountGate title="Referee"><Desk>{children}</Desk></AccountGate>
}

/** H1 /referee: open disputes ordered by SLA time left. */
export function RefereeQueueView() {
  const router = useRouter()
  const client = useQueryClient()
  const [game, setGame] = useState('all')
  const [claiming, setClaiming] = useState<string | null>(null)
  const { data, isLoading, isError, refetch } = useRefereeQueue(game === 'all' ? undefined : game)
  async function take(id: string) {
    setClaiming(id)
    try {
      await engineApi.referee.claim(id)
      await client.invalidateQueries({ queryKey: ['referee'] })
      router.push(`/referee/disputes/${id}`)
    } catch (err) { toast({ title: errorText(err), variant: 'error' }); setClaiming(null) }
  }
  return (
    <div className="flex flex-col gap-5">
      <h1 className="ink-display text-[36px] lg:text-[48px]">Dispute queue</h1>
      <FilterChips label="Game" value={game} onChange={setGame} options={[{ value: 'all', label: 'All games' }, ...brand.games.map(g => ({ value: g, label: g }))]} />
      {isLoading ? <Skeleton className="h-40" label="Loading the queue" />
        : isError || !data ? <ErrorState body="We could not load the queue." action={{ label: 'Try again', onClick: () => void refetch() }} />
        : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <Figure label="Open" value={data.open} note={data.overdue ? `${data.overdue} overdue` : 'none overdue'} tone={data.overdue ? 'error' : undefined} />
              <Figure label="Ruled today" value={data.ruledToday} note={data.averageMinutesToday != null ? `avg ${Math.round(data.averageMinutesToday)} min` : undefined} />
            </div>
            {data.items.length === 0 ? <EmptyState title="Queue is clear" body="New disputes appear here the moment a player raises one." /> : (
              <ul className="flex flex-col gap-3">
                {data.items.map(d => (
                  <li key={d.id} className="flex flex-col gap-3 border border-line bg-graphite p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="break-words font-bold">{d.matchLabel}</div>
                      <div className="tabular text-xs text-chalk-muted">{d.game} · {d.tournamentTitle} · {d.roundLabel}{d.organisationName ? ` · ${d.organisationName}` : ''}</div>
                      <div className="mt-1 line-clamp-2 text-sm text-chalk-muted">{d.automatic ? 'Scores did not match' : d.reason}</div>
                      {d.flagCount > 0 && <Chip className="mt-2 text-[10px]">{d.flagCount === 1 ? '1 anti-cheat flag' : `${d.flagCount} anti-cheat flags`}</Chip>}
                    </div>
                    <div className="flex flex-none items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="text-right">
                        <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Respond in</div>
                        <Countdown to={d.slaDeadline} className="ink-display text-2xl" />
                      </div>
                      {d.status === 'Open'
                        ? <Button size={40} loading={claiming === d.id} disabled={!!claiming} onClick={() => void take(d.id)}>Take case</Button>
                        : <Link href={`/referee/disputes/${d.id}`} className="ink-focus flex min-h-11 items-center rounded-ink border border-line px-4 text-xs font-bold uppercase">{d.referee ? `With ${d.referee.handle}` : 'Open'}</Link>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
    </div>
  )
}

/** /referee/cases: disputes I have claimed and not yet ruled. */
export function RefereeCasesView() {
  const { data, isLoading, isError, refetch } = useRefereeCases()
  return (
    <div className="flex flex-col gap-5">
      <h1 className="ink-display text-[36px] lg:text-[48px]">My cases</h1>
      {isLoading ? <Skeleton className="h-40" label="Loading your cases" />
        : isError || !data ? <ErrorState body="We could not load your cases." action={{ label: 'Try again', onClick: () => void refetch() }} />
        : <Panel><DisputeList rows={data} hrefFor={d => `/referee/disputes/${d.id}`} empty="No open cases. Take one from the queue." /></Panel>}
    </div>
  )
}

/** H4 /referee/history: my rulings. */
export function RefereeHistoryView() {
  const { data, isLoading, isError, refetch } = useRefereeHistory()
  return (
    <div className="flex flex-col gap-5">
      <h1 className="ink-display text-[36px] lg:text-[48px]">Ruling history</h1>
      {isLoading ? <Skeleton className="h-40" label="Loading your rulings" />
        : isError || !data ? <ErrorState body="We could not load your rulings." action={{ label: 'Try again', onClick: () => void refetch() }} />
        : (
          <Panel title={`${data.total} rulings`}>
            {data.items.length === 0 ? <p className="text-sm text-chalk-muted">No rulings yet.</p> : (
              <ul className="flex flex-col">
                {data.items.map(d => (
                  <li key={d.id} className="border-b border-line last:border-b-0">
                    <Link href={`/referee/disputes/${d.id}`} className="ink-focus flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="min-w-0"><span className="block break-words font-bold">{d.matchLabel}</span><span className="tabular block text-xs text-chalk-muted">{d.game} · {d.tournamentTitle} · {d.ruledAt ? formatLagos(d.ruledAt) : ''}</span></span>
                      <span className="tabular flex flex-none items-center gap-2 text-xs">
                        <Chip className="text-[10px]">{d.ruling ?? d.status}</Chip>
                        {d.minutesToRule != null && <span className={d.missedSla ? 'font-bold text-error' : 'text-muted'}>{d.minutesToRule} min</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
    </div>
  )
}

function Side({ entry, detail, label }: { entry: EntryRef | null; detail: DisputeDetail; label: string }) {
  const subs = detail.submissions.filter(s => s.entryId === entry?.id)
  const evidence = detail.evidence.filter(e => e.entryId === entry?.id)
  return (
    <section aria-label={`${label}: ${entry?.name ?? 'TBD'}`} className="min-w-0 border border-line bg-graphite p-4">
      <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{label}</div>
      <div className="break-words text-lg font-bold">{entry?.name ?? 'TBD'}</div>
      {entry?.members?.length ? <div className="text-xs text-muted">{entry.members.map(p => p.handle).join(', ')}</div> : null}
      {subs.length === 0 ? <p className="mt-3 text-sm text-chalk-muted">No report from this side.</p> : subs.map(s => (
        <div key={s.id} className="mt-3 border-t border-line pt-3">
          <div className="ink-display tabular text-[28px] leading-none">{s.scoreA}–{s.scoreB}</div>
          <div className="tabular text-xs text-muted">Reported {formatLagos(s.createdAt)}{s.submittedBy ? ` by ${s.submittedBy}` : ''} · {s.evidenceCount} screenshot{s.evidenceCount === 1 ? '' : 's'}</div>
          {s.clipUrl && <a href={s.clipUrl} target="_blank" rel="noopener noreferrer nofollow" className="ink-focus mt-1 inline-flex min-h-touch items-center text-sm font-bold text-yellow underline">Watch the clip</a>}
        </div>
      ))}
      {evidence.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {evidence.map((e, i) => (
            <li key={e.id} className="min-w-0 border border-line">
              <a href={e.url ?? undefined} target="_blank" rel="noopener noreferrer" className="ink-focus block">
                {/* Short-lived signed link to private storage. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={e.url ?? undefined} alt={`Evidence ${i + 1} from ${entry?.name ?? 'this side'}`} className="aspect-video w-full bg-ink object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function RulingForm({ d }: { d: DisputeDetail }) {
  const client = useQueryClient()
  const [ruling, setRuling] = useState<'Result' | 'Replay'>('Result')
  const [winner, setWinner] = useState<string>('')
  const [scoreA, setScoreA] = useState('')
  const [scoreB, setScoreB] = useState('')
  const [rule, setRule] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (ruling === 'Result' && !winner) { setError('Pick the winning side.'); return }
    if (reason.trim().length < 10) { setError('Give a reason for the ruling (10 to 500 characters).'); return }
    setError(null); setBusy(true)
    try {
      await engineApi.referee.rule(d.dispute.id, {
        ruling, winnerEntryId: ruling === 'Result' ? winner : null,
        scoreA: ruling === 'Result' && scoreA !== '' ? Number(scoreA) : null, scoreB: ruling === 'Result' && scoreB !== '' ? Number(scoreB) : null,
        ruleApplied: rule.trim() || null, reason: reason.trim(),
      })
      await client.invalidateQueries({ queryKey: ['referee'] })
      toast({ title: ruling === 'Result' ? 'Ruling sent: the result stands' : 'Ruling sent: the match is replayed' })
    } catch (err) { setError(errorText(err)) } finally { setBusy(false) }
  }
  const sides = [d.a, d.b].filter((x): x is EntryRef => !!x)
  return (
    <Panel title="Your ruling">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="mb-2 text-[13px] font-semibold">Decision</legend>
          {(['Result', 'Replay'] as const).map(r => (
            <label key={r} className={cn('flex min-h-12 cursor-pointer items-center gap-2 border px-3', ruling === r ? 'border-yellow' : 'border-line')}>
              <input type="radio" name="ruling" value={r} checked={ruling === r} onChange={() => setRuling(r)} className="h-5 w-5 accent-[#FFD800]" />
              <span className="text-sm font-bold">{r === 'Result' ? 'Set the result' : 'Replay the match'}</span>
            </label>
          ))}
        </fieldset>
        {ruling === 'Result' && (
          <>
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="mb-2 text-[13px] font-semibold">Winner</legend>
              {sides.map(s => (
                <label key={s.id} className={cn('flex min-h-12 cursor-pointer items-center gap-2 border px-3', winner === s.id ? 'border-yellow' : 'border-line')}>
                  <input type="radio" name="winner" value={s.id} checked={winner === s.id} onChange={() => setWinner(s.id)} className="h-5 w-5 accent-[#FFD800]" />
                  <span className="min-w-0 truncate text-sm font-bold">{s.name}</span>
                </label>
              ))}
            </fieldset>
            <div className="grid grid-cols-2 gap-3">
              <Input label={`${d.a?.name ?? 'Side A'} score (optional)`} type="number" inputMode="numeric" min={0} max={999} value={scoreA} onChange={e => setScoreA(e.target.value)} />
              <Input label={`${d.b?.name ?? 'Side B'} score (optional)`} type="number" inputMode="numeric" min={0} max={999} value={scoreB} onChange={e => setScoreB(e.target.value)} />
            </div>
          </>
        )}
        <Input label="Rule applied (optional)" value={rule} maxLength={120} onChange={e => setRule(e.target.value)} placeholder="Section 4.2: disconnects" />
        <Textarea label="Reason (both sides see it)" value={reason} maxLength={500} rows={4} onChange={e => setReason(e.target.value)} required />
        <FormError message={error} />
        <Button type="submit" loading={busy} className="sm:w-fit">Submit ruling</Button>
      </form>
    </Panel>
  )
}

/** H3 /referee/disputes/[id]: both sides side by side, evidence, flags, then the ruling. */
export function DisputeDetailView({ id }: { id: string }) {
  const client = useQueryClient()
  const { data: d, isLoading, isError, error, refetch } = useDisputeDetail(id)
  const [claiming, setClaiming] = useState(false)
  useRealtimeGroup('Dispute', id, !!d)
  if (isLoading) return <Skeleton className="h-60" label="Loading the dispute" />
  if (isError || !d) {
    return isMissing(error)
      ? <EmptyState title="Dispute not found" body="It may have been closed, or you cannot rule on it." action={{ label: 'Back to the queue', href: '/referee' }} />
      : <ErrorState body="We could not load this dispute." action={{ label: 'Try again', onClick: () => void refetch() }} />
  }
  const row = d.dispute
  const open = row.status === 'Open' || row.status === 'Claimed'
  async function take() {
    setClaiming(true)
    try { await engineApi.referee.claim(id); await client.invalidateQueries({ queryKey: ['referee'] }) }
    catch (err) { toast({ title: errorText(err), variant: 'error' }) } finally { setClaiming(false) }
  }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone={open ? 'brand' : 'neutral'}>{row.status === 'Claimed' ? 'Claimed' : row.status}</Chip>
          {open && <span className="tabular text-sm"><Countdown to={row.slaDeadline} className="font-bold" /> left</span>}
          {row.missedSla && <Chip tone="error">Missed SLA</Chip>}
        </div>
        <h1 className="ink-display mt-2 break-words text-[32px] leading-none lg:text-[48px]">{row.matchLabel}</h1>
        <p className="tabular mt-1 text-sm text-chalk-muted">{row.tournamentTitle} · {row.roundLabel} · {row.game}</p>
        <p className="mt-2 break-words text-sm">{row.automatic ? 'Raised automatically: the two score reports did not match.' : `Reason: ${row.reason}`}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Side entry={d.a} detail={d} label="Side A" />
        <Side entry={d.b} detail={d} label="Side B" />
      </div>
      <Panel title="Anti-cheat flags (referees only)">
        {d.flags.length === 0 ? <p className="text-sm text-chalk-muted">No flags on this match.</p> : (
          <ul className="flex flex-col gap-2">
            {d.flags.map((f, i) => <li key={`${f.kind}-${i}`} className="text-sm"><Chip className="mr-2 text-[10px]">{f.kind}</Chip>{f.detail}</li>)}
          </ul>
        )}
        <p className="mt-2 text-xs text-muted">Flags are signals (same image, same network or device), not proof. Weigh them with the evidence.</p>
      </Panel>
      {row.status === 'Open' && <Button onClick={() => void take()} loading={claiming} className="sm:w-fit">Take case</Button>}
      {d.canRule && <RulingForm d={d} />}
      {row.status === 'Claimed' && !d.canRule && <p className="text-sm text-chalk-muted">{row.referee ? `${row.referee.handle} has this case.` : 'Another referee has this case.'}</p>}
      {(row.status === 'Ruled' || row.status === 'Closed') && (
        <Panel title="Ruling">
          <p className="text-sm"><b>{row.ruling}</b>{d.scoreA != null && d.scoreB != null ? ` · ${d.scoreA}–${d.scoreB}` : ''}{d.ruleApplied ? ` · ${d.ruleApplied}` : ''}</p>
          {d.rulingReason && <p className="mt-1 break-words text-sm text-chalk-muted">{d.rulingReason}</p>}
          {row.referee && <p className="mt-1 text-xs text-muted">By {row.referee.handle}{row.ruledAt ? ` · ${formatLagos(row.ruledAt)}` : ''}</p>}
        </Panel>
      )}
    </div>
  )
}
