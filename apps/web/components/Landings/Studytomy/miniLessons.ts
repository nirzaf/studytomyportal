// The rules behind the three sample activities on the public home page. All
// answers are worked out here, never by a model, so the feedback is always right.

export type Subject = 'english' | 'maths' | 'science'
export const SUBJECTS: Subject[] = ['english', 'maths', 'science']

/* Maths: make another fraction equal to 2/3 */

export const FRACTION_TARGET = { shaded: 2, parts: 3 } as const
export const MIN_PARTS = 2
export const MAX_PARTS = 12

export type FractionResult = 'same-as-target' | 'match' | 'wrong-parts' | 'too-little' | 'too-much'

export function checkFraction(shaded: number, parts: number): FractionResult {
  const difference = shaded * FRACTION_TARGET.parts - FRACTION_TARGET.shaded * parts
  if (difference === 0) return parts === FRACTION_TARGET.parts ? 'same-as-target' : 'match'
  // Only a multiple of three can be split into exact thirds.
  if (parts % FRACTION_TARGET.parts !== 0) return 'wrong-parts'
  return difference < 0 ? 'too-little' : 'too-much'
}

/* English: choose the joining word */

export const JOINING_WORDS = ['because', 'although', 'so'] as const
export type JoiningWord = (typeof JOINING_WORDS)[number]
export const CORRECT_JOINING_WORD: JoiningWord = 'although'

/* Science: a moving trolley hits a still one and they stick together */

export interface TrolleySetup {
  /** kg */
  massA: number
  /** kg */
  massB: number
  /** m/s */
  speed: number
}

/** Shared speed after the trolleys join, from conservation of momentum. */
export function joinedSpeed({ massA, massB, speed }: TrolleySetup): number {
  return (massA * speed) / (massA + massB)
}

/** Two decimal places at most, without trailing zeros. */
export function roundForDisplay(value: number): number {
  return Math.round(value * 100) / 100
}

// Track geometry, as percentages of the track's width.
const START_A = 2
const START_B = 46
const TRACK_END = 98
const PERCENT_PER_METRE = 12
const MAX_SECONDS_AFTER_JOIN = 2.5

/** Every trolley is as wide as the next. Extra mass is stacked on top. */
export const TROLLEY_WIDTH = 16

export interface TrolleyFrame {
  a: number
  b: number
  joined: boolean
  done: boolean
}

export function trolleyFrame(setup: TrolleySetup, seconds: number): TrolleyFrame {
  const contactA = START_B - TROLLEY_WIDTH
  const joinAt = (contactA - START_A) / (setup.speed * PERCENT_PER_METRE)
  if (seconds < joinAt) {
    return { a: START_A + seconds * setup.speed * PERCENT_PER_METRE, b: START_B, joined: false, done: false }
  }
  const pace = joinedSpeed(setup) * PERCENT_PER_METRE
  const room = TRACK_END - TROLLEY_WIDTH - START_B
  const secondsAfterJoin = Math.min(room / pace, MAX_SECONDS_AFTER_JOIN)
  const elapsed = Math.min(seconds - joinAt, secondsAfterJoin)
  return {
    a: contactA + elapsed * pace,
    b: START_B + elapsed * pace,
    joined: true,
    done: seconds - joinAt >= secondsAfterJoin,
  }
}
