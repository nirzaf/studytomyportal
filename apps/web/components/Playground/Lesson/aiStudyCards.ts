// Client for AI study cards. The server asks the configured text model for one
// card from a fixed catalogue; this file checks the reply again before the
// study space draws it with its own components.

import * as portalApi from '@services/api-sdk/operations.gen'
import { PLAYGROUND_MODES, type PlaygroundKind } from './lessonPlaygrounds'

export type AiQuizItem = { question: string; choices: string[]; correct_choice: number; explanation: string }

export type AiStudyCard = {
  kind: 'explain' | 'steps' | 'quiz' | 'visual' | 'outside'
  title: string
  explanation: string
  steps: string[]
  quiz: AiQuizItem[]
  explorer: { playground: PlaygroundKind; mode: string } | null
  quotes: string[]
  grounded: boolean
  suggestions: string[]
}

export class StudyCardError extends Error {
  constructor(readonly status: number, readonly code?: string) {
    super('Study card request failed')
  }
}

const KINDS = new Set(['explain', 'steps', 'quiz', 'visual', 'outside'])
const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const texts = (value: unknown, max: number, count: number) =>
  (Array.isArray(value) ? value : []).map(item => text(item, max)).filter(Boolean).slice(0, count)

/** Validates a reply against the card catalogue. Returns null for anything unexpected. */
export function parseStudyCard(value: unknown): AiStudyCard | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  if (raw.version !== 1 || typeof raw.kind !== 'string' || !KINDS.has(raw.kind)) return null
  const quiz = (Array.isArray(raw.quiz) ? raw.quiz : []).flatMap(item => {
    if (!item || typeof item !== 'object') return []
    const entry = item as Record<string, unknown>
    // Keep the given order: dropping a blank choice would move the correct
    // index onto a wrong answer, so an item with any blank choice is skipped.
    const choices = (Array.isArray(entry.choices) ? entry.choices : []).map(choice => text(choice, 160))
    const correct = entry.correct_choice
    const question = text(entry.question, 300)
    if (!question || choices.length < 2 || choices.length > 4 || choices.some(choice => !choice) || new Set(choices).size !== choices.length || typeof correct !== 'number' || !Number.isInteger(correct) || correct < 0 || correct >= choices.length) return []
    return [{ question, choices, correct_choice: correct, explanation: text(entry.explanation, 400) }]
  }).slice(0, 4)
  const playground = typeof raw.explorer === 'string' && raw.explorer in PLAYGROUND_MODES ? raw.explorer as PlaygroundKind : null
  const modes = playground ? PLAYGROUND_MODES[playground] : []
  const mode = typeof raw.explorer_mode === 'string' && modes.includes(raw.explorer_mode) ? raw.explorer_mode : modes[0]
  let kind = raw.kind as AiStudyCard['kind']
  if ((kind === 'visual' && !playground) || (kind === 'quiz' && !quiz.length)) kind = 'explain'
  const steps = texts(raw.steps, 300, 8)
  if (kind === 'steps' && !steps.length) kind = 'explain'
  const explanation = text(raw.explanation, 900)
  if (!explanation && kind === 'explain') return null
  return {
    kind,
    title: text(raw.title, 80) || 'From the lesson',
    explanation,
    steps: kind === 'steps' ? steps : [],
    quiz: kind === 'quiz' ? quiz : [],
    explorer: kind === 'visual' && playground ? { playground, mode } : null,
    quotes: texts(raw.quotes, 400, 3),
    grounded: raw.grounded === true,
    suggestions: texts(raw.suggestions, 80, 3),
  }
}

/** Asks the server for a study card about one lesson. */
export async function requestStudyCard(activityUuid: string, question: string, accessToken: string, signal: AbortSignal) {
  const response = await portalApi.apiAiCreateStudyCard({}, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ activity_uuid: activityUuid, question: question.slice(0, 300) }),
    signal,
    cache: 'no-store',
  })
  const result: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = result && typeof result === 'object' && 'detail' in result ? (result as { detail: unknown }).detail : null
    const code = detail && typeof detail === 'object' && 'code' in detail && typeof (detail as { code: unknown }).code === 'string'
      ? (detail as { code: string }).code : undefined
    throw new StudyCardError(response.status, code)
  }
  const card = parseStudyCard(result)
  if (!card) throw new StudyCardError(500, 'INVALID_CARD')
  return card
}
