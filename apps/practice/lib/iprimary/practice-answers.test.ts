import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '../games';
import { fileLearningRepository } from './files';
import { scorePractice } from './scoring';
import { projectLessonViewer } from './viewer';

const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();
const lessons = catalogue
  .allLessons()
  .map((entry) => ({ entry, view: projectLessonViewer(entry.lesson) }));
const questions = lessons.flatMap(({ view }) =>
  view.practice.flatMap((block) => block.questions),
);

function find(id: string) {
  const question = questions.find((item) => item.id === id);
  assert.ok(question, id);
  return question;
}

function optionLabel(id: string, option: string) {
  const question = find(id);
  assert.equal(question.kind, 'multiple_choice');
  const label = question.options.find((item) => item.id === option)?.label;
  assert.ok(label, option);
  return label;
}

test('Every wrong choice explains itself, and no explanation is a stock phrase', () => {
  const seen = new Map<string, string[]>();
  for (const question of questions) {
    if (
      question.kind !== 'multiple_choice' &&
      question.kind !== 'data_interpretation'
    )
      continue;
    for (const option of question.options) {
      if (option.id === question.answerId) continue;
      assert.ok(option.feedback, `${question.id}: ${option.label}`);
      const uses = seen.get(option.feedback) ?? [];
      seen.set(option.feedback, [...new Set([...uses, question.id])]);
    }
  }
  // Two lessons may share a true sentence. A whole quiz may not.
  for (const [feedback, uses] of seen)
    assert.ok(uses.length <= 2, `“${feedback}” is shared by ${uses}`);
});

test('A matching question never offers two places for the same fraction', () => {
  const value = (label: string) => {
    if (/^one whole$/i.test(label)) return 1;
    const parts = /(\d+)\/(\d+)/.exec(label);
    return parts ? Number(parts[1]) / Number(parts[2]) : label;
  };
  for (const question of questions) {
    if (question.kind !== 'matching') continue;
    for (const side of [question.left, question.right]) {
      const values = side.map(({ label }) => value(label));
      assert.equal(new Set(values).size, values.length, question.id);
    }
  }
  assert.equal(
    scorePractice(find('y3fr-q6'), {
      'two-quarters': 'five-tenths',
      'three-tenths': 'three-parts',
      'ten-tenths': 'whole',
    }),
    'correct',
  );
});

test('The swapped-digits choice is the answer that swapping digits really gives', () => {
  // 500 − 237, taking the smaller digit from the larger in each column.
  const swapped = [5 - 2, 3 - 0, 7 - 0].join('');
  assert.equal(optionLabel('y3as-q3', 'q337'), `QAR ${swapped}`);
  assert.equal(optionLabel('y3as-q3', 'q263'), `QAR ${500 - 237}`);
});

test('Fair spellings of the same answer are accepted', () => {
  const accepted: Record<string, readonly string[]> = {
    'y4punctuation-q5': [
      'speech marks',
      'Quotation marks',
      'inverted commas',
      'quote marks',
    ],
    'y2hh-q4': ['night', 'bedtime'],
    'y2sg-q5': ['root', 'roots'],
    'y3me-q5': ['pm', 'p.m.'],
    'y4slg-q6': ['0', '0°C', 'zero'],
    'y5sp-q6': ['365', '365.25', '365 1/4'],
  };
  for (const [id, answers] of Object.entries(accepted))
    for (const answer of answers)
      assert.equal(
        scorePractice(find(id), answer),
        'correct',
        `${id}: ${answer}`,
      );
  assert.equal(scorePractice(find('y4punctuation-q5'), 'comma'), 'incorrect');
  assert.equal(scorePractice(find('y3me-q5'), 'am'), 'incorrect');
});

test('English hints and rules are true and do not give the answer away', () => {
  assert.doesNotMatch(find('y4story-structure-q2').hint, /meanwhile/i);
  assert.doesNotMatch(find('y4grammar-q3').hint, /\bbut\b/i);
  const english = lessons
    .filter(({ entry }) => entry.subjectId === 'english')
    .map(({ entry }) => JSON.stringify(entry.lesson))
    .join('\n');
  assert.doesNotMatch(english, /It's always means it is/);
  assert.match(english, /short for it is or it has/);
  // “Large” is not stronger than “big”, so it cannot be a step on a scale.
  assert.doesNotMatch(english, /big, large, huge/i);
});

test('A leaning parallelogram is described closely enough to have no fold line', () => {
  const symmetry = find('y3sh-q4');
  assert.match(symmetry.prompt, /slanted.*two long sides and two short sides/);
  assert.equal(scorePractice(symmetry, false), 'correct');
  assert.doesNotMatch(
    games['angle-architects'].recap.join(' '),
    /like a parallelogram,/,
  );
});

test('Grade 12 lessons teach the topic instead of repeating the game’s opening', () => {
  const grade12 = lessons.filter(({ entry }) => entry.gradeLevel === 12);
  assert.equal(grade12.length, 10);
  for (const { entry, view } of grade12) {
    const reading = view.reading.find((block) => block.kind === 'text');
    assert.ok(reading?.kind === 'text', entry.lesson.id);
    const text = reading.paragraphs.join(' ');
    assert.ok(
      text.split(/\s+/).length >= 100,
      `${entry.lesson.id} is too thin`,
    );
    const block = entry.lesson.blocks.find((item) => item.kind === 'game');
    assert.ok(block?.kind === 'game');
    const game = games[block.gameId as keyof typeof games];
    for (const line of game.intro ?? [])
      assert.ok(!text.includes(line), `${entry.lesson.id}: ${line}`);
    assert.equal(view.narration.sections[0]?.text, text);
  }
});
