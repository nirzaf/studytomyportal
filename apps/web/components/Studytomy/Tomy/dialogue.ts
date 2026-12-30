import type { Round } from './challenge'

// Keep the reaction separate from the recorded explanation. Only a learner
// action changes the line, even if speech or page movement causes a render.
const firstTry = {
  Maths: ['Exactly! High five!', 'Spot on, fraction detective!', 'You pieced it together!'],
  English: ['Spot on, time traveller!', 'Right on time!', 'You caught that verb!'],
  Science: ['You nailed the prediction!', 'Exactly, scientist!', 'Your prediction checks out!'],
}

export function reactionLine(round: Round, right: boolean) {
  const turn = round.replay + round.queue[round.count] + Number(round.reviewing)
  const pick = (lines: readonly string[], offset = 0) => lines[(turn + offset) % lines.length]
  if (!right) {
    if (round.repeated) return pick(['Want a clue?', 'Try a clue for a fresh angle.'], round.attempts)
    if (round.attempts > 1) return pick([
      'What changed in the picture?', 'New idea! Compare the drawings.', 'Pause and check the question.',
    ], round.attempts)
    return pick(['Try again. Here’s why.', 'Let’s check that idea.', 'Take another look.'])
  }
  if (round.reviewing) return pick(['You cracked it on review!', 'That one’s yours now!'])
  if (round.attempts > 1) return pick(['You stuck with it!', 'You tested a new idea and got it!'])
  if (round.cluesUsed) return pick(['You put the clue to work!', 'Nice detective work!'])
  return pick(firstTry[round.subject])
}

const finish = {
  Maths: ['Why did the fraction smile? It found its other half!', 'One whole round, zero crumbs!'],
  English: ['Why did the verb take a holiday? It was feeling tense!', 'You beat the bus!'],
  Science: ['That lift deserves a raise!', 'What goes up and down without moving? A staircase!'],
}

export function finishLine(round: Round) {
  if (round.reviewing) {
    if (round.replay % 2) return 'That comeback took patience!'
    return round.queue.length === 1 ? 'What a comeback on that tricky one!' : 'A double comeback!'
  }
  return finish[round.subject][round.replay % finish[round.subject].length]
}
