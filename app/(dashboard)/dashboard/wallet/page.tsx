import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import WalletView from './WalletView'

export const metadata: Metadata = { title: `Wallet | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <WalletView />
}
