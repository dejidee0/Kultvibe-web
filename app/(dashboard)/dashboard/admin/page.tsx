import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import AdminView from './AdminView'

export const metadata: Metadata = { title: `Admin | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <AdminView />
}
