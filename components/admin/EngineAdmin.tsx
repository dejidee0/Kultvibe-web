'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Panel } from '@/components/dashboard/DashKit'
import Button from '@/components/ui/Button'
import Checkbox from '@/components/ui/Checkbox'
import { Chip, FilterChips } from '@/components/ui/Chip'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { ErrorState, Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { PlayerName, formatDate } from '@/components/site/Player'
import { DisputeList } from '@/components/org/OrgViews'
import { errorText } from '@/components/org/OrgKit'
import { api, engineApi } from '@/lib/api/client'
import { useApiMutation } from '@/lib/api/queries'

// Admin tabs for the tournament engine (Prompt 6, B and I4) and the public stat thresholds (G).

/** Approve or reject organisation applications. */
export function OrganisationsTab() {
  const [status, setStatus] = useState('Pending')
  const q = useQuery({ queryKey: ['admin', 'orgs', status], queryFn: () => engineApi.admin.organisations(status === 'all' ? undefined : status) })
  const [notes, setNotes] = useState<Record<string, string>>({})
  const keys = [['admin', 'orgs']]
  const approve = useApiMutation((id: string) => engineApi.admin.approve(id), keys)
  const reject = useApiMutation((a: { id: string; note?: string }) => engineApi.admin.reject(a.id, a.note), keys)
  return (
    <div className="flex flex-col gap-4">
      <FilterChips label="Status" value={status} onChange={setStatus} options={['Pending', 'Approved', 'Rejected', 'Archived', 'all'].map(s => ({ value: s, label: s === 'all' ? 'All' : s }))} />
      {q.isLoading ? <Skeleton className="h-40" label="Loading organisations" />
        : q.isError || !q.data ? <ErrorState body="Could not load organisations." action={{ label: 'Try again', onClick: () => void q.refetch() }} />
        : q.data.items.length === 0 ? <p className="text-sm text-chalk-muted">Nothing here.</p>
        : (
          <ul className="flex flex-col gap-3">
            {q.data.items.map(o => (
              <li key={o.id} className="border border-line bg-graphite p-4">
                <div className="flex flex-wrap items-center gap-2"><span className="font-bold">{o.name}</span><Chip className="text-[10px]">{o.status}</Chip>{o.verificationRequested && <Chip tone="brand" className="text-[10px]">Wants verified badge</Chip>}{o.isPlatform && <Chip className="text-[10px]">Platform</Chip>}</div>
                <div className="tabular mt-1 text-xs text-chalk-muted">/org/{o.slug} · {o.contactEmail} · {o.city ?? 'no city'} · applied {formatDate(o.createdAt)}</div>
                {o.owner && <div className="mt-1 text-xs text-muted">Owner: <PlayerName player={o.owner} badge="none" /></div>}
                {o.bio && <p className="mt-2 break-words text-sm text-chalk-muted">{o.bio}</p>}
                {o.website && <a href={o.website} target="_blank" rel="noopener noreferrer nofollow" className="ink-focus mt-1 inline-flex min-h-touch items-center text-sm text-yellow underline">{o.website}</a>}
                {o.status === 'Pending' && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                    <Button size={40} loading={approve.isPending && approve.variables === o.id} onClick={() => approve.mutate(o.id, { onSuccess: () => toast({ title: `${o.name} approved` }), onError: e => toast({ title: errorText(e), variant: 'error' }) })}>Approve</Button>
                    <Input label="Note if rejecting (sent to the owner)" className="flex-1" value={notes[o.id] ?? ''} maxLength={500} onChange={e => setNotes(n => ({ ...n, [o.id]: e.target.value }))} />
                    <Button size={40} variant="secondary" loading={reject.isPending && reject.variables?.id === o.id}
                      onClick={() => reject.mutate({ id: o.id, note: notes[o.id]?.trim() || undefined }, { onSuccess: () => toast({ title: `${o.name} rejected` }), onError: e => toast({ title: errorText(e), variant: 'error' }) })}>Reject</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}

/** Grant and revoke referees (all organisations, or scoped to some). */
export function RefereesTab() {
  const q = useQuery({ queryKey: ['admin', 'referees'], queryFn: engineApi.admin.referees })
  const orgs = useQuery({ queryKey: ['admin', 'orgs', 'Approved'], queryFn: () => engineApi.admin.organisations('Approved') })
  const [handle, setHandle] = useState('')
  const [all, setAll] = useState(true)
  const [picked, setPicked] = useState<string[]>([])
  const keys = [['admin', 'referees']]
  const grant = useApiMutation((body: { handle: string; allOrganisations: boolean; organisationIds: string[] }) => engineApi.admin.setReferee(body), keys)
  const revoke = useApiMutation((userId: string) => engineApi.admin.revokeReferee(userId), keys)
  return (
    <div className="flex flex-col gap-4">
      <Panel title="Grant referee">
        <form className="flex flex-col gap-3" onSubmit={e => {
          e.preventDefault()
          if (!all && picked.length === 0) { toast({ title: 'Pick at least one organisation, or allow all.', variant: 'error' }); return }
          grant.mutate({ handle: handle.trim().replace(/^@/, ''), allOrganisations: all, organisationIds: all ? [] : picked }, {
            onSuccess: () => { setHandle(''); setPicked([]); toast({ title: 'Referee saved' }) },
            onError: err => toast({ title: errorText(err), variant: 'error' }),
          })
        }}>
          <Input label="Player handle" value={handle} onChange={e => setHandle(e.target.value)} required autoCapitalize="none" autoCorrect="off" />
          <Checkbox label="All organisations" checked={all} onChange={e => setAll(e.target.checked)} />
          {!all && (
            <fieldset className="flex flex-col gap-1">
              <legend className="mb-1 text-[13px] font-semibold">Organisations</legend>
              {(orgs.data?.items ?? []).map(o => (
                <Checkbox key={o.id} label={o.name ?? o.slug ?? o.id} checked={picked.includes(o.id)} onChange={e => setPicked(p => e.target.checked ? [...p, o.id] : p.filter(x => x !== o.id))} />
              ))}
            </fieldset>
          )}
          <p className="text-xs text-muted">Referees must turn on two-step sign-in before they can rule. They can never rule on their own or a teammate&apos;s match.</p>
          <Button type="submit" loading={grant.isPending} className="sm:w-fit">Save referee</Button>
        </form>
      </Panel>
      <Panel title="Referees">
        {q.isLoading ? <Skeleton className="h-24" label="Loading referees" />
          : q.isError || !q.data ? <ErrorState body="Could not load referees." action={{ label: 'Try again', onClick: () => void q.refetch() }} />
          : q.data.length === 0 ? <p className="text-sm text-chalk-muted">No referees yet.</p>
          : (
            <ul className="flex flex-col">
              {q.data.map(r => (
                <li key={r.userId} className="flex min-h-[56px] items-center justify-between gap-3 border-b border-line py-2 last:border-b-0">
                  <span className="min-w-0">
                    <PlayerName player={r.player} badge="none" />
                    <span className="tabular block text-xs text-muted">{r.allOrganisations ? 'All organisations' : r.organisations.map(o => o.name).join(', ')} · {r.rulings} rulings · {r.mfaEnrolled ? 'two-step on' : 'two-step off'}</span>
                  </span>
                  <Button size={40} variant="ghost" loading={revoke.isPending && revoke.variables === r.userId}
                    onClick={() => revoke.mutate(r.userId, { onSuccess: () => toast({ title: 'Referee access removed' }), onError: e => toast({ title: errorText(e), variant: 'error' }) })}>Revoke</Button>
                </li>
              ))}
            </ul>
          )}
      </Panel>
    </div>
  )
}

/** I4 all disputes: filter, see missed SLAs, assign to a referee. */
export function DisputesTab() {
  const [status, setStatus] = useState('open')
  const q = useQuery({ queryKey: ['admin', 'disputes', status], queryFn: () => engineApi.admin.disputes(status), refetchInterval: 30_000 })
  const [disputeId, setDisputeId] = useState('')
  const [referee, setReferee] = useState('')
  const assign = useApiMutation((a: { id: string; handle: string }) => engineApi.admin.assign(a.id, a.handle), [['admin', 'disputes']])
  const rows = q.data?.items ?? []
  return (
    <div className="flex flex-col gap-4">
      <FilterChips label="Status" value={status} onChange={setStatus} options={[['open', 'Open'], ['unclaimed', 'Unclaimed'], ['missed', 'Missed SLA'], ['ruled', 'Ruled'], ['closed', 'Closed'], ['all', 'All']].map(([value, label]) => ({ value, label }))} />
      <Panel title={q.data ? `${q.data.total} disputes` : 'Disputes'}>
        {q.isLoading ? <Skeleton className="h-40" label="Loading disputes" />
          : q.isError ? <ErrorState body="Could not load disputes." action={{ label: 'Try again', onClick: () => void q.refetch() }} />
          : <DisputeList rows={rows} hrefFor={d => `/referee/disputes/${d.id}`} empty="Nothing here." />}
      </Panel>
      {rows.some(d => d.status === 'Open' || d.status === 'Claimed') && (
        <Panel title="Assign to a referee">
          <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={e => {
            e.preventDefault()
            if (!disputeId) return
            assign.mutate({ id: disputeId, handle: referee.trim().replace(/^@/, '') }, { onSuccess: () => { setReferee(''); toast({ title: 'Assigned' }) }, onError: err => toast({ title: errorText(err), variant: 'error' }) })
          }}>
            <Select label="Dispute" value={disputeId} onChange={e => setDisputeId(e.target.value)} required placeholder="Choose"
              options={rows.filter(d => d.status === 'Open' || d.status === 'Claimed').map(d => ({ value: d.id, label: `${d.matchLabel} · ${d.tournamentTitle}` }))} />
            <Input label="Referee handle" value={referee} onChange={e => setReferee(e.target.value)} required autoCapitalize="none" autoCorrect="off" />
            <Button type="submit" loading={assign.isPending}>Assign</Button>
          </form>
        </Panel>
      )}
      <p className="text-xs text-muted">Referees have 2 hours from when a dispute opens. Under 30 minutes left they are warned; missed ones escalate here. <Link href="/referee" className="text-yellow underline">Open the referee desk</Link></p>
    </div>
  )
}

/** Public stat block thresholds: below one, pages show words instead of the number. */
export function DisplayTab() {
  const q = useQuery({ queryKey: ['admin', 'display'], queryFn: api.admin.display })
  const [form, setForm] = useState<Record<string, string>>({})
  useEffect(() => { if (q.data) setForm(Object.fromEntries(q.data.map(d => [d.block ?? '', String(d.value)]))) }, [q.data])
  const save = useApiMutation((values: Record<string, number>) => api.admin.saveDisplay(values), [['admin', 'display'], ['public-config']])
  if (q.isLoading) return <Skeleton className="h-40" label="Loading" />
  if (q.isError || !q.data) return <ErrorState body="Could not load the display settings." action={{ label: 'Try again', onClick: () => void q.refetch() }} />
  return (
    <Panel title="Public numbers">
      <p className="mb-4 text-sm text-chalk-muted">A public number shows only once it reaches its threshold. Below it, the page says something like &ldquo;Be one of the first&rdquo;. Real numbers are never inflated. Changes show within a minute.</p>
      <form className="flex flex-col gap-3" onSubmit={e => {
        e.preventDefault()
        save.mutate(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, Number(v)])), { onSuccess: () => toast({ title: 'Display settings saved' }), onError: err => toast({ title: errorText(err), variant: 'error' }) })
      }}>
        {q.data.map(d => (
          <Input key={d.block ?? ''} label={`${d.label}: show from`} type="number" inputMode="numeric" min={d.min} max={d.max} value={form[d.block ?? ''] ?? ''} onChange={e => setForm(f => ({ ...f, [d.block ?? '']: e.target.value }))} required
            hint={`Default ${d.default}.`} />
        ))}
        <Button type="submit" loading={save.isPending} className="sm:w-fit">Save</Button>
      </form>
    </Panel>
  )
}
