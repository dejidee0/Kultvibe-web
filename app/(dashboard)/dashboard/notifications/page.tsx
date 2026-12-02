import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import NotificationsView from './NotificationsView'

export const metadata: Metadata = { title: `Notifications | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <NotificationsView />
}
