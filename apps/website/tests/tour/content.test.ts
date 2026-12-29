import { describe, expect, it } from 'vitest';
import { ASK_FIRST, LINES } from '@/content/tour/floating';
import { MATERIALS } from '@/content/tour/materials';
import { QUESTIONS } from '@/content/tour/questions';
import { SENTENCES } from '@/content/tour/sentences';
import { gapKey, readSentence, sentenceWith } from '@/lib/tour/commas';
import { findLines } from '@/lib/tour/lessonSearch';

describe('asking about the lesson', () => {
  it('points at the line that answers the question', () => {
    const first = (question: string) => findLines(question, LINES)[0];
    expect(first('Why does a heavy ship float?')).toBe('ship');
    expect(first('What is upthrust?')).toBe('upthrust');
    expect(first('Why is it easier to float in the sea?')).toBe('salt');
    expect(first('what does density mean')).toBe('density');
    expect(first('why do eggs float in SALTY water')).toBe('salt');
    expect(first('how can metal boats float')).toBe('ship');
    expect(first('which materials sink in water')).toBe('rule');
    expect(first('what are the two forces')).toBe('forces');
  });

  it('says nothing when the lesson does not cover it', () => {
    for (const question of ['How do planes fly?', 'Who won the cricket match?', 'What is the capital of Sri Lanka?', 'What is water made of?', '2 + 2', '', '???', 'ඇයි', 'x'.repeat(5000)]) {
      expect(findLines(question, LINES), question).toEqual([]);
    }
  });

  it('offers questions it can answer, and one it honestly cannot', () => {
    expect(ASK_FIRST.map((question) => findLines(question, LINES).length > 0)).toEqual([true, true, true, false]);
  });

  it('has a right answer for every check', () => {
    expect(new Set(LINES.map(({ id }) => id)).size).toBe(LINES.length);
    for (const { check } of LINES) expect(check.options[check.right]).toBeTruthy();
  });

  it('quotes the same densities as the tank', () => {
    const density = (id: string) => MATERIALS.find((item) => item.id === id)!.density;
    const all = LINES.map(({ text, simply, example }) => `${text} ${simply} ${example}`).join(' ');
    expect(all).toContain(`density of cork is about ${density('cork')} g/cm³`);
    expect(all).toContain(`density of granite is about ${density('granite')} g/cm³`);
    expect(all).toContain(`egg is about ${density('egg')} g/cm³`);
    expect(all).toContain(`= ${density('teak')} g/cm³`);
  });
});

describe('commas', () => {
  it('names gaps that exist, and solves each sentence in exactly one way', () => {
    for (const puzzle of SENTENCES) {
      const keys = [...Object.keys(puzzle.readings), ...Object.keys(puzzle.hints).filter((key) => key !== '*')];
      for (const gap of keys.flatMap((key) => (key ? key.split(',').map(Number) : []))) {
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan(puzzle.words.length - 1);
      }
      const solutions = Object.entries(puzzle.readings).filter(([, reading]) => reading.solved);
      expect(solutions).toHaveLength(1);
      expect(solutions[0][0].split(',')).toHaveLength(puzzle.commas);
    }
  });

  it('reads the sentence the commas make', () => {
    const [amma, homework, asleep] = SENTENCES;
    expect(sentenceWith(amma, [1])).toBe('Let’s cook, Amma!');
    expect(readSentence(amma, [1])).toMatchObject({ kind: 'reads', solved: true, scene: 'cook' });
    expect(readSentence(amma, [null])).toMatchObject({ kind: 'reads', solved: false, scene: 'pot' });
    expect(readSentence(amma, [0])).toMatchObject({ kind: 'broken', scene: 'pot' });
    expect(sentenceWith(homework, [0])).toBe('No, more homework!');
    expect(sentenceWith(asleep, [4, 1])).toBe('The teacher, said the student, is asleep.');
    expect(gapKey([4, null, 1])).toBe('1,4');
    expect(readSentence(asleep, [4, 1])).toMatchObject({ kind: 'reads', solved: true, scene: 'teacher-asleep' });
    expect(readSentence(asleep, [1, null])).toMatchObject({ kind: 'broken' });
    expect(readSentence(asleep, [2, 3])).toMatchObject({ kind: 'broken' });
  });
});

describe('practice questions', () => {
  const all = Object.entries(QUESTIONS).flatMap(([subject, pair]) => pair.map((question) => ({ subject, question })));

  it('gives every option its own drawing and its own reason', () => {
    for (const { question } of all) {
      expect(question.options[question.right]).toBeTruthy();
      expect(new Set(question.options.map(({ says }) => says)).size).toBe(question.options.length);
      expect(new Set(question.options.map(({ drawing }) => JSON.stringify(drawing))).size).toBe(question.options.length);
    }
  });

  it('marks the fraction that is really the sum', () => {
    for (const { numerator, denominator, parts, right } of QUESTIONS.Maths.flatMap((question) =>
      question.options.map(({ drawing }, index) => {
        if (drawing.kind !== 'bars') throw new Error('Mathematics questions are drawn as bars');
        return { ...drawing.answer, parts: drawing.parts, right: index === question.right };
      }))) {
      const [a, b] = parts;
      const isSum = numerator * a.denominator * b.denominator === denominator * (a.numerator * b.denominator + b.numerator * a.denominator);
      expect(isSum).toBe(right);
    }
  });

  it('draws the right tense from its start all the way to now', () => {
    for (const question of QUESTIONS.English) {
      question.options.forEach(({ drawing }, index) => {
        if (drawing.kind !== 'time') throw new Error('English questions are drawn as time');
        expect(drawing.from === 0.3 && drawing.to === drawing.now).toBe(index === question.right);
      });
    }
  });

  it('draws steady motion with equal gaps only for the right answer', () => {
    for (const question of QUESTIONS.Science) {
      question.options.forEach(({ drawing }, index) => {
        if (drawing.kind !== 'motion') throw new Error('Science questions are drawn as motion');
        const gaps = drawing.positions.slice(1).map((position, i) => position - drawing.positions[i]);
        expect(gaps.every((gap) => Math.abs(gap - gaps[0]) < 1e-9)).toBe(index === question.right);
        expect(gaps.every((gap) => gap > 0)).toBe(true);
      });
    }
  });
});
