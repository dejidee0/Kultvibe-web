import TournamentWizard from '@/components/org/TournamentWizard'

// Reference: G4CreateTourney (paid entry and the rake panel wait for the wallet).
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <TournamentWizard slug={slug} />
}
