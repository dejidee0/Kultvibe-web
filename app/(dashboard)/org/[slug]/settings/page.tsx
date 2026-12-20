import { OrgSettingsView } from '@/components/org/OrgViews'

// Reference: G8OrgSettings.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <OrgSettingsView slug={slug} />
}
