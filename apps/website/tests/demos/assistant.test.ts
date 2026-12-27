import { describe, expect, it } from 'vitest';
import { PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { TOPICS } from '@/content/demos/conversations';
import { MAX_QUESTION_LENGTH, nextQuizIndex, normaliseQuestion, sampleAnswers } from '@/lib/demos/assistantEngine';

const ask = (question: string, current: Parameters<typeof sampleAnswers.reply>[1] = null) => sampleAnswers.reply(question, current);

describe('choosing an answer', () => {
  it('answers every suggested question with its own topic', () => {
    for (const topic of TOPICS) expect(ask(topic.question)).toEqual({ kind: 'answer', topic: topic.id, action: 'explain' });
  });

  it.each([
    ['why is 2 / 3 the same as 4 / 6?', 'fractions'],
    ['what are equivalent fractions', 'fractions'],
    ['What do chloroplasts do?', 'plant-cell'],
    ['parts of a plant cell', 'plant-cell'],
    ['whats an ionic bond', 'bonding'],
    ['how do molecules bond together', 'bonding'],
    ['What is momentum?', 'collisions'],
    ['what happens if a car hits another car', 'collisions'],
    ['when do I use is or are', 'be-verbs'],
    ['IS, AM, ARE???', 'be-verbs'],
  ])('understands "%s"', (question, topic) => {
    expect(ask(question)).toMatchObject({ kind: 'answer', topic });
  });

  it.each([
    'Who is the president?', 'What are the best films?', 'How are you?', 'What is James Bond’s car?', 'my cell phone is broken',
    'Is water wet?', '', '   ', '😀😀', '<script>alert(1)</script>', 'premium bonds',
  ])('does not pretend to know "%s"', (question) => {
    expect(ask(question)).toEqual({ kind: 'unsupported' });
  });

  it('applies a follow-up to the current topic, or to a newly named one', () => {
    expect(ask('explain it more simply', 'fractions')).toMatchObject({ topic: 'fractions', action: 'simpler' });
    expect(ask('another example please', 'bonding')).toMatchObject({ topic: 'bonding', action: 'example' });
    expect(ask('give me a question', 'be-verbs')).toMatchObject({ topic: 'be-verbs', action: 'quiz' });
    expect(ask('flashcards on plant cells', 'fractions')).toMatchObject({ topic: 'plant-cell', action: 'flashcards' });
    expect(ask('give me an example')).toEqual({ kind: 'unsupported' });
  });

  it('gives the same reply every time and ignores very long input', () => {
    expect(ask('what is momentum')).toEqual(ask('what is momentum'));
    expect(normaliseQuestion('x'.repeat(5000))).toHaveLength(MAX_QUESTION_LENGTH);
  });
});

describe('sample content', () => {
  it('has a real answer for every follow-up on every topic', () => {
    for (const topic of TOPICS) {
      for (const answer of [topic.explain, topic.simpler, topic.example]) {
        expect(answer.paragraphs.length).toBeGreaterThan(0);
        expect(Boolean(answer.formula)).toBe(Boolean(answer.formulaLabel));
      }
      expect(topic.steps.items.length).toBeGreaterThanOrEqual(3);
      expect(topic.flashcards.length).toBeGreaterThanOrEqual(3);
      expect(topic.quiz.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('only points to key points and activities that exist', () => {
    const activities = PLAYGROUND_ACTIVITIES.map(({ id }) => id);
    for (const topic of TOPICS) {
      const sources = [topic.explain, topic.simpler, topic.example, topic.steps].flatMap((part) => part.sources);
      for (const source of sources) expect(topic.lesson.points[source]).toBeTruthy();
      if (topic.playground) expect(activities).toContain(topic.playground);
    }
  });

  it('has one valid answer per question and no repeated choices', () => {
    for (const { quiz } of TOPICS) for (const { choices, answer } of quiz) {
      expect(choices[answer]).toBeTruthy();
      expect(new Set(choices).size).toBe(choices.length);
    }
  });

  it('moves to a different question each time', () => {
    expect(nextQuizIndex('fractions', 0)).not.toBe(nextQuizIndex('fractions', 1));
    expect(nextQuizIndex('fractions', 2)).toBe(0);
  });
});
