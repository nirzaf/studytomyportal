import { tryTogether } from './dialogue'
import { QUESTIONS, SUBJECTS, type Subject } from '@studytomy/ui/visual-practice/questions'
import { challengeHints } from './lines'

export { SUBJECTS }

export function startRound(subject: Subject) {
  return {
    subject,
    queue: QUESTIONS[subject].map((_, index) => index),
    count: 0,
    reviewing: false,
    missed: [] as number[],
    choice: null as number | null,
    hint: false,
    cluesUsed: 0,
    attempts: 0,
    repeated: false,
    replay: 0,
  }
}

export type Round = ReturnType<typeof startRound>

export function replayRound(round: Round): Round {
  return { ...startRound(round.subject), replay: round.replay + 1 }
}

export function toggleClue(round: Round): Round {
  const item = current(round)
  if (!item || item.right) return round
  return { ...round, hint: !round.hint, cluesUsed: round.hint ? round.cluesUsed : round.cluesUsed + 1 }
}

export function current(round: Round) {
  const index = round.queue[round.count]
  if (index === undefined) return null
  const question = QUESTIONS[round.subject][index]
  const option = round.choice === null ? null : question.options[round.choice]
  const right = question.right === round.choice
  // The homepage explains the required tense and can quote the answer.
  // In the challenge, use the recorded timing clue while a retry is possible.
  const timingClue = round.subject === 'English' && !right &&
    (option?.text === 'lives' || option?.text === 'are waiting')
  return {
    question,
    hint: round.choice !== null || round.reviewing || round.cluesUsed > 1
      ? tryTogether[round.subject][index]
      : challengeHints[round.subject][index],
    option: timingClue ? { ...option, says: challengeHints[round.subject][index] } : option,
    right,
  }
}

// Revisit the questions where a first try missed the mark, once per round.
// This is a private rehearsal, independent of Portal grades and progress.
export function advance(round: Round, choice?: number): Round {
  const item = current(round)
  if (!item) return round
  if (choice !== undefined) {
    if (item.right || !item.question.options[choice]) return round
    // One nudge on a repeat. Double taps never inflate practice counts.
    if (choice === round.choice) {
      return round.repeated && !round.hint ? round : { ...round, hint: false, repeated: true }
    }
    const missed = !round.reviewing && round.choice === null && choice !== item.question.right
    return {
      ...round, choice, hint: false, repeated: false, attempts: round.attempts + 1,
      missed: missed ? [...round.missed, round.queue[round.count]] : round.missed,
    }
  }
  if (!item.right) return round
  const count = round.count + 1
  if (count === round.queue.length && !round.reviewing && round.missed.length) {
    return { ...startRound(round.subject), reviewing: true, queue: round.missed, replay: round.replay }
  }
  return { ...round, count, choice: null, hint: false, cluesUsed: 0, attempts: 0, repeated: false }
}
