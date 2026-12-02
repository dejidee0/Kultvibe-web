import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { SettingsView } from '../DashPages'

export const metadata: Metadata = { title: `Settings | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <SettingsView />
}
