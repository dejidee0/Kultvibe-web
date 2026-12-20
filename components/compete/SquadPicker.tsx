'use client'

import Link from 'next/link'
import { useState } from 'react'
import BottomSheet from '@/components/ui/BottomSheet'
import Button from '@/components/ui/Button'
import { EmptyState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { useDisplayHandle } from '@/components/dashboard/DashKit'
import type { TournamentDetail } from '@/lib/api/client'
import { useMyTeams, useRegisterSquad, useTeam } from '@/lib/api/queries'
import { cn } from '@/lib/cn'

// Squad registration: the captain picks the team, and the players when the team is bigger than the squad.

export default function SquadPicker({ open, onClose, tournament: t }: { open: boolean; onClose: () => void; tournament: TournamentDetail }) {
  const me = (useDisplayHandle() ?? '').toLowerCase()
  const { data: teams, isLoading } = useMyTeams()
  const [teamId, setTeamId] = useState<string | null>(null)
  const { data: team } = useTeam(teamId)
  const [picked, setPicked] = useState<string[]>([])
  const register = useRegisterSquad()
  const size = t.teamSize
  const members = (team?.members ?? []).map(m => m.player.handle ?? '').filter(Boolean)
  const needsPick = members.length > size
  const chosen = needsPick ? [...new Set([me, ...picked.map(h => h.toLowerCase())])] : members.map(h => h.toLowerCase())
  const ready = !!teamId && (needsPick ? chosen.length === size : members.length === size)

  function toggle(handle: string) {
    setPicked(p => p.includes(handle) ? p.filter(h => h !== handle) : [...p, handle])
  }

  async function submit() {
    if (!teamId) return
    try {
      await register.mutateAsync({ id: t.id, teamId, memberHandles: needsPick ? chosen : undefined })
      toast({ title: 'Your squad is registered', description: `Check in before ${t.title} starts.` })
      onClose()
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Something went wrong. Please try again.', variant: 'error' })
    }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Register your squad">
      <div className="flex flex-col gap-4 pb-2">
        <p className="text-sm text-chalk-muted">Squads of {size}. Only the team captain registers, and every player must be on the team.</p>
        {isLoading ? <Skeleton className="h-24" label="Loading your teams" /> : !teams?.length ? (
          <EmptyState title="No team yet" body="Create a team and invite your players first." action={{ label: 'Create a team', href: '/dashboard/teams' }} />
        ) : (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-[13px] font-semibold">Team</legend>
            {teams.map(team => (
              <label key={team.id} className={cn('ink-focus flex min-h-12 cursor-pointer items-center gap-3 border px-3', teamId === team.id ? 'border-yellow' : 'border-line')}>
                <input type="radio" name="team" value={team.id} checked={teamId === team.id} onChange={() => { setTeamId(team.id); setPicked([]) }} className="h-5 w-5 accent-[#FFD800]" />
                <span className="min-w-0 flex-1 truncate font-semibold">{team.name}</span>
                <span className="tabular text-xs text-muted">{team.memberCount} players</span>
              </label>
            ))}
          </fieldset>
        )}
        {teamId && team && members.length < size && (
          <p role="alert" className="text-sm text-error">This team has {members.length} of {size} players. <Link href="/dashboard/teams" className="font-bold underline">Invite more</Link></p>
        )}
        {teamId && team && needsPick && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-[13px] font-semibold">Pick {size} players ({chosen.length} of {size})</legend>
            {members.map(handle => {
              const self = handle.toLowerCase() === me
              const on = self || picked.includes(handle)
              return (
                <label key={handle} className="flex min-h-12 items-center gap-3 border border-line px-3">
                  <input type="checkbox" checked={on} disabled={self || (!on && chosen.length >= size)} onChange={() => toggle(handle)} className="h-5 w-5 accent-[#FFD800]" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{handle}</span>
                  {self && <span className="text-xs text-muted">You</span>}
                </label>
              )
            })}
          </fieldset>
        )}
        <Button fullWidth disabled={!ready} loading={register.isPending} loadingLabel="Registering" onClick={() => void submit()}>Register squad</Button>
      </div>
    </BottomSheet>
  )
}
