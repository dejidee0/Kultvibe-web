import { OrgTournamentsView } from '@/components/org/OrgViews'

// Reference: G2OrgHome (tournament list).
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <OrgTournamentsView slug={slug} />
}
