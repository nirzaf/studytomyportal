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

import { canPractice, matches, remainingSeconds, tiles } from '../components/Objects/Editor/Extensions/Flipcard/practiceRoundModel.ts'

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

test('practice requires an unambiguous deck and preserves every pair', () => {
  expect(canPractice(cards)).toBe(true)
  expect(canPractice(cards.slice(0, 1))).toBe(false)
  expect(canPractice([...cards, { ...cards[0], question: 'New' }])).toBe(false)
  expect(canPractice([...cards, { ...cards[0], question: ' ' }])).toBe(false)
  for (const memory of [true, false]) {
    const board = tiles(cards, memory)
    expect(board).toHaveLength(cards.length * 2)
    for (const tile of board) {
      expect(matches(tile, tile)).toBe(false)
      expect(board.filter(other => matches(tile, other))).toHaveLength(1)
    }
  }
})

test('speed round uses a deadline and expires even after a suspended tab', () => {
  expect(remainingSeconds(30000, 0)).toBe(30)
  expect(remainingSeconds(30000, 29999)).toBe(1)
  expect(remainingSeconds(30000, 30000)).toBe(0)
  expect(remainingSeconds(30000, 90000)).toBe(0)
})
