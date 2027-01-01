import type { Round } from './challenge'
import type { Subject } from '@studytomy/ui/visual-practice/questions'

// A second request gives a concrete way to try the idea. Keep these
// prompts local to the public exercises, never an assessed lesson.
export const tryTogether: Record<Subject, readonly [string, string]> = {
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

// Keep the reaction separate from the recorded explanation. Only a learner
// action changes the line, even if speech or page movement causes a render.
const firstTry = {
  Maths: ['Exactly! High five!', 'Spot on, fraction detective!', 'You pieced it together!'],
  English: ['Spot on, time traveller!', 'Right on time!', 'You caught that verb!'],
  Science: ['You nailed the prediction!', 'Exactly, scientist!', 'Your prediction checks out!'],
}

const retries = {
  repeated: ['Want a clue?', 'Try a clue for a fresh angle.'],
  another: ['What changed in the picture?', 'New idea! Compare the drawings.', 'Pause and check the question.'],
  first: ['Try again. Here’s why.', 'Let’s check that idea.', 'Take another look.'],
  reviewed: ['You cracked it on review!', 'That one’s yours now!'],
  persisted: ['You stuck with it!', 'You tested a new idea and got it!'],
  clue: ['You put the clue to work!', 'Nice detective work!'],
}

export function reactionLine(round: Round, right: boolean) {
  const turn = round.replay + round.queue[round.count] + Number(round.reviewing)
  const pick = (lines: readonly string[], offset = 0) => lines[(turn + offset) % lines.length]
  if (!right) {
    if (round.repeated) return pick(retries.repeated, round.attempts)
    if (round.attempts > 1) return pick(retries.another, round.attempts)
    return pick(retries.first)
  }
  if (round.reviewing) return pick(retries.reviewed)
  if (round.attempts > 1) return pick(retries.persisted)
  if (round.cluesUsed) return pick(retries.clue)
  return pick(firstTry[round.subject])
}

const finish = {
  Maths: ['Why did the fraction smile? It found its other half!', 'One whole round, zero crumbs!'],
  English: ['Why did the verb take a holiday? It was feeling tense!', 'You beat the bus!'],
  Science: ['That lift deserves a raise!', 'What goes up and down without moving? A staircase!'],
}

const comeback = ['That comeback took patience!', 'What a comeback on that tricky one!', 'A double comeback!']

// Authored public lines only. The offline catalogue never sees attempts or answers.
export const challengeDialogue = {
  excited: Object.values(firstTry).flat(),
  encouraging: retries.repeated,
  thinking: retries.another,
  reassuring: retries.first,
  proud: retries.reviewed,
  supportive: retries.persisted,
  happy: retries.clue,
  playful: Object.values(finish).flat(),
  celebrating: comeback,
  patient: Object.values(tryTogether).flat(),
}

export function finishLine(round: Round) {
  if (round.reviewing) {
    if (round.replay % 2) return comeback[0]
    return round.queue.length === 1 ? comeback[1] : comeback[2]
  }
  return finish[round.subject][round.replay % finish[round.subject].length]
}
