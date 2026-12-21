import { OrgAnalyticsView } from '@/components/org/OrgViews'

// Reference: G7OrgAnalytics.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <OrgAnalyticsView slug={slug} />
}
