import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { restingPose } from '@studytomy/tomy/pose';
import {
  placement,
  readPosition,
  relativePosition,
} from '@studytomy/tomy/position';
import {
  pickTrick,
  tricks,
  trickPose,
  TRICK_MS,
} from '@studytomy/tomy/reaction';

test('a tap can pick any other trick and always settles into the current pose', () => {
  const talking = { ...restingPose, mouth: 0.62 };
  for (const trick of tricks) {
    const choices = new Set(
      Array.from({ length: tricks.length - 1 }, (_, i) =>
        pickTrick(trick, (i + 0.5) / (tricks.length - 1)),
      ),
    );
    assert.deepEqual(choices, new Set(tricks.filter((t) => t !== trick)));
    const tap = { trick, start: 50 };
    assert.deepEqual(trickPose(talking, tap, 50), talking);
    for (let t = 10; t < TRICK_MS; t += 10) {
      const next = trickPose(talking, tap, 50 + t);
      assert.equal(next.mouth, talking.mouth);
      assert.ok(Object.values(next).every(Number.isFinite));
    }
    assert.notDeepEqual(trickPose(talking, tap, 50 + TRICK_MS * 0.4), talking);
    assert.deepEqual(trickPose(talking, tap, 50 + TRICK_MS), talking);
  }
});

test('relative position survives rotation and clamps an off-screen drag or invalid storage', () => {
  assert.equal(readPosition('oops'), null);
  assert.equal(readPosition('{"x":1}'), null);
  assert.deepEqual(readPosition('{"x":-10,"y":23}'), { x: 0, y: 1 });
  for (const view of [
    { width: 320, height: 560, size: 94 },
    { width: 800, height: 360, size: 112 },
    { width: 1440, height: 900, size: 130 },
  ]) {
    assert.deepEqual(relativePosition(-150, 5000, view), { x: 0, y: 1 });
    for (const x of [0, 0.25, 0.5, 0.75, 1])
      for (const y of [0, 0.5, 1]) {
        const { dock, bubble } = placement({ x, y }, view);
        assert.deepEqual(relativePosition(dock.left, dock.top, view), { x, y });
        const left = dock.left + bubble.left;
        assert.ok(
          left >= 12 &&
            left + Math.min(320, view.width - 24) <= view.width - 12,
        );
        const top =
          typeof bubble.top === 'number'
            ? dock.top + bubble.top
            : dock.top - 10 - bubble.maxHeight;
        assert.ok(top >= 12 && top + bubble.maxHeight <= view.height - 12);
      }
  }
});
