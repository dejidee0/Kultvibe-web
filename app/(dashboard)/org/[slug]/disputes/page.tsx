import { OrgDisputesView } from '@/components/org/OrgViews'

// Reference: G6OrgDisputes.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <OrgDisputesView slug={slug} />
}
