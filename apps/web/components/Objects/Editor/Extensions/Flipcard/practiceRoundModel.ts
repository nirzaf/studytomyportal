import { shuffled, type StudyCard } from './flashcardStudyModel'

export type Tile = { key: string; side: 'question' | 'answer'; text: string }

export function canPractice(cards: StudyCard[]) {
  return (
    cards.length >= 2 &&
    cards.length <= 8 &&
    (['question', 'answer'] as const).every((side) => {
      const labels = cards.map((card) => card[side].trim().replace(/\s+/g, ' '))
      return !labels.includes('') && new Set(labels).size === cards.length
    })
  )
}

export function tiles(cards: StudyCard[], memory: boolean): Tile[] {
  const pairs = cards.map(
    ({ key, question, answer }) =>
      [
        { key, side: 'question', text: question },
        { key, side: 'answer', text: answer },
      ] as const
  )
  if (memory) return shuffled(pairs.flat())
  const answers = shuffled(pairs.map((pair) => pair[1]))
  if (answers.every((answer, i) => answer.key === cards[i].key))
    answers.reverse()
  return pairs.flatMap(([question], i) => [question, answers[i]])
}

export function matches(a: Tile, b: Tile) {
  return a.side !== b.side && a.key === b.key
}

export function remainingSeconds(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}
