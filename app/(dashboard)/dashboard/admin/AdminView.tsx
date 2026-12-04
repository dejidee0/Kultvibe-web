'use client'

import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import Tabs from '@/components/ui/Tabs'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { FormError } from '@/components/auth/AuthFrame'
import { AccountGate, DashTitle, Panel } from '@/components/dashboard/DashKit'
import { formatLabel } from '@/components/site/Cards'
import { FoundingBadge, PlayerName, formatDate } from '@/components/site/Player'
import { api, type SaveTournamentRequest, type TournamentItem } from '@/lib/api/client'
import { useApiMutation, useTournaments } from '@/lib/api/queries'
import { useMe } from '@/lib/auth/session'
import { brand } from '@/lib/brand'

// Admin screens (Admin role only; the API enforces it too and audits every action):
// tournaments, results, users and roles, signups by source, Founding Members.

const btn = 'ink-focus min-h-12 rounded-ink px-5 text-sm font-bold uppercase disabled:opacity-60'
const errorText = (e: unknown) => e instanceof Error ? e.message : 'Something went wrong.'
const opts = (values: readonly string[]) => values.map(v => ({ value: v, label: formatLabel(v) }))
const formats = ['SingleElimination', 'DoubleElimination', 'RoundRobin', 'Swiss', 'League']
const statuses = ['Open', 'InProgress', 'Completed', 'Cancelled']
const roles = ['Admin', 'Referee', 'OrgAdmin', 'Streamer']

/** ISO (UTC) ⇄ the value a datetime-local input wants, in Lagos time (UTC+1, no DST). */
const toLocal = (iso: string) => new Date(Date.parse(iso) + 3600_000).toISOString().slice(0, 16)
const fromLocal = (local: string) => new Date(Date.parse(`${local}:00Z`) - 3600_000).toISOString()

type Form = { title: string; game: string; format: string; capacity: string; registrationDeadline: string; startsAt: string; minElo: string; prizeDescription: string; sponsorName: string; rules: string; schedule: string; city: string; status: string }
const blank = (): Form => {
  const in3 = new Date(Date.now() + 3 * 86400_000).toISOString()
  const in4 = new Date(Date.now() + 4 * 86400_000).toISOString()
  return { title: '', game: brand.games[0], format: 'SingleElimination', capacity: '16', registrationDeadline: toLocal(in3), startsAt: toLocal(in4), minElo: '', prizeDescription: '', sponsorName: '', rules: '', schedule: '', city: '', status: 'Open' }
}

function TournamentForm({ editing, onDone }: { editing: TournamentItem | null; onDone: () => void }) {
  const [f, setF] = useState<Form>(blank)
  const detail = useQuery({ queryKey: ['tournament', editing?.id, 'admin'], queryFn: () => api.tournament(editing!.id), enabled: !!editing })
  useEffect(() => {
    if (!editing) { setF(blank()); return }
    const d = detail.data
    setF({
      title: editing.title ?? '', game: editing.game ?? '', format: editing.format ?? 'SingleElimination', capacity: String(editing.capacity),
      registrationDeadline: toLocal(editing.registrationDeadline), startsAt: toLocal(editing.startsAt), minElo: editing.minElo ? String(editing.minElo) : '',
      prizeDescription: editing.prizeDescription ?? '', sponsorName: editing.sponsorName ?? '', rules: d?.rules ?? '', schedule: d?.schedule ?? '', city: editing.city ?? '', status: editing.status ?? 'Open',
    })
  }, [editing, detail.data])
  const save = useApiMutation((body: SaveTournamentRequest) => editing ? api.admin.updateTournament(editing.id, body) : api.admin.createTournament(body), [['tournaments'], ['tournament']])
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF(v => ({ ...v, [k]: e.target.value }))
  const area = (k: 'rules' | 'schedule', label: string) => (
    <div className="flex flex-col gap-2 font-inter">
      <label htmlFor={`t-${k}`} className="text-[13px] font-semibold">{label}</label>
      <textarea id={`t-${k}`} value={f[k]} onChange={set(k)} rows={4} maxLength={4000} className="rounded-ink border-2 border-line bg-ink px-3.5 py-3 text-base text-chalk focus:border-yellow focus:outline-none" />
    </div>
  )
  function submit(e: React.FormEvent) {
    e.preventDefault()
    save.mutate({
      title: f.title.trim(), game: f.game, format: f.format, capacity: Number(f.capacity),
      registrationDeadline: fromLocal(f.registrationDeadline), startsAt: fromLocal(f.startsAt),
      minElo: f.minElo ? Number(f.minElo) : null, prizeDescription: f.prizeDescription.trim() || null, sponsorName: f.sponsorName.trim() || null,
      rules: f.rules.trim() || null, schedule: f.schedule.trim() || null, city: f.city || null, status: editing ? f.status : undefined,
    }, { onSuccess: () => { toast({ title: editing ? 'Tournament updated' : 'Tournament created' }); onDone() } })
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Input label="Title" value={f.title} onChange={set('title')} required maxLength={120} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Game" value={f.game} onChange={set('game')} options={opts(brand.games)} />
        <Select label="Format" value={f.format} onChange={set('format')} options={opts(formats)} />
        <Input label="Capacity (players)" type="number" min={2} max={1024} value={f.capacity} onChange={set('capacity')} required />
        <Input label="Minimum ELO (optional)" type="number" min={0} max={4000} value={f.minElo} onChange={set('minElo')} />
        <Input label="Registration closes (Lagos time)" type="datetime-local" value={f.registrationDeadline} onChange={set('registrationDeadline')} required />
        <Input label="Starts (Lagos time)" type="datetime-local" value={f.startsAt} onChange={set('startsAt')} required />
        <Select label="City (optional)" value={f.city} onChange={set('city')} placeholder="Online / anywhere" options={opts(brand.cities)} />
        {editing && <Select label="Status" value={f.status} onChange={set('status')} options={opts(statuses)} />}
      </div>
      <Input label="Prize (text only, no money moves)" value={f.prizeDescription} onChange={set('prizeDescription')} maxLength={200} placeholder="Trophy and a feature on the home page" />
      <Input label="Sponsor (optional)" value={f.sponsorName} onChange={set('sponsorName')} maxLength={120} />
      {area('rules', 'Rules')}
      {area('schedule', 'Schedule')}
      <FormError message={save.error ? errorText(save.error) : null} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="submit" disabled={save.isPending} className={`${btn} bg-yellow text-ink`}>{save.isPending ? 'Saving…' : editing ? 'Save changes' : 'Create tournament'}</button>
        {editing && <button type="button" onClick={onDone} className={`${btn} border border-line`}>Cancel</button>}
      </div>
    </form>
  )
}

function TournamentsTab() {
  const { data, isLoading } = useTournaments({ status: 'all', pageSize: 50 })
  const [editing, setEditing] = useState<TournamentItem | null>(null)
  return (
    <div className="flex flex-col gap-4">
      <Panel title={editing ? `Edit: ${editing.title}` : 'Create a tournament'}><TournamentForm key={editing?.id ?? 'new'} editing={editing} onDone={() => setEditing(null)} /></Panel>
      <Panel title="All tournaments">
        {isLoading ? <Skeleton className="h-24" label="Loading" /> : !data?.items.length ? <p className="text-sm text-muted">None yet.</p> : (
          <ul className="flex flex-col">
            {data.items.map(t => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 last:border-b-0">
                <span className="min-w-0"><span className="block truncate font-semibold">{t.title}</span><span className="tabular block text-xs text-muted">{t.game} · {formatLabel(t.status)} · {t.registeredCount}/{t.capacity} · {formatDate(t.startsAt, true)}</span></span>
                <button type="button" onClick={() => { setEditing(t); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="ink-focus min-h-touch text-sm font-bold text-yellow">Edit</button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

function ResultsTab() {
  const { data: tournaments } = useTournaments({ status: 'all', pageSize: 50 })
  const [tournamentId, setTournamentId] = useState('')
  const tournament = tournaments?.items.find(t => t.id === tournamentId)
  const [game, setGame] = useState<string>(brand.games[0])
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [winner, setWinner] = useState<'A' | 'B'>('A')
  const [scoreA, setScoreA] = useState('')
  const [scoreB, setScoreB] = useState('')
  const matches = useQuery({ queryKey: ['admin', 'matches', tournamentId], queryFn: () => api.admin.matches(tournamentId || undefined) })
  const record = useApiMutation(api.admin.recordMatch, [['admin', 'matches'], ['leaderboard'], ['tournament'], ['player']])
  const reverse = useApiMutation(({ id, reason }: { id: string; reason: string }) => api.admin.reverseMatch(id, reason), [['admin', 'matches'], ['leaderboard'], ['tournament'], ['player']])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    record.mutate({
      tournamentId: tournamentId || null, game: tournament?.game ?? game, playerAHandle: a.trim(), playerBHandle: b.trim(),
      winnerHandle: (winner === 'A' ? a : b).trim(), scoreA: scoreA ? Number(scoreA) : null, scoreB: scoreB ? Number(scoreB) : null,
    }, { onSuccess: m => { toast({ title: 'Result recorded', description: `${m.playerA.handle} ${m.deltaA >= 0 ? '+' : ''}${m.deltaA}, ${m.playerB.handle} ${m.deltaB >= 0 ? '+' : ''}${m.deltaB}` }); setA(''); setB(''); setScoreA(''); setScoreB('') } })
  }

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Record a result">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Select label="Tournament" value={tournamentId} onChange={e => setTournamentId(e.target.value)} placeholder="Friendly / no tournament" options={(tournaments?.items ?? []).map(t => ({ value: t.id, label: `${t.title} (${t.game})` }))} />
          {!tournament && <Select label="Game" value={game} onChange={e => setGame(e.target.value)} options={opts(brand.games)} />}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Player A handle" value={a} onChange={e => setA(e.target.value)} required />
            <Input label="Player B handle" value={b} onChange={e => setB(e.target.value)} required />
            <Input label="Score A (optional)" type="number" min={0} value={scoreA} onChange={e => setScoreA(e.target.value)} />
            <Input label="Score B (optional)" type="number" min={0} value={scoreB} onChange={e => setScoreB(e.target.value)} />
          </div>
          <fieldset className="flex flex-col gap-2"><legend className="mb-1 text-[13px] font-semibold">Winner</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['A', 'B'] as const).map(side => (
                <label key={side} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-ink text-sm ${winner === side ? 'bg-chalk font-bold text-ink' : 'border border-line font-semibold'}`}>
                  <input type="radio" name="winner" className="sr-only" checked={winner === side} onChange={() => setWinner(side)} />{(side === 'A' ? a : b) || `Player ${side}`}
                </label>
              ))}
            </div>
          </fieldset>
          <FormError message={record.error ? errorText(record.error) : null} />
          <button type="submit" disabled={record.isPending} className={`${btn} bg-yellow text-ink`}>{record.isPending ? 'Saving…' : 'Record result'}</button>
          <p className="text-xs text-muted">Both ratings, the history and the audit log update in one step. Players are notified by email and in the app.</p>
        </form>
      </Panel>
      <Panel title="Recent results">
        {matches.isLoading ? <Skeleton className="h-24" label="Loading" /> : !matches.data?.items.length ? <p className="text-sm text-muted">No results recorded yet.</p> : (
          <ul className="flex flex-col">
            {matches.data.items.map(m => (
              <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-2 text-sm last:border-b-0">
                <PlayerName player={m.playerA} badge="none" link={false} className="max-w-[35%]" /><span className="tabular text-muted">{m.scoreA ?? '–'}:{m.scoreB ?? '–'}</span><PlayerName player={m.playerB} badge="none" link={false} className="max-w-[35%]" />
                <span className="text-xs text-muted">{m.isReversal ? 'Correction' : m.reversed ? 'Reversed' : `${m.winnerHandle} won · ${formatDate(m.playedAt)}`}</span>
                {!m.isReversal && !m.reversed && (
                  <button type="button" disabled={reverse.isPending} className="ink-focus ml-auto min-h-touch text-xs font-bold uppercase text-yellow"
                    onClick={() => { const reason = window.prompt('Why is this result being reversed? (saved in the audit log)'); if (reason?.trim()) reverse.mutate({ id: m.id, reason: reason.trim() }, { onSuccess: () => toast({ title: 'Result reversed' }), onError: e => toast({ title: errorText(e), variant: 'error' }) }) }}>
                    Reverse
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

function UsersTab() {
  const { data: me } = useMe()
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  useEffect(() => { const t = setTimeout(() => setQ(text.trim()), 300); return () => clearTimeout(t) }, [text])
  const users = useQuery({ queryKey: ['admin', 'users', q], queryFn: () => api.admin.users(q) })
  const change = useApiMutation(({ id, role, add }: { id: string; role: string; add: boolean }) => add ? api.admin.addRole(id, role) : api.admin.removeRole(id, role), [['admin', 'users']])
  return (
    <div className="flex flex-col gap-4">
      <Input label="Search by email or handle" type="search" value={text} onChange={e => setText(e.target.value)} />
      {users.isLoading ? <Skeleton className="h-40" label="Loading users" /> : users.isError ? <ErrorState body="Could not load users." /> : !users.data?.items.length ? <EmptyState title="No users found" /> : (
        <ul className="flex flex-col gap-2">
          {users.data.items.map(u => (
            <li key={u.id} className="flex flex-col gap-2 border border-line bg-graphite p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{u.handle ?? '(no handle)'}</span>{u.isFoundingMember && <FoundingBadge number={u.foundingNumber} compact />}
                <span className="min-w-0 truncate text-xs text-muted">{u.email}</span>
              </div>
              <div className="text-xs text-muted">{u.userType} · {u.emailVerified ? 'Email verified' : 'Not verified'} · Source {u.source ?? 'direct'} · Joined {formatDate(u.createdAt)}{u.deleted ? ' · Deleted' : ''}</div>
              <div className="flex flex-wrap gap-2">
                {roles.map(role => {
                  const has = u.roles.includes(role)
                  const self = u.id === me?.id && role === 'Admin'
                  return (
                    <button key={role} type="button" aria-pressed={has} disabled={change.isPending || self || u.deleted}
                      onClick={() => change.mutate({ id: u.id, role, add: !has }, { onSuccess: () => toast({ title: `${role} ${has ? 'removed from' : 'given to'} ${u.handle ?? u.email}` }), onError: e => toast({ title: errorText(e), variant: 'error' }) })}
                      className={`ink-focus min-h-touch rounded-ink px-3 text-xs font-bold uppercase disabled:opacity-50 ${has ? 'bg-chalk text-ink' : 'border border-line'}`}>
                      {has ? role : `Add ${role}`}
                    </button>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function SourcesTab() {
  const q = useQuery({ queryKey: ['admin', 'sources'], queryFn: api.admin.sources })
  if (q.isLoading) return <Skeleton className="h-40" label="Loading" />
  if (q.isError) return <ErrorState body="Could not load sources." action={{ label: 'Try again', onClick: () => void q.refetch() }} />
  const rows = q.data ?? []
  if (!rows.length) return <EmptyState title="No signups yet" />
  return (
    <div className="overflow-x-auto">
      <table className="tabular w-full min-w-[420px] text-left text-sm">
        <thead><tr className="text-xs uppercase tracking-[0.1em] text-muted"><th className="py-2 font-bold" scope="col">Source</th><th className="py-2 text-right font-bold" scope="col">Waitlist</th><th className="py-2 text-right font-bold" scope="col">Accounts</th><th className="py-2 text-right font-bold" scope="col">Verified</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.source} className="border-t border-line"><td className="py-2 font-semibold">{r.source}</td><td className="py-2 text-right">{r.waitlistSignups}</td><td className="py-2 text-right">{r.accounts}</td><td className="py-2 text-right">{r.verifiedAccounts}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

function FoundingTab() {
  const q = useQuery({ queryKey: ['admin', 'founding'], queryFn: api.admin.founding })
  const [limit, setLimit] = useState('')
  useEffect(() => { if (q.data) setLimit(String(q.data.limit)) }, [q.data])
  const save = useApiMutation((n: number) => api.admin.saveFounding(n), [['admin', 'founding']])
  if (q.isLoading) return <Skeleton className="h-40" label="Loading" />
  if (q.isError || !q.data) return <ErrorState body="Could not load the Founding settings." action={{ label: 'Try again', onClick: () => void q.refetch() }} />
  const d = q.data
  return (
    <div className="flex flex-col gap-4">
      <div className="tabular grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[['Limit', d.limit], ['Assigned', d.assigned], ['From waitlist', d.fromWaitlist], ['Last number', d.lastNumber ?? '—']].map(([k, v]) => <Panel key={k} title={String(k)}><div className="ink-display text-[32px] leading-none">{v}</div></Panel>)}
      </div>
      <Panel title="Change the limit">
        <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={e => { e.preventDefault(); save.mutate(Number(limit), { onSuccess: () => toast({ title: 'Founding limit saved' }) }) }}>
          <Input label="Founding Members limit" type="number" min={d.assigned} max={100000} value={limit} onChange={e => setLimit(e.target.value)} required className="flex-1" error={save.error ? errorText(save.error) : undefined} />
          <button type="submit" disabled={save.isPending} className={`${btn} bg-yellow text-ink`}>Save</button>
        </form>
        <p className="mt-3 text-xs text-muted">Waitlist members always qualify. Others qualify in the order they verified their email, until the limit is reached. Numbers already given never change.</p>
      </Panel>
    </div>
  )
}

function Admin() {
  const { data: me, isLoading } = useMe()
  const [tab, setTab] = useState('tournaments')
  if (isLoading) return <Skeleton className="h-40" label="Loading" />
  if (!me?.roles?.includes('Admin')) return <div className="mx-auto max-w-[640px]"><EmptyState title="Admins only" body="This area is for KultVibe staff." action={{ label: 'Back to dashboard', href: '/dashboard' }} /></div>
  return (
    <div className="mx-auto max-w-[1000px]">
      <DashTitle back="/dashboard">Admin</DashTitle>
      <Tabs label="Admin sections" value={tab} onChange={setTab} tabs={[
        { value: 'tournaments', label: 'Tournaments', content: <TournamentsTab /> },
        { value: 'results', label: 'Results', content: <ResultsTab /> },
        { value: 'users', label: 'Users', content: <UsersTab /> },
        { value: 'sources', label: 'Signups', content: <SourcesTab /> },
        { value: 'founding', label: 'Founding', content: <FoundingTab /> },
      ]} />
    </div>
  )
}

export default function AdminView() {
  return <AccountGate title="Admin"><Admin /></AccountGate>
}
