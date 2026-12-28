import type { CollisionOutcome, MomentumSetup } from '@/lib/demos/momentumPhysics';

export const CART_A = '#F27B1F';
export const CART_B = '#01304C';
export const TOTAL = '#D52927';

export const OUTCOMES: Record<CollisionOutcome, string> = {
  'a-bounces-back': 'Cart A bounces back and Cart B rolls forward',
  'a-stops': 'Cart A stops and Cart B takes its speed',
  'both-move-on': 'Cart A keeps going and Cart B shoots ahead',
  'stick-together': 'They stick and move together',
  'no-collision': 'They never meet',
};

export interface GuidedRound {
  question: string;
  setup: MomentumSetup;
  choices: CollisionOutcome[];
  explanation: string;
}

/** The right answer to each round is worked out from its setup, not written here. */
export const GUIDED_ROUNDS: GuidedRound[] = [
  {
    question: 'Cart A (2 kg) moves right at 3 m/s towards stationary Cart B (4 kg). What happens in a perfectly elastic collision?',
    setup: { massA: 2, massB: 4, velocityA: 3, velocityB: 0, restitution: 1 },
    choices: ['a-stops', 'a-bounces-back', 'both-move-on'],
    explanation: 'The impulses are equal and opposite. The lighter cart has the greater change in velocity, enough to reverse its direction.',
  },
  {
    question: 'Now Cart A (4 kg) moves right at 3 m/s towards stationary Cart B (2 kg). What happens in this perfectly elastic collision?',
    setup: { massA: 4, massB: 2, velocityA: 3, velocityB: 0, restitution: 1 },
    choices: ['both-move-on', 'a-stops', 'a-bounces-back'],
    explanation: 'The push slows the heavy cart without stopping it, and the light cart leaves faster than the heavy one arrived.',
  },
];
