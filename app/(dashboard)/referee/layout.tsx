import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { RefereeFrame } from '@/components/referee/RefereeViews'

// Referee desk (H-series boards). Referee or Admin role plus MFA; the API enforces both.
export const metadata: Metadata = { title: 'Referee', robots: { index: false } }

export default function RefereeLayout({ children }: { children: ReactNode }) {
  return <RefereeFrame>{children}</RefereeFrame>
}
