'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AccountGate, DashTitle, Panel } from '@/components/dashboard/DashKit'
import { Chip } from '@/components/ui/Chip'
import SlideToConfirm from '@/components/ui/SlideToConfirm'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import Countdown from '@/components/compete/Countdown'
import EvidencePicker from '@/components/compete/EvidencePicker'
import { matchBadge } from '@/components/compete/Bracket'
import { formatDate } from '@/components/site/Player'
import { ApiError, type EntryRef, type MatchRoom } from '@/lib/api/client'
import { useMatchEvidence, useMatchRoom, useOpenDispute, useReportReady, useSubmitResult } from '@/lib/api/queries'
import { useRealtimeGroup } from '@/lib/api/realtime'
import { cn } from '@/lib/cn'

// C3 Match room (Prompt 6 A5–A7). Both captains report; matching scores confirm on their own. A single
// report stands once the response window passes. A mismatch, or a dispute with a reason, goes to a referee.

const finished = new Set<string | null>(['Confirmed', 'Ruled', 'Walkover', 'DoubleDisqualified'])
const clipHosts = 'YouTube, Twitch, TikTok or another allowed host'

function errorText(e: unknown) {
  return e instanceof Error ? e.message : 'Something went wrong. Please try again.'
}

function Scoreboard({ m }: { m: MatchRoom }) {
  const side = (e: EntryRef | null, slot: number, align: 'left' | 'right') => (
    <div className={cn('min-w-0', align === 'right' && 'text-right')}>
      <div className="ink-display truncate text-[22px] leading-none">{e?.name ?? 'TBD'}</div>
      <div className="tabular mt-1 text-xs">{e ? `${e.seedElo.toLocaleString('en-NG')} ELO` : 'Waiting'}{m.mySlot === slot ? ' · You' : ''}</div>
    </div>
  )
  const score = m.scoreA != null && m.scoreB != null ? `${m.scoreA}–${m.scoreB}` : 'vs'
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 bg-chalk p-4 text-ink">
      {side(m.a, 1, 'left')}
      <div className="ink-display tabular text-[40px] leading-none">{score}</div>
      {side(m.b, 2, 'right')}
    </div>
  )
}

function ReportForm({ m, opponent }: { m: MatchRoom; opponent: EntryRef | null }) {
  const [outcome, setOutcome] = useState<'won' | 'lost' | null>(null)
  const [mine, setMine] = useState('')
  const [theirs, setTheirs] = useState('')
  const [evidence, setEvidence] = useState<string[]>([])
  const [clip, setClip] = useState('')
  const submit = useSubmitResult()
  const a = Number(mine), b = Number(theirs)
  const scored = mine !== '' && theirs !== '' && Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a <= 999 && b <= 999
  const consistent = scored && a !== b && (outcome === 'won' ? a > b : outcome === 'lost' ? a < b : false)
  const problem = !outcome ? 'Pick whether you won or lost.'
    : !scored ? 'Enter both scores.'
    : !consistent ? (a === b ? 'Draws are not allowed. Play it out.' : outcome === 'won' ? 'You won, so your score must be higher.' : 'You lost, so their score must be higher.')
    : evidence.length === 0 ? 'Add a screenshot of the final scoreboard.'
    : null

  async function send() {
    try {
      const room = await submit.mutateAsync({ id: m.id, scoreFor: a, scoreAgainst: b, evidencePublicIds: evidence, clipUrl: clip.trim() || undefined })
      toast({
        title: room.status === 'Confirmed' ? 'Result confirmed' : room.status === 'Disputed' ? 'Scores do not match' : 'Result submitted',
        description: room.status === 'Confirmed' ? 'Both reports match. The bracket has moved on.' : room.status === 'Disputed' ? 'A referee will review both reports and the evidence.' : `${opponent?.name ?? 'Your opponent'} has ${m.responseWindowMinutes} minutes to confirm.`,
      })
    } catch (e) {
      toast({ title: errorText(e), variant: 'error' })
    }
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="report-h">
      <h2 id="report-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Report the result</h2>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Result">
        {(['won', 'lost'] as const).map(o => (
          <button key={o} type="button" role="radio" aria-checked={outcome === o} onClick={() => setOutcome(o)}
            className={cn('ink-focus min-h-14 rounded-ink text-[15px] font-extrabold uppercase', outcome === o ? 'border-2 border-yellow bg-yellow-tint' : 'border border-line bg-graphite')}>I {o}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {([['Your score', mine, setMine], [`${opponent?.name ?? 'Their'} score`, theirs, setTheirs]] as const).map(([label, value, set]) => (
          <label key={label} className="flex min-w-0 flex-col gap-1.5 text-[13px] font-semibold">
            <span className="truncate">{label}</span>
            <input value={value} onChange={e => set(e.target.value.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" pattern="[0-9]*" autoComplete="off"
              className="tabular min-h-12 rounded-ink border-2 border-line bg-ink px-3.5 text-base text-chalk focus:border-yellow focus:outline-none" />
          </label>
        ))}
      </div>
      <EvidencePicker matchId={m.id} onChange={setEvidence} disabled={submit.isPending} />
      <label className="flex flex-col gap-1.5 text-[13px] font-semibold">Clip link <span className="font-normal text-muted">(optional: {clipHosts})</span>
        <input value={clip} onChange={e => setClip(e.target.value)} type="url" inputMode="url" placeholder="https://" className="min-h-12 rounded-ink border-2 border-line bg-ink px-3.5 text-base text-chalk focus:border-yellow focus:outline-none" />
      </label>
      {problem && (outcome || mine || theirs) && <p className="text-sm text-chalk-muted" aria-live="polite">{problem}</p>}
      <SlideToConfirm label={submit.isPending ? 'Submitting…' : 'Slide to submit result'} disabled={!!problem || submit.isPending} onConfirm={() => void send()} />
      <p className="text-xs leading-normal text-muted">Both captains report. If the scores match, the result is confirmed and the bracket moves on. If not, a referee reviews the evidence.</p>
    </section>
  )
}

function DisputeForm({ m }: { m: MatchRoom }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const dispute = useOpenDispute()
  const text = reason.trim()
  async function send() {
    try {
      await dispute.mutateAsync({ id: m.id, reason: text })
      toast({ title: 'Dispute opened', description: 'A referee rules within 2 hours.' })
      setOpen(false)
    } catch (e) {
      toast({ title: errorText(e), variant: 'error' })
    }
  }
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="ink-focus min-h-touch w-full text-center text-sm font-bold text-error">Open a dispute</button>
  return (
    <section className="flex flex-col gap-2 border border-line bg-graphite p-4" aria-labelledby="dispute-h">
      <h2 id="dispute-h" className="text-sm font-bold">What is wrong with their report?</h2>
      <textarea value={reason} onChange={e => setReason(e.target.value.slice(0, 500))} rows={4} placeholder="For example: the scoreboard shows 2–1 to us, not 1–2."
        className="rounded-ink border-2 border-line bg-ink p-3 text-base text-chalk focus:border-yellow focus:outline-none" />
      <div className="tabular flex justify-between text-xs text-muted"><span>At least 10 characters. Both sides and the referee see it.</span><span>{text.length}/500</span></div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setOpen(false)} className="ink-focus min-h-12 rounded-ink border border-line text-sm font-bold uppercase">Back</button>
        <button type="button" disabled={text.length < 10 || dispute.isPending} onClick={() => void send()} className="ink-focus min-h-12 rounded-ink border-2 border-chalk text-sm font-bold uppercase disabled:opacity-50">{dispute.isPending ? 'Sending…' : 'Send to a referee'}</button>
      </div>
    </section>
  )
}

function EvidenceList({ m }: { m: MatchRoom }) {
  const any = m.submissions.some(s => s.evidenceCount > 0)
  const { data, isLoading } = useMatchEvidence(m.id, m.canViewEvidence && any)
  if (!m.canViewEvidence || !any) return null
  const sideName = (entryId: string) => (m.a?.id === entryId ? m.a?.name : m.b?.name) ?? 'Player'
  return (
    <Panel title="Evidence">
      {isLoading ? <Skeleton className="h-32" label="Loading evidence" /> : (
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {(data ?? []).map(e => (
            <li key={e.id} className="min-w-0 border border-line">
              <a href={e.url ?? undefined} target="_blank" rel="noopener noreferrer" className="ink-focus block">
                {/* Short-lived signed link to private storage (not optimisable by next/image). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={e.url ?? undefined} alt={`Screenshot from ${sideName(e.entryId)}`} className="aspect-video w-full bg-ink object-cover" />
                <span className="block truncate px-2 py-1.5 text-xs text-chalk-muted">{sideName(e.entryId)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted">Links expire after a few minutes and refresh on their own.</p>
    </Panel>
  )
}

function Room({ id }: { id: string }) {
  const { data: m, isLoading, isError, error, refetch } = useMatchRoom(id)
  const ready = useReportReady()
  useRealtimeGroup('Match', id, !!m)
  useRealtimeGroup('Tournament', m?.tournamentId, !!m)

  if (isLoading) return <div className="mx-auto flex max-w-[640px] flex-col gap-4"><Skeleton className="h-12 w-1/2" label="Loading match" /><Skeleton className="h-28" /><Skeleton className="h-64" /></div>
  if (isError || !m) {
    const missing = error instanceof ApiError && (error.status === 404 || error.status === 400)
    return (
      <div className="mx-auto max-w-[640px]">
        <DashTitle back="/dashboard/tournaments">Match room</DashTitle>
        {missing
          ? <EmptyState title="Match not found" body="Only the players in a match, its referee and the organisers can open its room." action={{ label: 'My tournaments', href: '/dashboard/tournaments' }} />
          : <ErrorState body="We could not load this match." action={{ label: 'Try again', onClick: () => void refetch() }} />}
      </div>
    )
  }

  const playing = m.mySlot === 1 || m.mySlot === 2
  const opponent = m.mySlot === 1 ? m.b : m.mySlot === 2 ? m.a : null
  const mine = m.submissions.find(s => s.mine)
  const theirs = m.submissions.find(s => !s.mine)
  const badge = matchBadge(m)
  const done = finished.has(m.status)
  const live = m.status === 'Ready' || m.status === 'Submitted'
  const winner = m.winnerEntryId === m.a?.id ? m.a : m.winnerEntryId === m.b?.id ? m.b : null
  const claim = (s: { scoreA: number; scoreB: number }) => `${m.a?.name ?? 'A'} ${s.scoreA}–${s.scoreB} ${m.b?.name ?? 'B'}`
  const myReady = m.mySlot === 1 ? m.readyAAt : m.mySlot === 2 ? m.readyBAt : null

  async function reportReady() {
    try { await ready.mutateAsync(m!.id); toast({ title: "You're marked ready" }) } catch (e) { toast({ title: errorText(e), variant: 'error' }) }
  }

  return (
    <div className="mx-auto max-w-[640px]">
      <DashTitle back={`/compete/${m.tournamentId}`} aside={live ? <Chip tone="live" pulse>Live</Chip> : badge ? <Chip tone={badge.tone}>{badge.label}</Chip> : undefined}>Match room</DashTitle>
      <div className="flex flex-col gap-4">
        <Scoreboard m={m} />
        <p className="tabular text-[13px] text-chalk-muted">
          {m.tournamentTitle} · {m.roundLabel} · <Link href={`/compete/${m.tournamentId}`} className="ink-focus font-semibold text-chalk underline underline-offset-2">Bracket</Link>
        </p>

        {m.status === 'Pending' && <EmptyState title="Waiting for your opponent" body="This match opens when the previous round's result is in." />}

        {m.status === 'Ready' && playing && (
          <Panel title="Ready check">
            <ul className="tabular flex flex-col gap-1 text-sm">
              {[m.a, m.b].map((e, i) => {
                const at = i === 0 ? m.readyAAt : m.readyBAt
                return <li key={i} className="flex justify-between gap-3"><span className="truncate font-semibold">{e?.name ?? 'TBD'}</span><span className={at ? 'text-chalk' : 'text-muted'}>{at ? `Ready ${formatDate(at, true)}` : 'Not ready yet'}</span></li>
              })}
            </ul>
            {m.noShowDeadline && !(m.readyAAt && m.readyBAt) && (
              <p className="mt-3 text-sm text-chalk-muted">Report ready within <Countdown to={m.noShowDeadline} className="font-bold text-chalk" />. After that the organiser can award a walkover.</p>
            )}
            {m.canReady && !myReady && (
              <button type="button" disabled={ready.isPending} onClick={() => void reportReady()} className="ink-focus mt-3 min-h-12 w-full rounded-ink border-2 border-chalk text-sm font-bold uppercase disabled:opacity-50">{ready.isPending ? 'Please wait…' : "I'm ready"}</button>
            )}
          </Panel>
        )}

        {m.status === 'Submitted' && mine && !theirs && (
          <Panel title="Waiting for confirmation">
            <p className="text-sm">You reported <b className="tabular">{claim(mine)}</b>.</p>
            {m.responseDeadline && (
              <p className="mt-2 text-sm text-chalk-muted">{opponent?.name ?? 'Your opponent'} has <Countdown to={m.responseDeadline} className="font-bold text-chalk" /> to confirm or dispute. If they do not respond, your result stands as uncontested.</p>
            )}
          </Panel>
        )}

        {m.status === 'Submitted' && theirs && !mine && playing && (
          <Panel title={`${opponent?.name ?? 'Your opponent'} reported`}>
            <p className="tabular text-lg font-bold">{claim(theirs)}</p>
            {m.responseDeadline && <p className="mt-2 text-sm text-chalk-muted">Respond within <Countdown to={m.responseDeadline} className="font-bold text-chalk" /> or their result stands. Report your score below: if it matches, the result is confirmed.</p>}
          </Panel>
        )}

        {m.canSubmit && <ReportForm m={m} opponent={opponent} />}
        {playing && !m.isCaptain && !done && <p className="text-sm text-chalk-muted">Your captain reports ready, the result and any dispute for your squad.</p>}
        {m.canDispute && <DisputeForm m={m} />}

        {m.status === 'Disputed' && m.dispute && (
          <Panel title="With a referee">
            <p className="text-sm">{m.dispute.automatic ? 'The two reports did not match.' : 'A dispute was opened.'} {m.dispute.referee?.handle ? `${m.dispute.referee.handle} is reviewing it.` : 'A referee will take it shortly.'}</p>
            {m.dispute.reason && <p className="mt-2 text-sm text-chalk-muted">&ldquo;{m.dispute.reason}&rdquo;</p>}
            <p className="mt-2 text-sm text-chalk-muted">Ruling due in <Countdown to={m.dispute.slaDeadline} className="font-bold text-chalk" />.</p>
          </Panel>
        )}

        {done && (
          <Panel title="Result">
            {m.status === 'DoubleDisqualified' ? <p className="text-sm">Neither side showed up. Both were disqualified.</p> : (
              <p className="text-sm"><b>{winner?.name ?? 'Winner'}</b> {m.status === 'Walkover' ? 'advance on a walkover: the other side did not show.' : 'won.'}</p>
            )}
            {m.uncontested && <p className="mt-2 text-sm text-chalk-muted">Confirmed uncontested: the other side did not respond in time. Uncontested results and walkovers do not change ELO.</p>}
            {m.status === 'Ruled' && m.dispute && (
              <div className="mt-3 border-l-4 border-yellow pl-3 text-sm">
                <div className="font-bold">Referee ruling{m.dispute.ruling === 'Replay' ? ': replay' : ''}{m.dispute.ruleApplied ? ` · ${m.dispute.ruleApplied}` : ''}</div>
                {m.dispute.rulingReason && <p className="mt-1 text-chalk-muted">{m.dispute.rulingReason}</p>}
              </div>
            )}
            <Link href={`/compete/${m.tournamentId}`} className="ink-focus mt-4 flex min-h-12 items-center justify-center rounded-ink bg-yellow text-sm font-bold uppercase tracking-[0.04em] text-ink">View bracket</Link>
          </Panel>
        )}

        {m.submissions.length > 0 && !playing && (
          <Panel title="Reports">
            <ul className="flex flex-col gap-2 text-sm">
              {m.submissions.map(s => <li key={s.id} className="tabular flex justify-between gap-3"><span className="truncate">{s.submittedBy ?? 'Captain'}</span><b>{claim(s)}</b></li>)}
            </ul>
          </Panel>
        )}

        {m.flags.length > 0 && (
          <Panel title="Flags for the referee">
            <ul className="flex flex-col gap-1.5 text-sm">{m.flags.map((f, i) => <li key={i}><b>{f.kind}</b> <span className="text-chalk-muted">{f.detail}</span></li>)}</ul>
            <p className="mt-2 text-xs text-muted">Flags inform the referee. They never decide a match.</p>
          </Panel>
        )}

        <EvidenceList m={m} />
      </div>
    </div>
  )
}

export default function MatchRoomView({ id }: { id: string }) {
  return <AccountGate title="Match room"><Room id={id} /></AccountGate>
}
