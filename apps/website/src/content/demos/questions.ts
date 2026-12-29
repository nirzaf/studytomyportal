import type { CellPart } from '@/lib/demos/demoState';
import { analyseCurve, type Coefficients, type Fraction } from '@/lib/demos/mathematics';

/** Fraction challenges: shade the second bar until it matches the first. */
export const FRACTION_ROUNDS: { known: Fraction; parts: number }[] = [
  { known: { numerator: 3, denominator: 4 }, parts: 12 },
  { known: { numerator: 2, denominator: 3 }, parts: 9 },
  { known: { numerator: 3, denominator: 5 }, parts: 10 },
  { known: { numerator: 1, denominator: 2 }, parts: 8 },
];

/** cm² and cm */
export const RECTANGLE_TARGET = { area: 24, perimeter: 20 };

export interface GraphChallenge {
  question: string;
  /** The conditions still to meet, in words. An empty list means the challenge is done. */
  missing: (curve: Coefficients) => string[];
  success: string;
}

export const GRAPH_CHALLENGES: GraphChallenge[] = [
  {
    question: 'Can you make the curve open downwards and cross the y-axis at 4?',
    missing: (curve) => [
      ...(curve.a < 0 ? [] : ['It needs to open downwards. Which slider decides that?']),
      ...(curve.c === 4 ? [] : [`It crosses the y-axis at ${String(curve.c).replace('-', '−')}, not 4.`]),
    ],
    success: 'When a is negative, the curve opens downwards. It crosses the y-axis at (0, c).',
  },
  {
    question: 'Can you make a curve that touches the x-axis at exactly one point?',
    missing: (curve) => {
      const { kind, xIntercepts } = analyseCurve(curve);
      if (kind !== 'quadratic') return ['Choose a non-zero value for a to make a quadratic curve.'];
      if (xIntercepts.length === 1) return [];
      return [xIntercepts.length === 2 ? 'It crosses in two places. Move the turning point towards the x-axis.' : 'It misses the x-axis. Move the turning point towards it.'];
    },
    success: 'The turning point sits exactly on the x-axis, so the equation ax² + bx + c = 0 has one repeated root.',
  },
  {
    question: 'Can you turn the curve into a straight line that slopes downwards?',
    missing: (curve) => [
      ...(curve.a === 0 ? [] : ['It is still a curve. Which part of the equation makes it bend?']),
      ...(curve.b < 0 ? [] : ['It needs to slope down from left to right.']),
    ],
    success: 'When a = 0, the x² term disappears. The gradient of the line is b, so a negative b makes the line slope downwards.',
  },
];

export const CELL_QUESTIONS: { prompt: string; answer: CellPart }[] = [
  { prompt: 'Find the organelle responsible for photosynthesis.', answer: 'chloroplast' },
  { prompt: 'Find the organelle where most of the energy in aerobic respiration is released.', answer: 'mitochondrion' },
  { prompt: 'Find the part that keeps the cell firm when it is full.', answer: 'vacuole' },
  { prompt: 'Find the part that contains most of this cell’s DNA and controls its activities.', answer: 'nucleus' },
  { prompt: 'Find the part that controls what enters and leaves the cell.', answer: 'membrane' },
];
