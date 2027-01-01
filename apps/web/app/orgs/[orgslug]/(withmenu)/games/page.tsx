import type { Metadata } from 'next'
import Playground from '@components/Studytomy/Games/Playground'

export const metadata: Metadata = {
  title: 'Learning playground',
  description: 'Play English, Mathematics and Science games or try your own experiments in a virtual lab.',
}

export default async function Page({ params }: { params: Promise<{ orgslug: string }> }) {
  const { orgslug } = await params
  return <Playground orgslug={orgslug} />
}
