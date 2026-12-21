'use client'

import { useEffect, useRef, useState } from 'react'
import { engineApi, uploadSigned } from '@/lib/api/client'

// Scoreboard screenshots for a result (A10). Each file goes straight to Cloudinary's private
// (authenticated) storage with a signature from the API; the API checks type, size and magic bytes.
// On phones "Take photo" opens the camera; "Choose image" opens the library or files.

export const MaxEvidence = 4

type Item = { publicId: string; preview: string; name: string }

export default function EvidencePicker({ matchId, onChange, disabled }: { matchId: string; onChange: (publicIds: string[]) => void; disabled?: boolean }) {
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const camera = useRef<HTMLInputElement>(null)
  const files = useRef<HTMLInputElement>(null)
  const latest = useRef<Item[]>([])
  latest.current = items

  // Previews are released when removed, and the rest when the room closes.
  useEffect(() => () => { for (const i of latest.current) URL.revokeObjectURL(i.preview) }, [])

  async function add(list: FileList | null) {
    if (!list?.length) return
    setError(null)
    setBusy(true)
    const next = [...items]
    try {
      for (const file of Array.from(list).slice(0, MaxEvidence - next.length)) {
        const sig = await engineApi.evidenceSignature(matchId)
        const publicId = await uploadSigned(file, sig)
        next.push({ publicId, preview: URL.createObjectURL(file), name: file.name })
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The upload did not go through. Try again.')
    } finally {
      setItems(next)
      onChange(next.map(i => i.publicId))
      setBusy(false)
      if (camera.current) camera.current.value = ''
      if (files.current) files.current.value = ''
    }
  }

  function remove(publicId: string) {
    const gone = items.find(i => i.publicId === publicId)
    if (gone) URL.revokeObjectURL(gone.preview)
    const next = items.filter(i => i.publicId !== publicId)
    setItems(next)
    onChange(next.map(i => i.publicId))
  }

  const full = items.length >= MaxEvidence
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[13px] font-semibold">Screenshot of the final scoreboard <span className="font-normal text-muted">(required, up to {MaxEvidence})</span></div>
      {items.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 xs:grid-cols-4" aria-label="Uploaded screenshots">
          {items.map(i => (
            <li key={i.publicId} className="relative border border-line">
              {/* Local preview of the file just uploaded (blob: URL); the stored copy is private. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.preview} alt={`Screenshot ${i.name}`} className="aspect-video w-full object-cover" />
              <button type="button" onClick={() => remove(i.publicId)} disabled={disabled} className="ink-focus flex min-h-11 w-full items-center justify-center border-t border-line text-xs font-bold uppercase text-chalk-muted hover:text-chalk">Remove</button>
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={disabled || busy || full} onClick={() => camera.current?.click()} className="ink-focus flex min-h-14 flex-col items-center justify-center gap-1 border border-dashed border-line-strong text-sm text-chalk-muted hover:text-chalk disabled:opacity-50">
          <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
          Take photo
        </button>
        <button type="button" disabled={disabled || busy || full} onClick={() => files.current?.click()} className="ink-focus flex min-h-14 flex-col items-center justify-center gap-1 border border-dashed border-line-strong text-sm text-chalk-muted hover:text-chalk disabled:opacity-50">
          <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>
          {busy ? 'Uploading…' : 'Choose image'}
        </button>
      </div>
      <input ref={camera} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={e => void add(e.target.files)} />
      <input ref={files} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" tabIndex={-1} aria-hidden onChange={e => void add(e.target.files)} />
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      <p className="text-xs text-muted">JPG, PNG or WebP. Only the players, the referee and KultVibe admins can see it.</p>
    </div>
  )
}
