import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { catalogue } from '@studytomy/game-engine/catalogue'
import { isGameId } from '@studytomy/game-engine/ids'
import GameStudio from '@components/Studytomy/Games/GameStudio'

type Params = Promise<{ orgslug: string, gameId: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { gameId } = await params
  const card = catalogue.find(item => item.id === gameId)
  if (!card) notFound()
  return { title: card.title, description: card.mission }
}

export default async function Page({ params, searchParams }: {
  params: Params
  searchParams: Promise<{ mode?: string }>
}) {
  const [{ orgslug, gameId }, { mode }] = await Promise.all([params, searchParams])
  if (!isGameId(gameId)) notFound()
  return <GameStudio key={gameId} orgslug={orgslug} gameId={gameId} initialLab={mode === 'lab'} />
}
