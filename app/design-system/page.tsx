import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DesignSystemClient from './DesignSystemClient'

export const metadata: Metadata = { title: 'Design system', robots: { index: false, follow: false } }

// Read the opt-in flag per request, not at build time.
export const dynamic = 'force-dynamic'

/**
 * Dev-only showcase of Ink tokens and components. Returns 404 in production unless the
 * server is started with KV_DESIGN_SYSTEM=1, which only the local Playwright run sets
 * (never set it on Vercel).
 */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production' && process.env.KV_DESIGN_SYSTEM !== '1') notFound()
  return <DesignSystemClient />
}
