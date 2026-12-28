import { describe, expect, it } from 'vitest';
import { cellPart } from '@/content/demos/cell';
import { topicById } from '@/content/demos/conversations';
import { CELL_QUESTIONS, GRAPH_CHALLENGES } from '@/content/demos/questions';
import { LINES } from '@/content/tour/floating';
import type { CellPart } from '@/lib/demos/demoState';

/** Cambridge IGCSE Biology 0610 (2026–2028), 2.1.1: the cell structures a learner is asked to know. */
const IGCSE_CELL_PARTS: CellPart[] = ['wall', 'membrane', 'nucleus', 'cytoplasm', 'chloroplast', 'ribosome', 'mitochondrion', 'vacuole'];

describe('demo wording follows the Cambridge syllabuses', () => {
  it('only quizzes cell parts that IGCSE Biology lists', () => {
    for (const { answer } of CELL_QUESTIONS) expect(IGCSE_CELL_PARTS).toContain(answer);
  });

  it('says which cell parts go beyond IGCSE', () => {
    for (const part of ['er', 'golgi'] as const) expect(cellPart(part).detail).toMatch(/A Level/);
    for (const part of IGCSE_CELL_PARTS) expect(cellPart(part).detail).not.toMatch(/A Level/);
  });

  it('defines density as mass per unit volume', () => {
    expect(LINES.find(({ id }) => id === 'density')!.text).toMatch(/mass per unit volume/);
  });

  it('names the chloride ion, not a chlorine ion', () => {
    const text = topicById('bonding').explain.paragraphs.join(' ');
    expect(text).toMatch(/chloride ion/);
    expect(text).not.toMatch(/chlorine is negative/);
  });

  it('calls the top or bottom of a parabola its turning point', () => {
    const { success } = GRAPH_CHALLENGES[1];
    expect(success).toMatch(/turning point/);
    expect(success).not.toMatch(/vertex/);
  });
});
