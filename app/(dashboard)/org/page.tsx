import type { Metadata } from 'next'
import { OrgListView } from '@/components/org/OrgViews'

export const metadata: Metadata = { title: 'Organiser', robots: { index: false } }

export default function Page() {
  return <OrgListView />
}
