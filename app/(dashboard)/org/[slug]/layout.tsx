import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import OrgFrame from '@/components/org/OrgKit'

// Organiser console (G-series boards). Access is checked by the API on every call.
export const metadata: Metadata = { title: 'Organiser', robots: { index: false } }

export default async function OrgLayout({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <OrgFrame slug={slug}>{children}</OrgFrame>
}
