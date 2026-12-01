import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DesignSystemClient from './DesignSystemClient'

export const metadata: Metadata = { title: 'Design system', robots: { index: false, follow: false } }

// Dev-only showcase of Ink tokens and components. Never served in production.
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <DesignSystemClient />
}
