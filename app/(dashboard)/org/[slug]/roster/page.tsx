import { RosterView } from '@/components/org/OrgViews'

// Reference: G3Roster.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <RosterView slug={slug} />
}
