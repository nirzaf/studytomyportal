import type { Metadata } from 'next'
import PlankBridge from '@components/Studytomy/PlankBridge/PlankBridge'

export const metadata: Metadata = {
  title: 'Plank Bridge Builders',
  description: 'Build footbridges with Pip and discover how to cut, compare and order fractions.',
}

export default async function Page({ params }: { params: Promise<{ orgslug: string }> }) {
  const { orgslug } = await params
  return <PlankBridge orgslug={orgslug} />
}
