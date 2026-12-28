/** A sample assignment about the floating lesson. The first two tasks are marked at once, and learners mark their own drawing. */
export const WORKSHEET = {
  title: 'Floating and sinking',
  choice: { ask: 'An egg sinks in tap water. What could make it float?', options: ['A deeper glass', 'More tap water', 'Salt in the water'], right: 2, points: 2, note: 'Enough dissolved salt makes the water denser than the egg.' },
  number: { ask: 'A block has a mass of 54 g and a volume of 60 cm³. What is its density?', unit: 'g/cm³', answer: 0.9, points: 2, note: '54 ÷ 60 = 0.9' },
  drawing: {
    ask: 'Draw the block floating at rest in water of density 1 g/cm³. Add an arrow for each force.',
    note: '0.9 ÷ 1 = 0.9, so nine tenths of the volume is under water. Weight acts down and upthrust acts up with equal force.',
    /** What learners look for in their own answer, one point each. */
    checks: [
      { drawn: 'About nine tenths of my block is under water.', written: 'I said about nine tenths of the block is under water.' },
      { drawn: 'I have one arrow up and one down, the same length.', written: 'I said the two forces are equal, one up and one down.' },
    ],
  },
} as const;
