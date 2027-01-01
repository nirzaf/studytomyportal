import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { gardenOfDiscovery } from '@studytomy/game-engine/garden-of-discovery';
import { fileLearningRepository } from './files';
import { scorePractice } from './scoring';
import { projectLessonViewer } from './viewer';

const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();
const questions = catalogue
  .allLessons()
  .flatMap(({ lesson }) =>
    projectLessonViewer(lesson).practice.flatMap((block) => block.questions),
  );
function find(id: string) {
  const q = questions.find((item) => item.id === id);
  assert.ok(q, id);
  return q;
}

test('Year 1 questions identify the specific example, motion and necessary conditions', () => {
  const roots = find('y1gd-q2');
  assert.match(roots.prompt, /pot/);
  assert.doesNotMatch(JSON.stringify(roots), /roots need to be in the soil/i);
  assert.match(find('y1gd-q3').prompt, /garden game/);
  assert.match(find('y1tw-q1').prompt, /workshop/);
  assert.match(find('y1tw-q4').prompt, /can help/);
  assert.match(find('y1ll-q3').hint, /no light/);
  assert.doesNotMatch(find('y1ll-q4').hint, /squint/i);
  assert.match(find('y1tp-q3').prompt, /start together.*faster/);
  assert.match(find('y1tp-q4').prompt, /still.*opposite.*equally/);
  assert.equal(
    scorePractice(find('y1tp-q1'), {
      pushchair: 'push',
      rope: 'pull',
      scooter: 'push',
      door: 'pull',
    }),
    'correct',
  );
});

test('Plant clues distinguish individual examples from universal habitat rules', () => {
  const rose = gardenOfDiscovery.reviews.find(
    (l) => l.id === 'gd-parts-review',
  );
  assert.ok(rose);
  assert.match(rose.hints[0], /rose.*soil/i);
  assert.match(rose.story, /prickles/i);
  assert.doesNotMatch(
    gardenOfDiscovery.misconceptions['roots-place'],
    /always|not above/i,
  );
  const habitat = find('spot-habitat');
  assert.match(habitat.prompt, /waterlily/i);
  assert.equal(scorePractice(habitat, 'pond'), 'correct');
  assert.equal(scorePractice(habitat, 'leaf'), 'incorrect');
  assert.equal(scorePractice(habitat, 'stem'), 'incorrect');
});

test('Year 4 explanations use the measurements and objects presented to the learner', () => {
  const beans = find('y4p-q4');
  const cloths = find('y4slg-q3');
  assert.equal(beans.kind, 'data_interpretation');
  assert.equal(cloths.kind, 'data_interpretation');
  assert.deepEqual(
    beans.rows.map((row) => [row.label, row.value]),
    [
      ['5 ml', 6],
      ['30 ml', 18],
      ['80 ml', 7],
    ],
  );
  for (const row of beans.rows) assert.ok(beans.hint.includes(row.label));
  assert.doesNotMatch(JSON.stringify(beans), /waterlogged|drown|10 ml/i);
  assert.equal(scorePractice(beans, 'moderate'), 'correct');
  assert.equal(cloths.rows.length, 3);
  assert.match(cloths.prompt, /three/i);
  assert.doesNotMatch(JSON.stringify(cloths), /sunny|final water mass/i);
  for (const row of cloths.rows)
    assert.ok(cloths.workedSolution.includes(String(row.value)));
  assert.equal(scorePractice(cloths, 'fast-breeze'), 'correct');
  assert.doesNotMatch(find('y4v-q2').workedSolution, /apple/);
  assert.match(find('y4f-q2').workedSolution, /deer and sheep/i);
  assert.doesNotMatch(
    find('y4slg-q1').workedSolution,
    /ice cube|carbon dioxide/i,
  );
  assert.match(find('y4slg-q4').prompt, /hardly/);
  assert.match(find('y4e-q2').prompt, /2 cells.*copper.*closed/);
  assert.match(find('y4e-q3').workedSolution, /same smaller current/);
});

test('Grade 9 regrouping and virtual images and Grade 10 model conditions agree with scoring', () => {
  const binary = find('lk9-bitwing-cinema-q3');
  assert.equal(binary.kind, 'multiple_choice');
  const total = (0b01101 + 0b01011).toString(2);
  const correct = binary.options.find((option) => option.label === total);
  assert.ok(correct);
  assert.equal(scorePractice(binary, correct.id), 'correct');
  assert.match(binary.workedSolution, /carry one sixteen/);
  const mirror = find('lk9-glass-reef-q3');
  assert.equal(mirror.kind, 'multiple_choice');
  assert.equal(scorePractice(mirror, 'virtual'), 'correct');
  assert.doesNotMatch(JSON.stringify(mirror), /no light/i);
  assert.match(find('lk10-tomorrow-has-two-doors-check').hint, /imagining/);
  assert.match(find('lk10-brass-menagerie-check').prompt, /pivot.*balance/);
  assert.match(find('lk10-echo-shells-check').prompt, /only ss.*plain/);
});
