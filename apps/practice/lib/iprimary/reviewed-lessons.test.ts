import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '../games';
import { fileLearningRepository } from './files';
import { projectLessonViewer } from './viewer';

const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();

function lessonCopy(id: string) {
  const entry = catalogue.allLessons().find(({ lesson }) => lesson.id === id);
  assert.ok(entry, id);
  const { reading, narration } = projectLessonViewer(entry.lesson);
  const visible = reading.flatMap((block) => {
    switch (block.kind) {
      case 'text':
        return block.paragraphs;
      case 'callout':
        return [block.text];
      case 'worked_example':
        return block.steps.map((step) => step.explanation);
      case 'vocabulary':
        return block.terms.map((term) => term.definition);
      default:
        return [];
    }
  });
  return {
    reading: visible.join(' '),
    spoken: narration.sections.map((section) => section.text).join(' '),
  };
}

test('English helpers agree with their subjects, including a change of speaker', () => {
  assert.match(
    games['shadow-archive'].recap.join(' '),
    /Were you painting\?.*Yes, I was/,
  );
  for (const text of Object.values(lessonCopy('lk7-shadow-archive'))) {
    assert.match(text, /Were you painting\?.*Yes, I was/);
    assert.doesNotMatch(text, /one person takes was|the artists is plural/i);
  }
  assert.match(lessonCopy('lk8-robot-games').reading, /“drew” is in the past/);
  assert.doesNotMatch(lessonCopy('lk10-verb-foundry').spoken, /minus/);
});

test('A quarter Moon, partial eclipse and neutral buoyancy are distinct from a diagram’s chosen position', () => {
  const moon = lessonCopy('lk8-moon-dial');
  assert.match(
    moon.reading,
    /first quarter.*third quarter.*half the visible disc/i,
  );
  for (const text of Object.values(moon)) {
    assert.match(text, /partial overlap/i);
    assert.doesNotMatch(text, /needs .*central pass|always illuminates/);
  }
  for (const text of Object.values(lessonCopy('lk8-floating-gallery'))) {
    assert.match(text, /equal density.*suspended where released/);
    assert.doesNotMatch(text, /balances in the middle/);
  }
});

test('The plane mirror explanation follows the reflected rays', () => {
  assert.match(
    games['glass-reef'].recap.join(' '),
    /reflected rays backwards.*appear to come from/,
  );
  for (const text of Object.values(lessonCopy('lk9-glass-reef'))) {
    assert.match(text, /reflected rays only appear to come from/);
    assert.doesNotMatch(text, /no light actually reaches/i);
  }
});

test('Overlapping motions may start apart and alternative feeding paths must survive a shared loss', () => {
  for (const text of Object.values(lessonCopy('lk11-tandem-drift'))) {
    assert.match(text, /share some time.*one starts later/);
    assert.doesNotMatch(text, /start marks line up/);
  }
  for (const text of Object.values(lessonCopy('lk11-last-green-roof'))) {
    assert.match(text, /different plants and different insects/);
    assert.doesNotMatch(text, /starts every food chain/);
  }
});

test('Maths examples state the conditions for scaling, pooling and reflection', () => {
  for (const text of Object.values(lessonCopy('lk7-ribbon-loom'))) {
    assert.match(text, /same positive number/);
  }
  assert.match(lessonCopy('lk8-lantern-arcade').reading, /filled square.*n²/);
  assert.match(
    lessonCopy('lk8-windseed-park').reading,
    /total hits.*total trials.*trial counts differ/,
  );
  const circumference = 2 * (22 / 7) * 14;
  assert.ok(
    lessonCopy('lk10-sugarwing-studio').reading.includes(
      `${circumference} cm ÷ 4 = ${circumference / 4} cm`,
    ),
  );
  for (const text of Object.values(lessonCopy('lk11-afterimage-harbour'))) {
    assert.match(text, /whole expression by minus one/);
    assert.doesNotMatch(text, /only the turning point changes sides/i);
  }
  assert.match(
    lessonCopy('lk11-foldaway-sky').reading,
    /as many ribs as links/,
  );
});
