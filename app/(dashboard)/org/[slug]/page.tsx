import { OrgHomeView } from '@/components/org/OrgViews'

// Reference: G2OrgHome.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <OrgHomeView slug={slug} />
}
