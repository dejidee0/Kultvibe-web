'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import BottomSheet from '@/components/ui/BottomSheet'
import Tabs from '@/components/ui/Tabs'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { Gutter, Meter, TileChip } from '@/components/site/Kit'
import { formatLabel, tournamentState } from '@/components/site/Cards'
import { WaitlistButton } from '@/components/site/GetInEarly'
import { PlayerAvatar, PlayerName, formatDate, placeLabel } from '@/components/site/Player'
import BracketView from '@/components/compete/Bracket'
import SquadPicker from '@/components/compete/SquadPicker'
import { RichText } from '@/lib/markdown'
import { ApiError } from '@/lib/api/client'
import { useBracket, useCheckIn, useRegisterForTournament, useTournament, useWithdrawFromTournament } from '@/lib/api/queries'
import { useRealtimeGroup } from '@/lib/api/realtime'
import { useSession, useStatThreshold } from '@/lib/auth/session'
import { entriesCopy } from '@/lib/figures'
import { scene } from '@/lib/media'

// Reference: TourneyMobile / TourneyDesktop. Real tournament from /api/tournaments/{id}.
// Registration is free and closes at the deadline or when every place is taken.
// Prompt 6: live bracket tab (pushes for signed-in viewers, polling for visitors), check-in and squads.

function Prose({ text, empty }: { text: string | null | undefined; empty: string }) {
  if (!text?.trim()) return <p className="text-chalk-muted">{empty}</p>
  return <div className="max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-chalk-muted">{text}</div>
}

export default function TournamentDetailClient({ id }: { id: string }) {
  const pathname = usePathname()
  const [tab, setTab] = useState<string | null>(null)
  const [waitlistOpen, setWaitlistOpen] = useState(false)
  const [squadOpen, setSquadOpen] = useState(false)
  const { status } = useSession()
  const entriesMin = useStatThreshold('TournamentEntries')
  const { data: t, isLoading, isError, error, refetch } = useTournament(id)
  const register = useRegisterForTournament()
  const withdraw = useWithdrawFromTournament()
  const checkIn = useCheckIn()
  const bracket = useBracket(id, t?.stage)
  useRealtimeGroup('Tournament', id, !!t)

  if (isLoading || status === 'loading') return <Gutter className="flex flex-col gap-4 py-16"><Skeleton className="h-16 w-2/3" label="Loading tournament" /><Skeleton className="h-64" /></Gutter>
  if (isError || !t) {
    const missing = error instanceof ApiError && (error.status === 404 || error.status === 400)
    return (
      <Gutter className="py-16">
        {missing
          ? <EmptyState title="Tournament not found" body="It may have been removed, or the link is wrong." action={{ label: 'All tournaments', href: '/compete' }} />
          : <ErrorState body="We could not load this tournament." action={{ label: 'Try again', onClick: () => void refetch() }} />}
      </Gutter>
    )
  }

  const state = tournamentState(t)
  const left = Math.max(0, t.capacity - t.registeredCount)
  const entries = entriesCopy(t, entriesMin)
  const busy = register.isPending || withdraw.isPending || checkIn.isPending
  const squad = t.entryType === 'Squad'

  async function act(kind: 'register' | 'withdraw' | 'check-in') {
    try {
      if (kind === 'register') { await register.mutateAsync(id); toast({ title: "You're registered", description: `We'll remind you before ${t!.title} starts.` }) }
      else if (kind === 'check-in') { await checkIn.mutateAsync(id); toast({ title: "You're checked in", description: 'The bracket is drawn when the tournament goes live.' }) }
      else { await withdraw.mutateAsync(id); toast({ title: 'Registration cancelled', variant: 'info' }) }
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Something went wrong. Please try again.', variant: 'error' })
    }
  }

  let action: React.ReactNode
  if (status === 'disabled') {
    action = <button type="button" onClick={() => setWaitlistOpen(true)} className="ink-focus ink-arena-cut min-h-14 bg-yellow pr-4 text-base font-extrabold uppercase tracking-[0.04em] text-ink hover:brightness-110">Register</button>
  } else if (status !== 'signed-in') {
    action = <Link href={`/login?returnTo=${encodeURIComponent(pathname)}`} className="ink-focus ink-arena-cut flex min-h-14 items-center justify-center bg-yellow pr-4 text-base font-extrabold uppercase tracking-[0.04em] text-ink">Log in to register</Link>
  } else if (t.isRegistered && t.canCheckIn) {
    action = (
      <>
        <button type="button" disabled={busy} onClick={() => void act('check-in')} className="ink-focus ink-arena-cut min-h-14 bg-yellow pr-4 text-base font-extrabold uppercase tracking-[0.04em] text-ink hover:brightness-110 disabled:opacity-60">{checkIn.isPending ? 'Checking in…' : squad ? 'Check in squad' : 'Check in'}</button>
        <p className="text-xs text-chalk-muted">Check-in closes when the tournament starts, {formatDate(t.startsAt, true)}. Anyone not checked in is removed before the draw.</p>
      </>
    )
  } else if (t.isRegistered && t.myEntry && (t.stage === 'CheckIn' || t.stage === 'Live')) {
    action = (
      <>
        <div role="status" className="flex min-h-12 items-center justify-center rounded-ink border-2 border-yellow text-sm font-bold uppercase text-yellow">
          {t.stage === 'Live' ? (t.myEntry.status === 'Eliminated' ? 'Knocked out' : t.myEntry.status === 'Champion' ? 'Champion' : "You're in the bracket") : t.myEntry.checkedIn ? "You're checked in" : 'Your captain checks you in'}
        </div>
        {t.stage === 'Live' && <Link href="/dashboard/tournaments" className="ink-focus flex min-h-12 items-center justify-center rounded-ink border border-line text-sm font-bold uppercase">My matches</Link>}
      </>
    )
  } else if (t.isRegistered) {
    action = (
      <>
        <div role="status" className="flex min-h-12 items-center justify-center rounded-ink border-2 border-yellow text-sm font-bold uppercase text-yellow">You&apos;re registered</div>
        {t.registrationOpen || (t.status === 'Open' && new Date(t.registrationDeadline) > new Date())
          ? <button type="button" disabled={busy} onClick={() => void act('withdraw')} className="ink-focus min-h-12 rounded-ink border border-line text-sm font-bold uppercase disabled:opacity-60">{withdraw.isPending ? 'Please wait…' : 'Cancel registration'}</button>
          : null}
      </>
    )
  } else if (t.registrationOpen && squad) {
    action = <button type="button" onClick={() => setSquadOpen(true)} className="ink-focus ink-arena-cut min-h-14 bg-yellow pr-4 text-base font-extrabold uppercase tracking-[0.04em] text-ink hover:brightness-110">Register squad</button>
  } else if (t.registrationOpen) {
    action = <button type="button" disabled={busy} onClick={() => void act('register')} className="ink-focus ink-arena-cut min-h-14 bg-yellow pr-4 text-base font-extrabold uppercase tracking-[0.04em] text-ink hover:brightness-110 disabled:opacity-60">{register.isPending ? 'Registering…' : 'Register free'}</button>
  } else {
    action = <div className="flex min-h-12 items-center justify-center rounded-ink bg-line text-sm font-bold uppercase text-muted">{state.label}</div>
  }

  const facts: [string, string][] = [
    ['Format', formatLabel(t.format)],
    ...(squad ? [['Entry', `Squads of ${t.teamSize}`] as [string, string]] : []),
    ['Starts', formatDate(t.startsAt, true)],
    ...(t.checkInAt ? [['Check-in', formatDate(t.checkInAt, true)] as [string, string]] : []),
    ['Registration closes', formatDate(t.registrationDeadline, true)],
    ...(t.platform ? [['Platform', t.platform] as [string, string]] : []),
    ['Minimum ELO', t.minElo ? t.minElo.toLocaleString('en-NG') : 'None'],
  ]
  const hasPrize = !!t.prizeDescription || t.prizeBreakdown.length > 0
  const overview = (
    <div className="flex flex-col gap-8">
      {t.placements.length > 0 && (
        <section aria-labelledby="podium-h" data-podium>
          <h2 id="podium-h" className="ink-display text-[28px] lg:text-[32px]">Winners</h2>
          <ol className="mt-3 grid gap-2 sm:grid-cols-3">
            {t.placements.map(pl => (
              <li key={pl.place} className={`flex min-h-16 min-w-0 items-center gap-3 bg-graphite px-4 py-3 ${pl.place === 1 ? 'border-2 border-yellow' : 'border border-line'}`}>
                <span className="ink-display tabular text-[28px] text-yellow">{placeLabel(pl.place)}</span>
                <PlayerAvatar player={pl.player} /><PlayerName player={pl.player} badge="compact" className="min-w-0" />
              </li>
            ))}
          </ol>
        </section>
      )}
      <dl className="tabular grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3">
        {facts.map(([k, v]) => (
          <div key={k} className="bg-graphite p-4"><dt className="text-xs text-muted">{k}</dt><dd className="mt-1 text-[15px] font-bold">{v}</dd></div>
        ))}
      </dl>
      {hasPrize && (
        <section aria-labelledby="prize-h">
          <h2 id="prize-h" className="ink-display text-[28px] lg:text-[32px]">Prize</h2>
          {t.prizeBreakdown.length > 0 && (
            <ul data-prize-breakdown className="tabular mt-2 flex flex-col gap-1.5">
              {t.prizeBreakdown.map(line => <li key={line} className="border-l-4 border-yellow bg-graphite px-4 py-2.5 text-[15px] font-bold">{line}</li>)}
            </ul>
          )}
          {t.prizeDescription && <p className="mt-2 text-[15px] text-chalk-muted">{t.prizeDescription}</p>}
        </section>
      )}
      {(t.sponsorName || t.sponsorLogoUrl) && (
        <section aria-label="Sponsor" className="flex items-center gap-4 border border-line bg-graphite p-4">
          {t.sponsorLogoUrl && <Image src={t.sponsorLogoUrl} alt={t.sponsorName ? `${t.sponsorName} logo` : 'Sponsor logo'} width={96} height={48} unoptimized className="h-12 w-auto max-w-[120px] object-contain" />}
          <div className="text-sm text-chalk-muted">Sponsored by <span className="font-bold text-chalk">{t.sponsorName ?? 'our partner'}</span></div>
        </section>
      )}
      <section aria-labelledby="sched-h"><h2 id="sched-h" className="ink-display text-[28px] lg:text-[32px]">Schedule</h2><div className="mt-2"><Prose text={t.schedule} empty="The schedule is posted before the start." /></div></section>
    </div>
  )

  const spots = (
    <div data-spots-left className="tabular mb-3 flex items-center justify-between gap-3 text-sm">
      <span className="text-chalk-muted">{entries.taken}</span>
      <span className={entries.full ? 'font-bold text-error' : 'font-bold text-yellow'}>{entries.spots}</span>
    </div>
  )
  const players = t.players.length ? (
    <>{spots}<ol className="flex flex-col gap-2">
      {t.players.map((p, i) => (
        <li key={p.handle} className="tabular flex min-h-12 items-center gap-3 bg-graphite px-4">
          <span className="ink-display w-7 text-xl text-yellow">{i + 1}</span><PlayerAvatar player={p} /><PlayerName player={p} badge="compact" />
        </li>
      ))}
    </ol></>
  ) : <>{spots}<EmptyState title="No players yet" body="Be the first to register." /></>

  const b = bracket.data
  const bracketTab = bracket.isLoading ? <Skeleton className="h-64" label="Loading bracket" />
    : bracket.isError ? <ErrorState body="We could not load the bracket." action={{ label: 'Try again', onClick: () => void bracket.refetch() }} />
    : !b?.drawn ? (
      <EmptyState title="Bracket not drawn yet" body={t.stage === 'Cancelled' ? 'This tournament was cancelled.' : `Seeded by ELO when the tournament goes live${t.checkInWindowMinutes ? `. Check-in opens ${formatDate(t.checkInOpensAt, true)}` : ''}.`} />
    ) : <BracketView bracket={b} matchHref={m => `/dashboard/matches/${m.id}`} />

  const results = t.matches.filter(m => !m.isReversal).length ? (
    <ol className="flex flex-col gap-2">
      {t.matches.filter(m => !m.isReversal).map(m => (
        <li key={m.id} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 bg-graphite px-4 py-3 text-sm">
          <PlayerName player={m.playerA} badge="compact" className="max-w-[40%]" />
          <span className="tabular font-bold">{m.scoreA ?? '–'} : {m.scoreB ?? '–'}</span>
          <PlayerName player={m.playerB} badge="compact" className="max-w-[40%]" />
          <span className="ml-auto text-xs text-muted">{m.reversed ? 'Corrected' : `${m.winnerHandle} won`}</span>
        </li>
      ))}
    </ol>
  ) : <EmptyState title="No results yet" body="Results appear here as referees record them." />

  return (
    <>
      <section className="relative overflow-hidden">
        <Image src={scene(0)} alt="" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,13,.45),#0C0C0D_92%)]" />
        <Gutter className="relative flex flex-col gap-3 pb-8 pt-6 lg:pb-12 lg:pt-10">
          <Link href="/compete" className="ink-focus flex min-h-touch w-fit items-center text-sm font-semibold text-chalk-muted hover:text-chalk">← All tournaments</Link>
          <div className="mt-24 flex flex-wrap gap-2 lg:mt-32">
            <TileChip tone={state.tone}>{state.label}</TileChip><TileChip tone="dark">{t.game}</TileChip>{t.city && <TileChip tone="dark">{t.city}</TileChip>}
          </div>
          <h1 className="ink-display break-words text-[44px] lg:text-[96px]">{t.title}</h1>
          {t.organisationName && <p className="text-sm text-chalk-muted">Hosted by <b className="text-chalk">{t.organisationName}</b></p>}
        </Gutter>
      </section>

      <Gutter className="grid gap-8 pb-16 lg:grid-cols-[1fr_380px] lg:gap-12 lg:pb-[88px]">
        <div className="min-w-0">
          {/* Live or finished: wait for the bracket so the first tab (and the tab list) never changes under the reader. */}
          {(t.stage === 'Live' || t.stage === 'Completed') && bracket.isLoading ? <Skeleton className="h-64" label="Loading bracket" /> : (
          <Tabs label="Tournament sections" value={tab ?? (b?.drawn && (t.stage === 'Live' || t.stage === 'Completed') ? 'bracket' : 'overview')} onChange={setTab} tabs={[
            { value: 'overview', label: 'Overview', content: overview },
            { value: 'bracket', label: 'Bracket', content: bracketTab },
            { value: 'players', label: `${squad ? 'Squads' : 'Players'} (${t.registeredCount})`, content: players },
            ...(b?.drawn ? [] : [{ value: 'results', label: 'Results', content: results }]),
            { value: 'rules', label: 'Rules', content: t.rules?.trim() ? <RichText text={t.rules} /> : <p className="text-chalk-muted">Rules are posted before the start.</p> },
          ]} />
          )}
        </div>

        <aside aria-label="Registration" className="flex h-fit flex-col gap-4 border border-line bg-graphite p-5 lg:sticky lg:top-28 lg:p-6">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Entry</div>
          <div className="ink-display tabular text-[56px] leading-none">Free</div>
          {entries.shown && <Meter value={(t.registeredCount / Math.max(1, t.capacity)) * 100} track="bg-line" fill="bg-yellow" label={entries.taken} />}
          <div className="tabular text-sm text-chalk-muted">{entries.taken}{t.registrationOpen && entries.shown ? ` · ${left} left` : ''}</div>
          {action}
          {t.communityLink
            ? <a data-community-link href={t.communityLink} target="_blank" rel="noopener noreferrer" className="ink-focus flex min-h-12 items-center justify-center rounded-ink border-2 border-chalk text-sm font-bold uppercase tracking-[0.04em]">{/discord/i.test(t.communityLink) ? 'Join the Discord' : 'Join the WhatsApp group'}</a>
            : t.hasCommunityLink && <p className="text-xs text-chalk-muted">Registered players get the group chat link here.</p>}
          <p className="text-xs leading-normal text-muted">Registration closes {formatDate(t.registrationDeadline, true)} or when every place is taken.{t.minElo ? ` Needs ${t.minElo.toLocaleString('en-NG')} ELO in ${t.game}.` : ''}</p>
        </aside>
      </Gutter>

      {squad && status === 'signed-in' && <SquadPicker open={squadOpen} onClose={() => setSquadOpen(false)} tournament={t} />}
      <BottomSheet open={waitlistOpen} onClose={() => setWaitlistOpen(false)} title="Registration opens with accounts">
        <div className="flex flex-col gap-4 pb-2">
          <p className="text-[15px] leading-relaxed text-chalk-muted">Accounts open soon. Join the waitlist and we will email you the moment you can register.</p>
          <WaitlistButton size="md">Join the waitlist</WaitlistButton>
        </div>
      </BottomSheet>
    </>
  )
}
