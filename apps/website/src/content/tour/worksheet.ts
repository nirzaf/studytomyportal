/** A sample assignment about the floating lesson. The first two tasks are marked at once, and learners mark their own drawing. */
export const WORKSHEET = {
  title: 'Floating and sinking',
  choice: { ask: 'An egg sinks in tap water. What could make it float?', options: ['A deeper glass', 'More tap water', 'Salt in the water'], right: 2, points: 2, note: 'Salt makes the water denser than the egg.' },
  number: { ask: 'A block has a mass of 54 g and a volume of 60 cm³. What is its density?', unit: 'g/cm³', answer: 0.9, tolerance: 0.005, points: 2, note: '54 ÷ 60 = 0.9' },
  drawing: {
    ask: 'Draw that block floating in water. Add an arrow for each force.',
    note: 'Nine tenths of the block is under water, and the two arrows are the same length.',
    /** What learners look for in their own answer, one point each. */
    checks: [
      { drawn: 'Most of my block is under water.', written: 'I said most of the block is under water.' },
      { drawn: 'I have one arrow up and one down, the same length.', written: 'I said the two forces are equal, one up and one down.' },
    ],
  },
} as const;
