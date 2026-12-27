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
    question: 'Cart B is twice as heavy as Cart A, and it is standing still. What will happen when Cart A hits it?',
    setup: { massA: 2, massB: 4, velocityA: 3, velocityB: 0, restitution: 1 },
    choices: ['a-stops', 'a-bounces-back', 'both-move-on'],
    explanation: 'Both carts feel the same size of push, but the heavy cart changes speed less. The light cart’s change is big enough to turn it round.',
  },
  {
    question: 'Now swap them. The moving Cart A is twice as heavy as Cart B. What happens this time?',
    setup: { massA: 4, massB: 2, velocityA: 3, velocityB: 0, restitution: 1 },
    choices: ['both-move-on', 'a-stops', 'a-bounces-back'],
    explanation: 'The push slows the heavy cart without stopping it, and the light cart leaves faster than the heavy one arrived.',
  },
];
