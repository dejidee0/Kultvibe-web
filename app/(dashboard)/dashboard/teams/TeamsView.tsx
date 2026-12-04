'use client'

import { useState } from 'react'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { FormError } from '@/components/auth/AuthFrame'
import { AccountGate, DashTitle, Panel } from '@/components/dashboard/DashKit'
import { PlayerAvatar, PlayerName, formatDate } from '@/components/site/Player'
import { api } from '@/lib/api/client'
import { useApiMutation, useMyInvites, useMyTeams, useTeam } from '@/lib/api/queries'
import { useMe } from '@/lib/auth/session'
import { brand } from '@/lib/brand'

// Teams: create a team, invite players by handle, accept or decline invites, see the roster.

const btn = 'ink-focus min-h-12 rounded-ink px-5 text-sm font-bold uppercase disabled:opacity-60'
const errorText = (e: unknown) => e instanceof Error ? e.message : 'Something went wrong. Please try again.'

function Invites() {
  const { data } = useMyInvites()
  const answer = useApiMutation(({ id, accept }: { id: string; accept: boolean }) => api.answerInvite(id, accept), [['me', 'team-invites'], ['me', 'teams'], ['team']])
  const pending = (data ?? []).filter(i => i.status === 'Pending')
  if (!pending.length) return null
  return (
    <Panel title="Invites" className="mb-4">
      <ul className="flex flex-col">
        {pending.map(i => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
            <div className="min-w-0"><div className="font-bold">{i.teamName}</div><div className="text-xs text-muted">From {i.invitedByHandle} · {formatDate(i.createdAt)}</div></div>
            <div className="flex gap-2">
              <button type="button" disabled={answer.isPending} onClick={() => answer.mutate({ id: i.id, accept: true }, { onSuccess: () => toast({ title: `You joined ${i.teamName}` }), onError: e => toast({ title: errorText(e), variant: 'error' }) })} className={`${btn} bg-yellow text-ink`}>Accept</button>
              <button type="button" disabled={answer.isPending} onClick={() => answer.mutate({ id: i.id, accept: false }, { onError: e => toast({ title: errorText(e), variant: 'error' }) })} className={`${btn} border border-line`}>Decline</button>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function CreateTeam({ onCreated }: { onCreated: (id: string) => void }) {
  const [name, setName] = useState('')
  const [tag, setTag] = useState('')
  const [game, setGame] = useState('')
  const create = useApiMutation((body: { name: string; tag?: string; game?: string }) => api.createTeam(body), [['me', 'teams']])
  return (
    <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); create.mutate({ name: name.trim(), tag: tag.trim() || undefined, game: game || undefined }, { onSuccess: t => { toast({ title: `${t.name} created` }); setName(''); setTag(''); onCreated(t.id) } }) }}>
      <Input label="Team name" value={name} onChange={e => setName(e.target.value)} required minLength={3} maxLength={40} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Tag (optional)" value={tag} onChange={e => setTag(e.target.value.toUpperCase())} minLength={2} maxLength={6} hint="2 to 6 letters or numbers, e.g. LGW" />
        <Select label="Game (optional)" value={game} onChange={e => setGame(e.target.value)} placeholder="Any game" options={brand.games.map(g => ({ value: g, label: g }))} />
      </div>
      <FormError message={create.error ? errorText(create.error) : null} />
      <button type="submit" disabled={create.isPending} className={`${btn} bg-yellow text-ink`}>{create.isPending ? 'Creating…' : 'Create team'}</button>
    </form>
  )
}

function TeamDetail({ id, onLeft }: { id: string; onLeft: () => void }) {
  const { data: me } = useMe()
  const { data: team, isLoading, isError, refetch } = useTeam(id)
  const [handle, setHandle] = useState('')
  const invite = useApiMutation((h: string) => api.inviteToTeam(id, h), [['team', id]])
  const leave = useApiMutation(() => api.leaveTeam(id), [['me', 'teams'], ['team']])
  if (isLoading) return <Skeleton className="h-48" label="Loading team" />
  if (isError || !team) return <ErrorState body="We could not load this team." action={{ label: 'Try again', onClick: () => void refetch() }} />
  const isCaptain = team.ownerHandle?.toLowerCase() === me?.handle?.toLowerCase()
  return (
    <Panel title={`${team.name}${team.tag ? ` [${team.tag}]` : ''}`} action={team.game ? <span className="text-xs text-muted">{team.game}</span> : undefined}>
      <ul className="flex flex-col">
        {team.members.map(m => (
          <li key={m.player.handle} className="flex min-h-12 items-center gap-3 border-b border-line last:border-b-0">
            <PlayerAvatar player={m.player} /><PlayerName player={m.player} badge="compact" className="flex-1" />
            <span className="flex-none text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{m.role}</span>
          </li>
        ))}
      </ul>
      {team.pendingInvites.length > 0 && <p className="mt-3 text-xs text-muted">Invited: {team.pendingInvites.map(i => i.invitedHandle).join(', ')}</p>}
      {isCaptain && (
        <form className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={e => { e.preventDefault(); invite.mutate(handle.trim(), { onSuccess: () => { toast({ title: `Invite sent to ${handle.trim()}` }); setHandle('') } }) }}>
          <Input label="Invite by handle" value={handle} onChange={e => setHandle(e.target.value)} required className="flex-1" error={invite.error ? errorText(invite.error) : undefined} />
          <button type="submit" disabled={invite.isPending} className={`${btn} bg-yellow text-ink`}>Invite</button>
        </form>
      )}
      <button type="button" disabled={leave.isPending} onClick={() => leave.mutate(undefined, { onSuccess: () => { toast({ title: `You left ${team.name}`, variant: 'info' }); onLeft() }, onError: e => toast({ title: errorText(e), variant: 'error' }) })} className="ink-focus mt-4 min-h-touch text-sm font-bold text-muted hover:text-chalk">
        {isCaptain && team.members.length > 1 ? 'Leave (captaincy passes to the longest-serving member)' : 'Leave team'}
      </button>
    </Panel>
  )
}

function Teams() {
  const { data, isLoading, isError, refetch } = useMyTeams()
  const [selected, setSelected] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const teams = data ?? []
  const current = selected ?? teams[0]?.id ?? null
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard" aside={teams.length > 0 && !creating && <button type="button" onClick={() => setCreating(true)} className="ink-focus min-h-touch flex-none text-sm font-bold text-yellow">New team</button>}>Teams</DashTitle>
      <Invites />
      {isLoading ? <Skeleton className="h-48" label="Loading teams" />
        : isError ? <ErrorState body="We could not load your teams." action={{ label: 'Try again', onClick: () => void refetch() }} />
        : teams.length === 0 || creating ? (
          <div className="flex flex-col gap-4">
            {teams.length === 0 && <EmptyState title="No team yet" body="Create a team and invite your squad by handle. Up to 10 players." />}
            <Panel title="Create a team"><CreateTeam onCreated={id => { setSelected(id); setCreating(false) }} /></Panel>
            {creating && <button type="button" onClick={() => setCreating(false)} className="ink-focus min-h-touch text-sm font-semibold text-muted">Cancel</button>}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {teams.length > 1 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist" aria-label="Your teams">
                {teams.map(t => <button key={t.id} role="tab" aria-selected={t.id === current} type="button" onClick={() => setSelected(t.id)} className={`ink-focus min-h-touch flex-none rounded-ink px-3.5 text-[13px] ${t.id === current ? 'bg-chalk font-bold text-ink' : 'border border-line font-semibold'}`}>{t.name}</button>)}
              </div>
            )}
            {current && <TeamDetail key={current} id={current} onLeft={() => setSelected(null)} />}
          </div>
        )}
    </div>
  )
}

export default function TeamsView() {
  return <AccountGate title="Teams"><Teams /></AccountGate>
}
