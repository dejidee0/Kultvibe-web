import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { MyTournaments } from '../DashPages'

export const metadata: Metadata = { title: `My tournaments | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <MyTournaments />
}
