import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { brand } from '@/lib/brand'

// Open Graph cards (1200×630) for WhatsApp, X and link previews: the K mark, a title and one
// key stat, in the brand colours. Server only. Data reads fail soft to a generic card.

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

let markCache: string | null | undefined
async function kMark(): Promise<string | null> {
  if (markCache !== undefined) return markCache
  try {
    const bytes = await readFile(path.join(process.cwd(), 'public', 'brand', 'k-mark.png'))
    markCache = `data:image/png;base64,${bytes.toString('base64')}`
  } catch { markCache = null }
  return markCache
}

/** Public API read for a card: envelope data or null (never throws). */
export async function ogFetch<T>(apiPath: string): Promise<T | null> {
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/+$/, '')
  if (!base) return null
  try {
    const response = await fetch(`${base}${apiPath}`, { headers: { Accept: 'application/json' }, next: { revalidate: 300 }, signal: AbortSignal.timeout(3500) })
    if (!response.ok) return null
    const envelope = await response.json() as { success?: boolean; data?: T }
    return envelope?.success === false ? null : envelope?.data ?? null
  } catch { return null }
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text)

export async function ogCard({ eyebrow, title, stat, detail }: { eyebrow: string; title: string; stat?: string | null; detail?: string | null }) {
  const mark = await kMark()
  const heading = clip(title, 48)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0C0C0D', color: '#F5F3EE', padding: '64px 72px', borderBottom: '16px solid #FFD800' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {mark
            // eslint-disable-next-line @next/next/no-img-element -- satori renders a plain img, not next/image
            ? <img src={mark} width={86} height={68} alt="" />
            : <div style={{ display: 'flex', width: 68, height: 68, background: '#FFD800', color: '#0C0C0D', fontSize: 52, fontWeight: 800, alignItems: 'center', justifyContent: 'center' }}>K</div>}
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 800, letterSpacing: 4 }}>{brand.name.toUpperCase()}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: '#FFD800', letterSpacing: 4, textTransform: 'uppercase' }}>{clip(eyebrow, 60)}</div>
          <div style={{ display: 'flex', fontSize: heading.length > 26 ? 76 : 100, fontWeight: 800, lineHeight: 1, textTransform: 'uppercase' }}>{heading}</div>
          {stat && <div style={{ display: 'flex', fontSize: 40, fontWeight: 700 }}>{clip(stat, 60)}</div>}
          {detail && <div style={{ display: 'flex', fontSize: 28, color: '#A3A39E' }}>{clip(detail, 80)}</div>}
        </div>
      </div>
    ),
    ogSize,
  )
}
