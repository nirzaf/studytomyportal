/**
 * In-session study queue for existing flipcardGrid documents.
 * Ratings are transient practice state: this module does not persist them or
 * connect them to grades, completion, or concept mastery.
 */

export type Rating = 'again' | 'hard' | 'good'

export interface StudyCard {
  key: string
  question: string
  answer: string
}

export interface StudySession {
  queue: string[]
  known: string[]
  missed: string[]
  reviews: number
  total: string[]
}

export interface SessionOptions {
  known?: Iterable<string>
  only?: Iterable<string>
  shuffle?: boolean
  rand?: () => number
}

/** Small stable content key; edits create a new key and duplicates stay distinct. */
export function cardKey(question: string, answer: string): string {
  const value = `${question.trim()}\u0000${answer.trim()}`
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return `c${(hash >>> 0).toString(36)}`
}

export function toStudyCards(cards: { question?: unknown; answer?: unknown }[]): StudyCard[] {
  const occurrences = new Map<string, number>()
  return cards.map((card) => {
    const question = typeof card.question === 'string' ? card.question : ''
    const answer = typeof card.answer === 'string' ? card.answer : ''
    const base = cardKey(question, answer)
    const occurrence = occurrences.get(base) ?? 0
    occurrences.set(base, occurrence + 1)
    return { key: occurrence ? `${base}_${occurrence}` : base, question, answer }
  })
}

export function shuffled<T>(items: T[], rand: () => number = Math.random): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rand() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

export function createSession(cards: StudyCard[], options: SessionOptions = {}): StudySession {
  const allKeys = cards.map((card) => card.key)
  const all = new Set(allKeys)
  const only = options.only ? new Set([...options.only].filter((key) => all.has(key))) : null
  const total = only ? allKeys.filter((key) => only.has(key)) : allKeys
  const known = new Set([...(options.known ?? [])].filter((key) => total.includes(key)))
  if (only) for (const key of only) known.delete(key)
  const eligible = total.filter((key) => !known.has(key))
  return {
    queue: options.shuffle ? shuffled(eligible, options.rand) : eligible,
    known: total.filter((key) => known.has(key)),
    missed: [],
    reviews: 0,
    total,
  }
}

export const currentCard = (session: StudySession) => session.queue[0] ?? null
export const isFinished = (session: StudySession) => session.queue.length === 0

export function rateCard(session: StudySession, rating: Rating): StudySession {
  const key = session.queue[0]
  if (!key) return session
  const rest = session.queue.slice(1)
  const reviews = session.reviews + 1
  if (rating === 'good') {
    return {
      ...session,
      queue: rest,
      known: session.known.includes(key) ? session.known : [...session.known, key],
      reviews,
    }
  }

  const delay = rating === 'again' ? 2 : 5
  const insertAt = Math.min(delay, rest.length)
  return {
    ...session,
    queue: [...rest.slice(0, insertAt), key, ...rest.slice(insertAt)],
    known: session.known.filter((knownKey) => knownKey !== key),
    missed: session.missed.includes(key) ? session.missed : [...session.missed, key],
    reviews,
  }
}

export function sessionProgress(session: StudySession) {
  const known = session.known.filter((key) => session.total.includes(key)).length
  const total = session.total.length
  return { known, total, pct: total ? Math.round((known / total) * 100) : 0 }
}
