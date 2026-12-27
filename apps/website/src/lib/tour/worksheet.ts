import { WORKSHEET } from '@/content/tour/worksheet';

/** Reads "0.9", "0,9", ".9" or "0.9 g/cm³". Returns null for anything that is not one plain number. */
export function readNumber(text: string): number | null {
  const tidy = text.slice(0, 40).normalize('NFKC').trim().replace(/\s*g\s*\/\s*cm\s*\^?3$/i, '').replace(',', '.');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(tidy) ? Number(tidy) : null;
}

export interface Marks { choice: boolean; number: boolean; points: number; outOf: number }

/** Marks what a computer can mark fairly. Learners mark the drawing themselves, against a model answer. */
export function markSheet(choice: number | null, number: string): Marks {
  const { choice: first, number: second, drawing } = WORKSHEET;
  const typed = readNumber(number);
  const firstRight = choice === first.right;
  const secondRight = typed !== null && Math.abs(typed - second.answer) <= second.tolerance;
  return {
    choice: firstRight,
    number: secondRight,
    points: (firstRight ? first.points : 0) + (secondRight ? second.points : 0),
    outOf: first.points + second.points + drawing.checks.length,
  };
}
