import { DisputeDetailView } from '@/components/referee/RefereeViews'

// Reference: H3RefDetail.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <DisputeDetailView id={id} />
}
