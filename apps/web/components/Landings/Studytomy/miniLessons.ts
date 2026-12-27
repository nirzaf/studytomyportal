// The rules behind the three sample activities on the public home page. All
// answers are worked out here, never by a model, so the feedback is always right.

export type Subject = 'english' | 'maths' | 'science'
export const SUBJECTS: Subject[] = ['english', 'maths', 'science']

/* Maths: 1 + 2 + 3 + … as a staircase. Two of them make a rectangle. */

export const MIN_STEPS = 3
export const MAX_STEPS = 8

export type StaircaseResult = 'right' | 'both' | 'square'

/** Half of a rectangle that is one block taller than it is wide. */
export function staircaseTotal(steps: number): number {
  return (steps * (steps + 1)) / 2
}

/** One right answer and two likely slips, in an order that changes with the staircase. */
export function staircaseChoices(steps: number): number[] {
  const choices = [steps * steps, staircaseTotal(steps), staircaseTotal(steps) * 2]
  const turn = steps % 3
  return [...choices.slice(turn), ...choices.slice(0, turn)]
}

export function checkStaircase(answer: number, steps: number): StaircaseResult {
  if (answer === staircaseTotal(steps)) return 'right'
  return answer === steps * steps ? 'square' : 'both'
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
const PERCENT_PER_METRE = 10
/** Every trolley is as wide as the next. Extra mass is stacked on top. */
export const TROLLEY_WIDTH = 14
/** Where the spring reaches its full length and lets go of the moving trolley. */
export const SPRING_END = 15
const START_B = 50
const TRACK_END = 97
/** How far the buffer on the still trolley gives before the two lock together. */
export const BUFFER = 2
/** Spring squeeze for each m/s and each square root of a kg: half k x squared is half m v squared. */
const SQUEEZE = 1.2
const LONGEST_ROLL = 3
const BRAKE_SECONDS = 0.9

/** How far the spring must be pushed in to send the trolley off at its starting speed. */
export function springSqueeze({ massA, speed }: Pick<TrolleySetup, 'massA' | 'speed'>): number {
  return SQUEEZE * speed * Math.sqrt(massA)
}

/** When each part of the run ends, in seconds after the trolley is let go. */
export function trolleyTimes(setup: TrolleySetup) {
  const pace = setup.speed * PERCENT_PER_METRE
  const pair = joinedSpeed(setup) * PERCENT_PER_METRE
  // A quarter of a swing on the spring.
  const launched = ((Math.PI / 2) * springSqueeze(setup)) / pace
  const contact = launched + (START_B - BUFFER - TROLLEY_WIDTH - SPRING_END) / pace
  // A steady force closes the buffer, so the trolleys' speeds meet in a straight line.
  const joined = contact + (2 * BUFFER) / pace
  const joinedAt = START_B + pair * (joined - contact) - (BUFFER * setup.massA) / (setup.massA + setup.massB)
  const room = TRACK_END - TROLLEY_WIDTH - joinedAt - (pair * BRAKE_SECONDS) / 2
  const braking = joined + Math.min(room / pair, LONGEST_ROLL)
  return { launched, contact, joined, braking, done: braking + BRAKE_SECONDS }
}

export interface TrolleyFrame {
  /** Left edges, as percentages of the track. */
  a: number
  b: number
  /** m/s */
  speedA: number
  speedB: number
  joined: boolean
  done: boolean
}

/** Where both trolleys are and how fast they move. Until the brakes, total momentum never changes. */
export function trolleyFrame(setup: TrolleySetup, seconds: number): TrolleyFrame {
  const { speed, massA, massB } = setup
  const times = trolleyTimes(setup)
  const pace = speed * PERCENT_PER_METRE
  if (seconds < times.launched) {
    const swing = (Math.PI / 2) * (Math.max(0, seconds) / times.launched)
    return { a: SPRING_END - springSqueeze(setup) * Math.cos(swing), b: START_B, speedA: speed * Math.sin(swing), speedB: 0, joined: false, done: false }
  }
  if (seconds < times.contact) {
    return { a: SPRING_END + (seconds - times.launched) * pace, b: START_B, speedA: speed, speedB: 0, joined: false, done: false }
  }
  const shared = joinedSpeed(setup)
  const [shareA, shareB] = [massA / (massA + massB), massB / (massA + massB)]
  // During the crash each trolley moves with the pair, plus its part of the closing speed.
  const crash = Math.min(seconds, times.joined) - times.contact
  const closing = speed * (1 - crash / (times.joined - times.contact))
  const closed = ((speed + closing) / 2) * crash * PERCENT_PER_METRE
  const rolled = Math.min(seconds, times.braking) - times.contact
  const slowing = Math.min(Math.max(0, seconds - times.braking), BRAKE_SECONDS)
  const brake = 1 - slowing / BRAKE_SECONDS
  const moved = shared * (rolled + (slowing * (1 + brake)) / 2) * PERCENT_PER_METRE
  return {
    a: START_B - BUFFER - TROLLEY_WIDTH + moved + closed * shareB,
    b: START_B + moved - closed * shareA,
    speedA: shared * brake + closing * shareB,
    speedB: shared * brake - closing * shareA,
    joined: seconds >= times.joined,
    done: seconds >= times.done,
  }
}
