import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { fileLearningRepository } from './files';
import { getDistractorFeedback, scorePractice } from './scoring';
import { projectLessonViewer } from './viewer';

// Check the learner-facing answers independently of both option IDs and order.
const answers: Record<string, string> = {
  'lk6-puppet-post-check': 'There is one owl on the box.',
  'lk6-mosaic-ferry-check': '16 cm',
  'lk6-firefly-freight-check': 'S',
  'lk6-rainline-radio-check': '15 mm',
  'lk7-shadow-archive-check': 'Were the artists painting the sign at noon?',
  'lk7-shadow-archive-q2': 'Mira was opening the shutters at 9 o’clock.',
  'lk7-shadow-archive-q3': 'No, they weren’t.',
  'lk7-kites-check': 'Column 7, row 2',
  'lk7-kites-q2': '4',
  'lk7-kites-q3': 'On the same point',
  'lk7-ribbon-loom-check': '21 cm',
  'lk7-ribbon-loom-q2': '2 ∶ 3',
  'lk7-ribbon-loom-q3': '20 cm',
  'lk7-lotus-bend-check': 'Yes, then No',
  'lk7-lotus-bend-q2': 'Tortoise',
  'lk7-lotus-bend-q3': 'Some vertebrates and some invertebrates have wings',
  'lk7-glowstep-crew-check': '10 m and 0 m',
  'lk7-glowstep-crew-q2': '4 m north',
  'lk7-glowstep-crew-q3': 'A round trip has zero displacement',
  'lk8-courtyard-press-check':
    'Sorry, I have rehearsal on Monday. Could we meet on Tuesday morning?',
  'lk8-robot-games-check': 'The invitations will be sent by the club.',
  'lk8-lantern-arcade-check': '45',
  'lk8-windseed-park-check': '2/6 and 3/12',
  'lk8-floating-gallery-check': '850 kg/m³, floats',
  'lk8-moon-dial-check': 'An ordinary full Moon',
  'lk12-room-in-words-check': 'The roof looks pink',
  'lk12-sideways-city-check': '(3, −4)',
  'lk12-coupling-yard-check': '+1 m/s',
  'lk12-glass-detective-check': '2 mm',
  'lk12-noon-gate-check': '0.2 mm',
  'lk12-invisible-seats-check': 'trigonal pyramidal',
  'lk12-enthalpy-hotel-check': '−9 kJ',
  'lk12-carbon-tailor-check': '2-methylhexane',
  'lk12-colour-of-ash-check': 'falls',
  'lk12-midnight-leaf-check': 'in',
};

test('the reviewed game assessments accept only the expected answers and explain each alternative', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const reviewed = new Set<string>();
  for (const { lesson } of catalogue.allLessons()) {
    const { practice, requiredChecks } = projectLessonViewer(lesson);
    const positions = new Set<number>();
    for (const { questions } of practice) {
      for (const question of questions) {
        const { id } = question;
        if (!Object.hasOwn(answers, id)) continue;
        assert.equal(question.kind, 'multiple_choice');
        assert.ok(requiredChecks.includes(id), id);
        reviewed.add(id);
        const notes = [
          question.hint,
          question.workedSolution,
          question.correctFeedback,
        ];
        const correct = question.options.filter(
          (option) => scorePractice(question, option.id) === 'correct',
        );
        assert.deepEqual(
          correct.map((option) => option.label),
          [answers[id]],
          id,
        );
        positions.add(question.options.indexOf(correct[0]));
        for (const option of question.options) {
          if (option === correct[0]) continue;
          assert.equal(scorePractice(question, option.id), 'incorrect', id);
          const feedback = getDistractorFeedback(question, option.id);
          assert.ok(feedback, id);
          notes.push(feedback);
        }
        // The form displays labels without letters and adds its own “Correct.”
        assert.doesNotMatch(question.correctFeedback, /^Correct\./i, id);
        for (const note of notes) {
          assert.doesNotMatch(note, /They takes|The artists is/, id);
          if (id.startsWith('lk12-')) {
            assert.doesNotMatch(note, /^[BC] |^A [a-z]+s\b/, id);
          }
        }
      }
    }
    if (lesson.id.startsWith('lk7-') && positions.size) {
      assert.ok(positions.size > 1, lesson.id);
    }
  }
  assert.deepEqual(reviewed, new Set(Object.keys(answers)));
});
