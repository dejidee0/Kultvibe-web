import RunDayConsole from '@/components/org/RunDayConsole'

// Reference: G5ManageTourney (payouts wait for the wallet).
export default async function Page({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params
  return <RunDayConsole slug={slug} id={id} />
}
