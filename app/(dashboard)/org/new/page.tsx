import type { Metadata } from 'next'
import { OrgApplyView } from '@/components/org/OrgViews'

// Reference: G1CreateOrg.
export const metadata: Metadata = { title: 'Apply for an organisation', robots: { index: false } }

export default function Page() {
  return <OrgApplyView />
}
