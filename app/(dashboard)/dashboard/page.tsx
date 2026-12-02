import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import DashboardHome from './DashboardHome'

export const metadata: Metadata = { title: `Dashboard | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <DashboardHome />
}
