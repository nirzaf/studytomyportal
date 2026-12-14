// @ts-nocheck -- bun:test and direct .ts imports are intentionally outside the app tsconfig.
import { expect, test } from 'bun:test'
import {
  createSession,
  currentCard,
  isFinished,
  rateCard,
  sessionProgress,
  shuffled,
  toStudyCards,
} from '../components/Objects/Editor/Extensions/Flipcard/flashcardStudyModel.ts'

const cards = toStudyCards([
  { question: 'Term 1', answer: 'Definition 1' },
  { question: 'Term 2', answer: 'Definition 2' },
  { question: 'Term 3', answer: 'Definition 3' },
  { question: 'Term 4', answer: 'Definition 4' },
])

test('study sessions do not mutate or persist the saved flashcard content', () => {
  const original = structuredClone(cards)
  const session = createSession(cards)
  const next = rateCard(session, 'good')

  expect(cards).toEqual(original)
  expect(next.total).toHaveLength(cards.length)
  expect(next.known).toEqual([cards[0].key])
  expect(session.known).toEqual([])
})

test('Again and Hard return cards to a bounded later position in the queue', () => {
  const session = createSession(cards)
  const again = rateCard(session, 'again')
  const hard = rateCard(session, 'hard')

  expect(again.queue).toEqual([cards[1].key, cards[2].key, cards[0].key, cards[3].key])
  expect(hard.queue).toEqual([cards[1].key, cards[2].key, cards[3].key, cards[0].key])
  expect(again.missed).toEqual([cards[0].key])
  expect(hard.missed).toEqual([cards[0].key])
})

test('a missed-card round and an empty deck have explicit terminal states', () => {
  const first = rateCard(createSession(cards), 'again')
  const review = createSession(cards, { only: first.missed })

  expect(review.queue).toEqual(first.missed)
  expect(review.total).toEqual(first.missed)
  expect(sessionProgress(review).total).toBe(first.missed.length)
  expect(isFinished(createSession([]))).toBe(true)
  expect(currentCard(createSession([]))).toBeNull()
})

test('progress counts only self-rated practice and duplicate cards remain distinct', () => {
  const duplicates = toStudyCards([
    { question: 'Same', answer: 'Answer' },
    { question: 'Same', answer: 'Answer' },
  ])
  const session = rateCard(createSession(duplicates), 'good')

  expect(new Set(duplicates.map((card) => card.key)).size).toBe(2)
  expect(sessionProgress(session)).toEqual({ known: 1, total: 2, pct: 50 })
})

test('shuffle is deterministic when the caller supplies a random source', () => {
  const constant = () => 0
  expect(shuffled([1, 2, 3, 4], constant)).toEqual([2, 3, 4, 1])
})
