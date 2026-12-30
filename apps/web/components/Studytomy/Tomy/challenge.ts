import { QUESTIONS, SUBJECTS, type Subject } from '../../Playground/visual-practice/questions'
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

// A second request gives a concrete way to try the idea. Keep these
// prompts local to the public exercises, never an assessed lesson.
const tryTogether: Record<Subject, readonly [string, string]> = {
  Maths: [
    'Let’s share a chocolate bar with six squares. How many squares would you break off for half the bar?',
    'Fold a square in half, then in half again. How many little squares cover the first half?',
  ],
  English: [
    'Draw a line from 2019 to today. Does Nimal’s story stop before it reaches today?',
    'Imagine you’re at the stop with me. We got here at seven and the bus is late. Are we still waiting?',
  ],
  Science: [
    'Picture a camera taking one photo each second. With no net push, what happens to the gaps between photos of the puck?',
    'Imagine standing on scales in the lift. Once the speed is steady, would you feel heavier, lighter or just the same?',
  ],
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
